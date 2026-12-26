//! The worker owns the picker result on one apartment. It opens the WGC pool
//! only on a post-confirmation offer and releases it when the consumer leaves.
use crate::{
    encode::Encoder,
    rtc::Sender,
    stream::{Failure, Quality, Report, Work},
};
use dualconnect_screen::{
    capture::{Capture, Stop},
    source::{Choice, Source},
};
use std::{
    net::IpAddr,
    sync::mpsc::{self, Receiver, SyncSender, TryRecvError},
    thread,
    time::{Duration, Instant},
};

/// Closing the handle revokes the worker even if the command queue is full.
pub struct Worker {
    stop: Stop,
    tx: SyncSender<Work>,
}
impl Drop for Worker {
    fn drop(&mut self) {
        self.stop.cancel();
    }
}
impl Worker {
    /// Spawn only for a local picker action on an established primary session.
    /// # Errors
    /// A worker thread could not be allocated.
    pub fn pick(
        window: bool,
        local: IpAddr,
        peer: IpAddr,
        notify: impl Fn(Report) -> bool + Send + 'static,
    ) -> Result<Self, Failure> {
        let (tx, rx) = mpsc::sync_channel(4);
        let stop = Stop::default();
        let cancel = stop.clone();
        thread::Builder::new()
            .name("screen-source".into())
            .stack_size(4 * 1024 * 1024)
            .spawn(move || {
                let result = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    serve(&rx, &cancel, window, local, peer, &notify)
                }));
                if let Err(e) = result.unwrap_or(Err(Failure::Encoder))
                    && !cancel.stopped()
                {
                    notify(Report::Failed(e));
                }
            })
            .map_err(|_| Failure::Busy)?;
        Ok(Self { stop, tx })
    }
    /// Bounded non-blocking input.
    #[must_use]
    pub fn submit(&self, work: Work) -> bool {
        self.tx.try_send(work).is_ok()
    }
}
fn selection(
    window: bool,
    rx: &Receiver<Work>,
    notify: &impl Fn(Report) -> bool,
) -> Result<Source, Failure> {
    let source = if window {
        let choices = Choice::list();
        if !notify(Report::Choices(choices.iter().map(Choice::label).collect())) {
            return Err(Failure::Cancelled);
        }
        let Ok(Work::Select(index)) = rx.recv() else {
            return Err(Failure::Cancelled);
        };
        choices
            .into_iter()
            .nth(index)
            .ok_or(Failure::SourceClosed)?
            .bind()
            .map_err(|_| Failure::Unsupported)?
            .ok_or(Failure::SourceClosed)?
    } else {
        Source::pick()
            .map_err(|_| Failure::Unsupported)?
            .ok_or(Failure::Cancelled)?
    };
    Ok(source)
}
fn serve(
    rx: &Receiver<Work>,
    stop: &Stop,
    window: bool,
    local: IpAddr,
    peer: IpAddr,
    notify: &impl Fn(Report) -> bool,
) -> Result<(), Failure> {
    let source = selection(window, rx, notify)?;
    if stop.stopped() || !notify(Report::Selected(source.label())) {
        return Ok(());
    }
    let mut tap = None;
    let mut active: Option<Video> = None;
    let mut minimized = false;
    let mut checked = Instant::now();
    while !stop.stopped() {
        if checked.elapsed() >= Duration::from_millis(200) {
            checked = Instant::now();
            if source.closed() {
                return Err(Failure::SourceClosed);
            }
            let paused = source.minimized();
            if paused != minimized {
                minimized = paused;
                if !notify(Report::Minimized(paused)) {
                    return Ok(());
                }
            }
        }
        match rx.try_recv() {
            Ok(Work::Record(sink, q)) if window => {
                tap = Some(sink);
                if let Some(v) = &mut active {
                    v.restart();
                } else {
                    active = Some(Video::new(0, None, q));
                }
            }
            Ok(Work::Record(..) | Work::Select(_)) => return Err(Failure::Cancelled),
            Ok(Work::Preview(reply)) => {
                if let Some(v) = &mut active {
                    v.preview = Some(reply);
                }
            }
            Ok(Work::Suspend) => {
                if let Some(v) = &mut active {
                    v.rtc = None;
                }
            }
            Ok(Work::Offer {
                ticket,
                sdp,
                quality,
            }) => {
                drop(active.take());
                let (rtc, answer) = Sender::open(local, peer, &sdp, quality.bitrate())?;
                if !notify(Report::Answer(ticket, answer)) {
                    return Ok(());
                }
                active = Some(Video::new(ticket, Some(rtc), quality));
            }
            Ok(Work::Quality(q)) => {
                if let Some(v) = &mut active {
                    v.configure(q);
                }
            }
            Err(TryRecvError::Disconnected) => break,
            Err(TryRecvError::Empty) => {}
        }
        if tap.is_none() && active.as_ref().is_some_and(|v| v.rtc.is_none()) {
            active = None;
        }
        if let Some(v) = &mut active {
            // WebView2 may close DTLS before its TLS suspend signal arrives.
            // Release this receiver's capture and encoder, retaining local consent.
            match v.step(&source, stop, minimized, notify, &mut tap) {
                Err(Failure::Interrupted | Failure::Negotiation) => {
                    let ticket = v.ticket;
                    v.rtc = None;
                    if !notify(Report::Suspended(ticket)) {
                        return Ok(());
                    }
                }
                result => result?,
            }
            thread::sleep(Duration::from_millis(3));
        } else {
            thread::sleep(Duration::from_millis(60));
        }
    }
    Ok(())
}

struct Video {
    ticket: u32,
    rtc: Option<Sender>,
    encoder: Encoder,
    capture: Option<Capture>,
    q: Quality,
    rate: u32,
    updated: Instant,
    last_frame: Instant,
    last_packet: Instant,
    reported: bool,
    preview: Option<Box<dyn FnOnce(Vec<u8>) + Send>>,
}
impl Video {
    fn new(ticket: u32, rtc: Option<Sender>, q: Quality) -> Self {
        let now = Instant::now();
        Self {
            ticket,
            rtc,
            encoder: Encoder::default(),
            capture: None,
            q,
            rate: q.bitrate(),
            updated: now,
            last_frame: now,
            last_packet: now,
            reported: false,
            preview: None,
        }
    }
    fn configure(&mut self, q: Quality) {
        self.q = q;
        self.rate = q.bitrate();
        self.restart();
    }
    fn restart(&mut self) {
        self.encoder.reset();
        self.updated = Instant::now();
        self.reported = false;
    }
    fn step(
        &mut self,
        source: &Source,
        stop: &Stop,
        minimized: bool,
        notify: &impl Fn(Report) -> bool,
        tap: &mut Option<crate::stream::Tap>,
    ) -> Result<(), Failure> {
        if let Some(rtc) = &mut self.rtc
            && !rtc.poll()?
        {
            return Ok(());
        }
        if minimized {
            if self.capture.take().is_some() {
                self.restart();
            }
            return Ok(());
        }
        if self.capture.is_none() {
            self.capture = Some(Capture::open(source, stop.clone()).ok_or(Failure::DeviceLost)?);
            self.last_frame = Instant::now();
            self.last_packet = self.last_frame;
        }
        if let Some(rtc) = &mut self.rtc
            && rtc.keyframe
            && self.updated.elapsed() > Duration::from_secs(1)
        {
            rtc.keyframe = false;
            self.restart();
        }
        if self.q.adaptive
            && self.updated.elapsed() > Duration::from_secs(4)
            && let Some(estimate) = self.rtc.as_ref().and_then(|r| r.estimate)
        {
            let next = super::stream::adapt(self.rate, self.q.bitrate(), estimate);
            if next != self.rate {
                self.rate = next;
                self.restart();
            }
        }
        let capture = self.capture.as_mut().ok_or(Failure::DeviceLost)?;
        let before = self.encoder.status().map(|(c, hw)| (c.width, c.height, hw));
        let mut effective = self.q;
        if self.q.adaptive && self.rate < self.q.bitrate() / 2 {
            effective.fps = effective.fps.min(15);
            effective.height = 720;
        }
        if self.encoder.pump(capture, effective, self.rate)? {
            self.last_frame = Instant::now();
        }
        if self.last_frame.elapsed() > Duration::from_secs(20) {
            return Err(Failure::NoFrames);
        }
        if self.last_packet.elapsed() > Duration::from_secs(22) {
            return Err(Failure::Encoder);
        }
        let stats = self.encoder.status();
        if stats.map(|(c, hw)| (c.width, c.height, hw)) != before {
            self.reported = false;
        }
        for sample in self.encoder.samples.drain(..) {
            if stop.stopped() {
                return Ok(());
            }
            if sample.is_keyframe
                && sample.data.len() <= 4 * 1024 * 1024
                && let Some(reply) = self.preview.take()
            {
                reply(sample.data.clone());
            }
            if let Some(sink) = tap.as_mut()
                && let Some((c, _)) = stats
                && !sink(
                    u64::try_from(sample.timestamp.as_micros()).unwrap_or(u64::MAX),
                    c.width,
                    c.height,
                    sample.is_keyframe,
                    &sample.data,
                )
            {
                *tap = None;
            }
            if let Some(rtc) = &mut self.rtc {
                rtc.write(sample.timestamp, sample.data)?;
            }
            self.last_packet = Instant::now();
            if self.rtc.is_some()
                && !self.reported
                && let Some((c, hw)) = stats
            {
                if !notify(Report::Live(
                    self.ticket,
                    c.width,
                    c.height,
                    c.fps,
                    c.bitrate,
                    hw,
                )) {
                    return Err(Failure::Interrupted);
                }
                self.reported = true;
            }
        }
        Ok(())
    }
}
