//! One cancellable, audio-only sender per primary session.
use crate::rtc::Sender;
use dualconnect_audio::{Catalog, Error, Profile, Sources, protocol::Signal};
use std::{
    net::IpAddr,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
        mpsc::{self, Receiver, SyncSender},
    },
    thread,
    time::{Duration, Instant},
};
/// Source-worker events stay on the primary until the session validates them.
#[allow(missing_docs, reason = "Internal bounded reports")]
pub enum Report {
    Sources(Sources),
    Signal(Signal),
    Failed(Error),
    Interrupted(u32),
}
/// Work arrives only through the authenticated session.
#[allow(missing_docs, reason = "Internal commands")]
pub enum Work {
    Select(usize),
    Peer(Signal),
}
/// Dropping the worker independently revokes audio.
pub struct Worker {
    stop: Arc<AtomicBool>,
    tx: SyncSender<Work>,
}
impl Drop for Worker {
    fn drop(&mut self) {
        self.stop.store(true, Ordering::Release);
    }
}
impl Worker {
    /// List sources on an isolated COM apartment. No capture at enumeration.
    /// # Errors
    /// The worker could not be created.
    pub fn list(
        local: IpAddr,
        peer: IpAddr,
        source: u32,
        emit: impl Fn(Report) -> bool + Send + 'static,
    ) -> Result<Self, Error> {
        let (tx, rx) = mpsc::sync_channel(8);
        let stop = Arc::new(AtomicBool::new(false));
        let cancel = stop.clone();
        thread::Builder::new()
            .name("authorized-loopback".into())
            .spawn(move || {
                let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    serve(&rx, &cancel, local, peer, source, &emit)
                }));
                if let Err(error) = result.unwrap_or(Err(Error::Unavailable))
                    && !cancel.load(Ordering::Acquire)
                {
                    emit(Report::Failed(error));
                }
            })
            .map_err(|_| Error::Busy)?;
        Ok(Self { stop, tx })
    }
    /// Never block the control task.
    #[must_use]
    pub fn send(&self, work: Work) -> bool {
        self.tx.try_send(work).is_ok()
    }
}
#[allow(
    clippy::too_many_lines,
    reason = "Keep WASAPI lifetime and control ordering on the owning COM thread"
)]
fn serve(
    rx: &Receiver<Work>,
    stop: &AtomicBool,
    local: IpAddr,
    peer: IpAddr,
    source: u32,
    emit: &impl Fn(Report) -> bool,
) -> Result<(), Error> {
    let (catalog, choices) = Catalog::list()?;
    if !emit(Report::Sources(choices)) {
        return Ok(());
    }
    let Ok(Work::Select(index)) = rx.recv() else {
        return Ok(());
    };
    catalog.check(index)?;
    let mut sender = None;
    let mut stream = None;
    let mut requested = Profile::High;
    let mut effective = requested;
    let mut last = None;
    let mut active_ticket = 0;
    let mut stamp = Duration::ZERO;
    while !stop.load(Ordering::Acquire) {
        let work = if sender.is_some() {
            rx.try_recv().ok()
        } else {
            rx.recv_timeout(Duration::from_millis(250)).ok()
        };
        if stop.load(Ordering::Acquire) {
            break;
        }
        if stream.is_none() {
            catalog.check(index)?;
        }
        if let Some(Work::Peer(signal)) = work {
            match signal {
                Signal::Offer {
                    ticket,
                    sdp,
                    profile,
                    ..
                } => {
                    drop(stream.take());
                    drop(sender.take());
                    let (rtc, answer) = Sender::negotiate(local, peer, &sdp, profile.rate(), true)
                        .map_err(|_| Error::Transport)?;
                    if !emit(Report::Signal(Signal::Answer {
                        source,
                        ticket,
                        sdp: answer,
                    })) {
                        break;
                    }
                    sender = Some(rtc);
                    active_ticket = ticket;
                    requested = profile;
                    effective = profile;
                    stamp = Duration::ZERO;
                }
                Signal::Quality { profile, .. } => {
                    requested = profile;
                    last = None;
                }
                Signal::Suspend { .. } => {
                    stream = None;
                    sender = None;
                }
                _ => return Err(Error::Transport),
            }
        }
        let Some(rtc) = &mut sender else { continue };
        let Ok(connected) = rtc.poll() else {
            // A local listener may close DTLS before the ordered suspend arrives.
            stream = None;
            sender = None;
            if !emit(Report::Interrupted(active_ticket)) {
                break;
            }
            continue;
        };
        if !connected {
            thread::sleep(Duration::from_millis(3));
            continue;
        }
        if stream.is_none() {
            if stop.load(Ordering::Acquire) {
                break;
            }
            stream = Some(catalog.open(index, requested)?);
            effective = requested;
            if !emit(Report::Signal(Signal::Live {
                source,
                profile: effective,
            })) {
                break;
            }
            last = Some(Instant::now());
        }
        let active = stream.as_mut().ok_or(Error::Unavailable)?;
        if last.is_none_or(|at| at.elapsed() >= Duration::from_secs(4)) {
            let profile = adapt(requested, effective, rtc.estimate);
            if profile != effective {
                active.configure(profile)?;
                effective = profile;
                if !emit(Report::Signal(Signal::Live { source, profile })) {
                    break;
                }
            }
            last = Some(Instant::now());
        }
        if let Some((time, packet)) = active.packet()? {
            if stop.load(Ordering::Acquire) {
                break;
            }
            stamp = if stamp.is_zero() || time > stamp + Duration::from_millis(80) {
                time
            } else {
                stamp + Duration::from_millis(20)
            };
            rtc.write(stamp, packet).map_err(|_| Error::Transport)?;
        }
    }
    Ok(())
}
fn adapt(requested: Profile, current: Profile, estimate: Option<u64>) -> Profile {
    let Some(rate) = estimate else {
        return requested;
    };
    if requested == Profile::Performance
        || rate < 75_000
        || (current == Profile::Performance && rate < 110_000)
    {
        Profile::Performance
    } else if requested == Profile::Balanced
        || rate < 112_000
        || (current != Profile::High && rate < 150_000)
    {
        Profile::Balanced
    } else {
        Profile::High
    }
}

#[test]
fn bitrate_never_exceeds_requested_profile() {
    assert_eq!(
        adapt(Profile::Performance, Profile::Performance, Some(500_000)),
        Profile::Performance
    );
    assert_eq!(
        adapt(Profile::High, Profile::High, Some(50_000)),
        Profile::Performance
    );
    assert_eq!(
        adapt(Profile::High, Profile::Balanced, Some(160_000)),
        Profile::High
    );
}
