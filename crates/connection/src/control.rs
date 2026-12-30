use super::{
    Duration, Fault, Result,
    protocol::{Action, Body, Event, Frame, Permission},
    session::{Link, Session},
    signaling::{read, send, upgrade},
    timed, trust,
    video::Signal,
};
use futures_util::{SinkExt, StreamExt};
use std::collections::HashMap;
use tokio::time::{Instant, interval_at};
impl Session {
    #[expect(
        clippy::too_many_lines,
        reason = "A single select loop owns frame sequencing and cancellation for both planes"
    )]
    pub(super) async fn control(&mut self, link: &mut Link) -> Result<()> {
        let primary = self.local.primary;
        dualconnect_media::set_relay(if link.trusted && self.cfg.remote {
            self.identity.ice().relay
        } else {
            None
        });
        dualconnect_media::set_stun(if link.trusted && self.cfg.remote {
            self.identity
                .ice()
                .stun
                .strip_prefix("stun:")
                .and_then(|s| s.parse().ok())
        } else {
            None
        });
        let (video_tx, mut reports) = tokio::sync::mpsc::channel(12);
        let local = link.wire.get_ref().0.local_addr()?.ip().to_canonical();
        let make_plane = |sending| {
            super::video::Plane::new(
                link.id.clone(),
                sending,
                local,
                link.address.ip().to_canonical(),
                video_tx.clone(),
            )
        };
        let mut outgoing_video = make_plane(true);
        let mut incoming_video = make_plane(false);
        if primary {
            incoming_video = incoming_video.window();
        } else {
            outgoing_video = outgoing_video.window();
        }

        let (audio_tx, mut audio_reports) = tokio::sync::mpsc::channel(12);
        let mut audio = super::audio::Audio::new(
            link.id.clone(),
            primary,
            local,
            link.address.ip().to_canonical(),
            audio_tx,
        );
        let mut requests = HashMap::new();
        let mut pending = HashMap::new();
        let (mut outgoing, mut incoming) =
            timed(6, upgrade(&mut link.wire, primary)).await?.split();
        let (mut offered, mut received) = (false, false);
        let (mut tx, mut rx) = (0_u64, 0_u64);
        // Tokio intervals tick immediately by default. Give a newly authenticated
        // peer a full period before the first ping, including after reconnect.
        let period = Duration::from_secs(5);
        let mut heartbeat = interval_at(Instant::now() + period, period);
        heartbeat.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
        let mut unanswered = std::collections::VecDeque::new();
        let mut last = Instant::now();
        if link.trusted {
            self.identity = trust::remember(
                &self.identity,
                &self.cfg.profile,
                &link.peer,
                link.address.to_string(),
            )?;
        }
        (self.emit)(Event::Connected {
            peer: link.peer.clone(),
            id: link.id.clone(),
            started: trust::now(),
            trusted: link.trusted,
        });
        let mut gate = super::management::Gate::default();
        let (result, mut samples) = tokio::sync::mpsc::channel(1);
        'control: loop {
            // Keep any partially read frame alive across outbound traffic.
            let frame = read(&mut incoming);
            tokio::pin!(frame);
            loop {
                let mut consumed = false;
                #[rustfmt::skip]
                let body = tokio::select! {
                    _ = heartbeat.tick() => {
                        if last.elapsed() >= Duration::from_secs(15) { return Err(Fault::Timeout); }
                        unanswered.push_back(tx+1);
                        Some(Body::Ping)
                    }
                    Some((source, report)) = audio_reports.recv() => audio.report(source, report, &self.emit),
                    Some((source, report)) = reports.recv() => outgoing_video.report(source, report, &self.emit),
                    Some(packet) = samples.recv() => gate.route(true,packet).map(Body::Management),
action = self.actions.recv() => match action {
Some(Action::Cadence{session,seconds}) if primary && session==link.id => {gate.cadence(seconds);None}
                        Some(Action::DataSdp{session,sdp}) if session==link.id && !offered && (primary || received) && super::signaling::data_only(&sdp) => {
                            offered=true;
                            Some(Body::DataSdp(sdp))
                        }
                        Some(Action::Manage{session,packet}) if session==link.id => gate.route(primary,packet).map(Body::Management),
                        Some(Action::Tap{session,source,sink}) if !primary && session==link.id => {outgoing_video.tap(source,sink);None}
                        Some(Action::Recording{session,screen,audio,window}) if !primary && session==link.id=>Some(Body::Recording(screen,audio,window)),
                        Some(Action::Audio {session,command}) if session == audio.session => audio.command(command,&self.emit),
                        Some(Action::Grant {permission: Permission::Audio, allow:false}) if primary => audio.stop(&self.emit),
                        Some(Action::Preview { session, source, reply }) if session == link.id => {
                            outgoing_video.preview(source, reply);
                            None
                        }
                        Some(Action::Video { session, command }) if session == link.id => {
                            let target = if matches!(command, super::video::Command::Viewer { .. }) {
                                &mut incoming_video
                            } else {
                                &mut outgoing_video
                            };
                            match target.command(command, &self.emit) {
                                Ok(out) => {
                                    if matches!(&out, Some(Body::Video(Signal::Ready { .. }) | Body::WindowVideo(Signal::Ready { .. }))) {
                                        let p = if primary { Permission::Screen } else { Permission::Window };
                                        requests.remove(&p);
                                        (self.emit)(Event::Permission { permission: p, allow: false });
                                    }
                                    out
                                }
                                Err(error) => { (self.emit)(Event::Warning { error, site: "control", line: line!() }); None }
                            }
                        }
                        Some(Action::Disconnect) | None => Some(Body::Disconnect),
                        Some(Action::Remember) => {
                            self.identity = trust::remember(&self.identity, &self.cfg.profile, &link.peer, link.address.to_string())?;
                            link.trusted = true;
                            (self.emit)(Event::Remembered);
                            None
                        }
                        Some(Action::Grant { permission: p, allow }) if p.primary() == primary => {
                            if matches!(p, Permission::Screen | Permission::Window) && !allow
                                && let Some(stop) = outgoing_video.stop(&self.emit) {
                                Some(stop)
                            } else {
                                gate.grant(p,allow); (self.emit)(Event::Permission { permission: p, allow });
                                Some(Body::Grant(p, allow, requests.remove(&p)))
                            }
                        }
                        Some(Action::Request { permission: p }) if p.primary() != primary && !pending.contains_key(&p) => {
                            pending.insert(p, tx+1);
                            Some(Body::Request(p))
                        }
                        _ => { (self.emit)(Event::Warning { error: Fault::Denied, site: "control", line: line!() }); None }
                    },
                    next = &mut frame => {
                        consumed = true;
                        let msg = next?;
                        rx += 1;
                        msg.validate(&link.id, rx, !primary)?;
                        match msg.body {
                            Body::Audio(signal) => audio.receive(signal, &self.emit),
                            Body::WindowVideo(s) | Body::Video(s) => {
                                // Frame validation already checked the sender role against the direction.
                                if s.valid(true) {
                                    if matches!(s, Signal::Ready { .. }) {
                                        pending.remove(&if primary { Permission::Window } else { Permission::Screen });
                                    }
                                    incoming_video.receive(s, &self.emit)?;
                                    None
                                } else {
                                    match outgoing_video.receive(s, &self.emit) {
                                        Ok(()) => None,
                                        Err(Fault::Busy) => outgoing_video.stop(&self.emit),
                                        Err(error) => return Err(error),
                                    }
                                }
                            }
                            Body::Recording(screen,audio,window) if primary=>{(self.emit)(Event::Recording{screen,audio,window});None}
                            Body::Ping => Some(Body::Pong(rx)),
                            Body::Pong(seq) if unanswered.pop_front() == Some(seq) => { last = Instant::now();(self.emit)(Event::Heartbeat{link:link.id.clone()}); None }
                            Body::Request(p) if requests.insert(p, rx).is_none() => {
                                (self.emit)(Event::Requested { permission: p });
                                None
                            }
                            Body::Grant(p, allow, reply) => {
                                if let Some(n) = reply && pending.remove(&p) != Some(n) { return Err(Fault::Protocol); }
                                gate.grant(p,allow); (self.emit)(Event::Permission { permission: p, allow });
                                None
                            }
                            Body::Disconnect => break 'control,
                            Body::DataSdp(sdp) if !received && (!primary || offered) => {
                                received=true;
                                if let Some(sdp)=super::signaling::filter_data(&sdp,link.address.ip().to_canonical(),dualconnect_media::relay()){
                                    (self.emit)(Event::DataSdp{link:link.id.clone(),sdp});
                                }
                                None
                            }
                            Body::Management(packet) => {
use super::management::{Packet,sample};
match gate.route(!primary,packet) {
Some(Packet::Poll{id}) => {
let sender=result.clone();
tokio::task::spawn_blocking(move || {let _ = sender.try_send(Packet::Sample{id,data:sample().ok()});});
},
Some(packet)=>(self.emit)(Event::Management{link:link.id.clone(),packet}),
None=>{}
}
None
},
                            Body::Error => None,
                            _ => return Err(Fault::Protocol),
                        }
                    }
                };
                if let Some(body) = body {
                    let closing = matches!(body, Body::Disconnect);
                    tx += 1;
                    timed(
                        5,
                        send(
                            &mut outgoing,
                            &Frame {
                                version: 1,
                                session: link.id.clone(),
                                seq: tx,
                                body,
                            },
                        ),
                    )
                    .await?;
                    if closing {
                        break 'control;
                    }
                }
                if consumed {
                    break;
                }
            }
        }
        // A disconnect was flushed or received. Stop capture before closing TLS.
        // Drain in-flight traffic so Windows does not reset a socket with unread
        // data. A peer closing first must not turn intentional exit into retry.
        drop(audio);
        drop(outgoing_video);
        drop(incoming_video);
        let _ = tokio::time::timeout(Duration::from_secs(1), async {
            let _ = outgoing.close().await;
            while let Some(Ok(_)) = incoming.next().await {}
        })
        .await;
        Ok(())
    }
}
