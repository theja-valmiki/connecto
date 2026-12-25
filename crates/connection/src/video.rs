//! One video plane per authenticated control session.
use super::{
    Fault, Result,
    protocol::{Body, Event},
};
use dualconnect_media::{
    stream::{Failure, Quality, Report, Work},
    worker::Worker,
};
use serde::{Deserialize, Serialize};
use std::net::IpAddr;
use tokio::sync::mpsc::Sender;

/// Local commands are never decoded from the network.
#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase", deny_unknown_fields)]
#[allow(missing_docs, reason = "Typed IPC video commands")]
pub enum Command {
    Pick,
    Start { source: u32 },
    Stop,
    Viewer { signal: Signal },
}

/// Signals are scoped by the authenticated session, source and offer ticket.
#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(tag = "kind", rename_all = "camelCase", deny_unknown_fields)]
#[allow(missing_docs, reason = "Versioned signaling fields")]
pub enum Signal {
    Ready {
        source: u32,
    },
    Offer {
        source: u32,
        ticket: u32,
        sdp: String,
        quality: Quality,
    },
    Answer {
        source: u32,
        ticket: u32,
        sdp: String,
    },
    Quality {
        source: u32,
        quality: Quality,
    },
    Live {
        source: u32,
        width: u32,
        height: u32,
        fps: u32,
        rate: u32,
        hardware: bool,
    },
    Suspend {
        source: u32,
    },
    Stopped {
        source: u32,
    },
}
impl Signal {
    fn source(&self) -> u32 {
        match self {
            Self::Ready { source }
            | Self::Offer { source, .. }
            | Self::Answer { source, .. }
            | Self::Quality { source, .. }
            | Self::Live { source, .. }
            | Self::Suspend { source }
            | Self::Stopped { source } => *source,
        }
    }
    pub(super) fn valid(&self, primary: bool) -> bool {
        self.source() != 0
            && match self {
                Self::Ready { .. } | Self::Stopped { .. } => primary,
                Self::Live {
                    width,
                    height,
                    fps,
                    rate,
                    ..
                } => {
                    primary && *width <= 4096 && *height <= 4096 && *fps <= 60 && *rate <= 6_000_000
                }
                Self::Offer { sdp, quality, .. } => {
                    !primary
                        && quality.valid()
                        && description(sdp, "recvonly")
                        && !sdp.contains("a=candidate:")
                }
                Self::Quality { quality, .. } => !primary && quality.valid(),
                Self::Answer { sdp, .. } => primary && description(sdp, "sendonly"),
                Self::Suspend { .. } => !primary,
            }
    }
}
fn description(s: &str, direction: &str) -> bool {
    s.len() <= 12000
        && s.is_ascii()
        && s.starts_with("v=0")
        && s.lines().filter(|l| l.starts_with("m=")).count() == 1
        && s.contains("m=video ")
        && s.contains("UDP/TLS/RTP/SAVPF")
        && s.contains("a=fingerprint:sha-256 ")
        && s.contains("H264/90000")
        && s.lines().any(|v| v.strip_prefix("a=") == Some(direction))
}
pub(super) struct Plane {
    pub session: String,
    primary: bool,
    local: IpAddr,
    peer: IpAddr,
    source: u32,
    worker: Option<Worker>,
    selected: bool,
    ready: bool,
    ticket: Option<u32>,
    sender: Sender<(u32, Report)>,
}
impl Plane {
    pub fn new(
        session: String,
        primary: bool,
        local: IpAddr,
        peer: IpAddr,
        sender: Sender<(u32, Report)>,
    ) -> Self {
        Self {
            session,
            primary,
            local,
            peer,
            source: 0,
            worker: None,
            selected: false,
            ready: false,
            ticket: None,
            sender,
        }
    }
    fn clear(&mut self) {
        self.worker = None;
        self.ready = false;
        self.ticket = None;
        self.selected = false;
    }
    fn event(&self, signal: Signal) -> Event {
        Event::Video {
            session: self.session.clone(),
            signal,
        }
    }
    pub fn stop(&mut self, emit: &dyn Fn(Event)) -> Option<Body> {
        let source = self.source;
        let notify = self.ready;
        self.clear();
        emit(self.event(Signal::Stopped { source }));
        notify.then_some(Body::Video(Signal::Stopped { source }))
    }
    pub fn command(&mut self, cmd: Command, emit: &dyn Fn(Event)) -> Result<Option<Body>> {
        match cmd {
            Command::Pick if self.primary && self.worker.is_none() => {
                self.source = self.source.checked_add(1).ok_or(Fault::Denied)?;
                let source = self.source;
                let tx = self.sender.clone();
                self.worker = Some(
                    Worker::pick(self.local, self.peer, move |report| {
                        tx.try_send((source, report)).is_ok()
                    })
                    .map_err(|_| Fault::Busy)?,
                );
                Ok(None)
            }
            Command::Start { source }
                if self.primary && self.source == source && self.selected && !self.ready =>
            {
                self.ready = true;
                let s = Signal::Ready { source };
                emit(self.event(s.clone()));
                Ok(Some(Body::Video(s)))
            }
            Command::Stop if self.primary => Ok(self.stop(emit)),
            Command::Viewer { signal }
                if !self.primary
                    && self.ready
                    && signal.source() == self.source
                    && signal.valid(false) =>
            {
                match &signal {
                    Signal::Offer { ticket, .. } => self.ticket = Some(*ticket),
                    Signal::Suspend { .. } => self.ticket = None,
                    _ => {}
                }
                Ok(Some(Body::Video(signal)))
            }
            _ => Err(Fault::Denied),
        }
    }
    pub fn receive(&mut self, s: Signal, emit: &dyn Fn(Event)) -> Result<()> {
        if !s.valid(!self.primary) {
            return Err(Fault::Denied);
        }
        if let Signal::Ready { source } = s {
            if self.ready || source <= self.source {
                return Err(Fault::Protocol);
            }
            self.source = source;
            self.ready = true;
        }
        if !self.ready || s.source() != self.source {
            return Ok(());
        }
        if self.primary {
            let work = match s {
                Signal::Offer {
                    ticket,
                    sdp,
                    quality,
                    ..
                } => {
                    self.ticket = Some(ticket);
                    Work::Offer {
                        ticket,
                        sdp,
                        quality,
                    }
                }
                Signal::Suspend { .. } => {
                    self.ticket = None;
                    emit(self.event(s));
                    Work::Suspend
                }
                Signal::Quality { quality, .. } => Work::Quality(quality),
                _ => return Err(Fault::Denied),
            };
            if !self.worker.as_ref().is_some_and(|w| w.submit(work)) {
                return Err(Fault::Busy);
            }
        } else {
            if let Signal::Answer { ticket, .. } = &s
                && self.ticket != Some(*ticket)
            {
                return Ok(());
            }
            if matches!(s, Signal::Stopped { .. }) {
                self.clear()
            }
            emit(self.event(s));
        }
        Ok(())
    }
    pub fn report(&mut self, source: u32, r: Report, emit: &dyn Fn(Event)) -> Option<Body> {
        if self.worker.is_none() || source != self.source {
            return None;
        }
        let session = self.session.clone();
        let s = match r {
            Report::Selected(name) => {
                self.selected = true;
                emit(Event::Picked {
                    session,
                    source,
                    name,
                });
                return None;
            }
            Report::Failed(error) => {
                let stop = self.stop(emit);
                emit(Event::CaptureError { session, error });
                return stop;
            }
            Report::Answer(ticket, sdp) if self.ticket == Some(ticket) => Signal::Answer {
                source,
                ticket,
                sdp,
            },
            Report::Live(width, height, fps, rate, hardware) if self.ticket.is_some() => {
                let v = Signal::Live {
                    source,
                    width,
                    height,
                    fps,
                    rate,
                    hardware,
                };
                emit(self.event(v.clone()));
                v
            }
            _ => return None,
        };
        if !s.valid(true) {
            let stop = self.stop(emit);
            emit(Event::CaptureError {
                session,
                error: Failure::Negotiation,
            });
            return stop;
        }
        Some(Body::Video(s))
    }
}
