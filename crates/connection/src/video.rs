//! One video plane per direction in an authenticated control session.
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
    Select {
        source: u32,
        index: usize,
    },
    Configure {
        source: u32,
        quality: Quality,
    },
    Change {
        source: u32,
    },
    Start {
        source: u32,
        quality: Option<Quality>,
    },
    Stop,
    Viewer {
        signal: Signal,
    },
}

/// Signals are scoped by the authenticated session, source and offer ticket.
#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(tag = "kind", rename_all = "camelCase", deny_unknown_fields)]
#[allow(missing_docs, reason = "Versioned signaling fields")]
pub enum Signal {
    Minimized {
        source: u32,
        paused: bool,
    },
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
            Self::Minimized { source, .. }
            | Self::Ready { source }
            | Self::Offer { source, .. }
            | Self::Answer { source, .. }
            | Self::Quality { source, .. }
            | Self::Live { source, .. }
            | Self::Suspend { source }
            | Self::Stopped { source } => *source,
        }
    }
    pub(super) fn valid(&self, sending: bool) -> bool {
        self.source() != 0
            && match self {
                Self::Minimized { .. } | Self::Ready { .. } | Self::Stopped { .. } => sending,
                Self::Live {
                    width,
                    height,
                    fps,
                    rate,
                    ..
                } => {
                    sending && *width <= 4096 && *height <= 4096 && *fps <= 60 && *rate <= 6_000_000
                }
                Self::Offer { sdp, quality, .. } => {
                    !sending
                        && quality.valid()
                        && description(sdp, "recvonly")
                        && !sdp.contains("a=candidate:")
                }
                Self::Quality { quality, .. } => !sending && quality.valid(),
                Self::Answer { sdp, .. } => sending && description(sdp, "sendonly"),
                Self::Suspend { .. } => !sending,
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
pub(super) fn peer_candidates(sdp: &str, peer: IpAddr) -> bool {
    let mut found = false;
    for line in sdp
        .lines()
        .map(str::trim)
        .filter(|l| l.to_ascii_lowercase().starts_with("a=candidate:"))
    {
        let fields: Vec<_> = line.split_ascii_whitespace().collect();
        if fields.len() < 8
            || !fields[2].eq_ignore_ascii_case("udp")
            || fields[4].parse::<IpAddr>() != Ok(peer)
            || fields[6] != "typ"
            || !matches!(fields[7], "host" | "srflx")
        {
            return false;
        }
        found = true;
    }
    found
}
#[derive(Clone, Copy, PartialEq, Eq)]
enum Consent {
    Idle,
    Selected,
    Ready,
}
pub(super) struct Plane {
    pub session: String,
    sending: bool,
    window: bool,
    local: IpAddr,
    peer: IpAddr,
    source: u32,
    worker: Option<Worker>,
    consent: Consent,
    choices: usize,
    quality: Quality,

    ticket: Option<u32>,
    sender: Sender<(u32, Report)>,
}
impl Plane {
    pub fn new(
        session: String,
        sending: bool,
        local: IpAddr,
        peer: IpAddr,
        sender: Sender<(u32, Report)>,
    ) -> Self {
        Self {
            session,
            sending,
            window: false,
            local,
            peer,
            source: 0,
            worker: None,
            consent: Consent::Idle,
            choices: 0,
            quality: Quality::default(),

            ticket: None,
            sender,
        }
    }
    pub fn window(mut self) -> Self {
        self.window = true;
        self
    }
    fn body(&self, signal: Signal) -> Body {
        if self.window {
            Body::WindowVideo(signal)
        } else {
            Body::Video(signal)
        }
    }
    fn ready(&self) -> bool {
        self.consent == Consent::Ready
    }
    fn clear(&mut self) {
        self.worker = None;
        self.consent = Consent::Idle;
        self.ticket = None;

        self.choices = 0;
    }
    fn event(&self, signal: Signal) -> Event {
        Event::Video {
            outgoing: self.sending,
            session: self.session.clone(),
            signal,
        }
    }
    pub fn stop(&mut self, emit: &dyn Fn(Event)) -> Option<Body> {
        let source = self.source;
        let notify = self.ready();
        let active = self.worker.is_some() || notify;
        self.clear();
        if active {
            emit(self.event(Signal::Stopped { source }));
        }
        notify.then_some(self.body(Signal::Stopped { source }))
    }
    pub fn tap(&self, source: u32, sink: dualconnect_media::stream::Tap) {
        if self.sending && self.window && self.ready() && self.source == source {
            let _ = self.submit(Work::Record(sink, self.quality));
        }
    }
    pub fn preview(&self, source: u32, reply: tokio::sync::oneshot::Sender<Vec<u8>>) {
        if self.sending
            && self.window
            && self.ready()
            && self.ticket.is_some()
            && self.source == source
        {
            let _ = self.submit(Work::Preview(Box::new(move |bytes| {
                let _ = reply.send(bytes);
            })));
        }
    }
    fn submit(&self, work: Work) -> Result<()> {
        if self.worker.as_ref().is_some_and(|w| w.submit(work)) {
            Ok(())
        } else {
            Err(Fault::Busy)
        }
    }
    pub fn command(&mut self, cmd: Command, emit: &dyn Fn(Event)) -> Result<Option<Body>> {
        match cmd {
            Command::Pick if self.sending && self.worker.is_none() => {
                self.source = self.source.checked_add(1).ok_or(Fault::Denied)?;
                let source = self.source;
                let tx = self.sender.clone();
                self.worker = Some(
                    Worker::pick(self.window, self.local, self.peer, move |report| {
                        tx.try_send((source, report)).is_ok()
                    })
                    .map_err(|_| Fault::Busy)?,
                );
                Ok(None)
            }
            Command::Select { source, index }
                if self.window && self.sending && self.source == source && index < self.choices =>
            {
                self.submit(Work::Select(index))?;
                self.choices = 0;
                Ok(None)
            }
            Command::Configure { source, quality }
                if self.window && self.sending && self.source == source && quality.valid() =>
            {
                if self.ticket.is_some() {
                    self.submit(Work::Quality(quality))?;
                }
                self.quality = quality;
                Ok(None)
            }
            Command::Change { source }
                if self.window
                    && self.sending
                    && source == self.source
                    && self.worker.is_some() =>
            {
                let stopped = self.stop(emit);
                if self.command(Command::Pick, emit).is_err() {
                    emit(Event::CaptureError {
                        session: self.session.clone(),
                        error: Failure::Busy,
                    });
                }
                Ok(stopped)
            }
            Command::Start { source, quality }
                if self.sending && self.source == source && self.consent == Consent::Selected =>
            {
                if self.window {
                    let q = quality.filter(|q| q.valid()).ok_or(Fault::Denied)?;
                    self.quality = q;
                }
                self.consent = Consent::Ready;
                let s = Signal::Ready { source };
                emit(self.event(s.clone()));
                Ok(Some(self.body(s)))
            }
            Command::Stop if self.sending => Ok(self.stop(emit)),
            Command::Viewer { signal }
                if !self.sending
                    && self.ready()
                    && signal.source() == self.source
                    && signal.valid(false) =>
            {
                match &signal {
                    Signal::Offer { ticket, .. } => self.ticket = Some(*ticket),
                    Signal::Suspend { .. } => self.ticket = None,
                    _ => {}
                }
                Ok(Some(self.body(signal)))
            }
            _ => Err(Fault::Denied),
        }
    }
    pub fn receive(&mut self, s: Signal, emit: &dyn Fn(Event)) -> Result<()> {
        if !s.valid(!self.sending) {
            return Err(Fault::Denied);
        }
        if let Signal::Ready { source } = s {
            if self.ready() || source <= self.source {
                return Err(Fault::Protocol);
            }
            self.source = source;
            self.consent = Consent::Ready;
        }
        if !self.ready() || s.source() != self.source {
            return Ok(());
        }
        if self.sending {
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
                        quality: if self.window { self.quality } else { quality },
                    }
                }
                Signal::Suspend { .. } => {
                    self.ticket = None;
                    emit(self.event(s));
                    Work::Suspend
                }
                Signal::Quality { quality, .. } if !self.window => Work::Quality(quality),
                Signal::Quality { .. } => return Ok(()),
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
            if let Signal::Answer { sdp, .. } = &s
                && !peer_candidates(sdp, self.peer)
            {
                return Err(Fault::Denied);
            }
            if matches!(s, Signal::Stopped { .. }) {
                self.clear();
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
            Report::Choices(labels) => {
                self.choices = labels.len();
                emit(Event::Choices {
                    session,
                    source,
                    labels,
                });
                return None;
            }
            Report::Minimized(paused) => {
                let signal = Signal::Minimized { source, paused };
                emit(self.event(signal.clone()));
                if !self.ready() {
                    return None;
                }
                signal
            }
            Report::Selected(name) => {
                self.consent = Consent::Selected;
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
            Report::Suspended(ticket) if self.ticket == Some(ticket) => {
                self.ticket = None;
                emit(self.event(Signal::Suspend { source }));
                return None;
            }
            Report::Live(ticket, width, height, fps, rate, hardware)
                if self.ticket == Some(ticket) =>
            {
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
        Some(self.body(s))
    }
}

#[test]
fn candidates_are_bound_to_control_peer() {
    let ip = std::net::Ipv4Addr::LOCALHOST.into();
    let valid = "a=candidate:1 1 udp 100 127.0.0.1 5555 typ host";
    assert!(peer_candidates(valid, ip));
    assert!(!peer_candidates("", ip));
    assert!(!peer_candidates(
        &format!("{valid}\r\na=candidate:2 1 udp 90 192.168.1.1 5123 typ host"),
        ip
    ));
}
#[test]
fn viewer_cannot_pick_or_replay_authorization() {
    let ip = std::net::Ipv4Addr::LOCALHOST.into();
    let mut plane = Plane::new(
        String::new(),
        false,
        ip,
        ip,
        tokio::sync::mpsc::channel(2).0,
    );
    assert!(plane.command(Command::Pick, &|_| {}).is_err());
    assert!(
        plane
            .command(
                Command::Start {
                    source: 1,
                    quality: None
                },
                &|_| {}
            )
            .is_err()
    );
    assert!(plane.receive(Signal::Ready { source: 1 }, &|_| {}).is_ok());
    assert!(
        plane
            .receive(Signal::Stopped { source: 1 }, &|_| {})
            .is_ok()
    );
    assert!(plane.receive(Signal::Ready { source: 1 }, &|_| {}).is_err());
    assert!(!plane.ready());
}

#[test]
fn window_consent_is_bound_to_the_selected_generation() {
    let ip = std::net::Ipv4Addr::LOCALHOST.into();
    let mut outgoing =
        Plane::new("pair".into(), true, ip, ip, tokio::sync::mpsc::channel(2).0).window();
    let mut incoming = Plane::new(
        "pair".into(),
        false,
        ip,
        ip,
        tokio::sync::mpsc::channel(2).0,
    );
    assert!(
        incoming
            .receive(Signal::Ready { source: 1 }, &|_| {})
            .is_ok()
    );
    outgoing.source = 1;
    let start = |source| Command::Start {
        source,
        quality: Some(Quality::default()),
    };
    assert!(outgoing.command(start(1), &|_| {}).is_err());
    outgoing.consent = Consent::Selected;
    assert!(outgoing.command(start(2), &|_| {}).is_err());
    assert!(matches!(
        outgoing.command(start(1), &|_| {}),
        Ok(Some(Body::WindowVideo(Signal::Ready { source: 1 })))
    ));
    assert!(outgoing.command(start(1), &|_| {}).is_err());
    assert!(matches!(
        outgoing.stop(&|_| {}),
        Some(Body::WindowVideo(Signal::Stopped { source: 1 }))
    ));
    assert!(incoming.ready());
    assert!(!outgoing.ready());
    assert!(outgoing.command(start(1), &|_| {}).is_err());
}
