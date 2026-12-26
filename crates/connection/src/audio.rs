//! Session-local audio grants are independent of screen and window grants.
use super::{
    protocol::{Body, Event},
    video::peer_candidates,
};
use dualconnect_audio::{
    Error,
    protocol::{Command, Signal},
};
use dualconnect_media::audio::{Report, Work, Worker};
use std::net::IpAddr;
use tokio::sync::mpsc::Sender;
pub(super) struct Audio {
    pub session: String,
    primary: bool,
    local: IpAddr,
    peer: IpAddr,
    source: u32,
    choices: usize,
    endpoints: usize,
    authorized: bool,
    ticket: Option<u32>,
    worker: Option<Worker>,
    tx: Sender<(u32, Report)>,
}
impl Audio {
    pub fn new(
        session: String,
        primary: bool,
        local: IpAddr,
        peer: IpAddr,
        tx: Sender<(u32, Report)>,
    ) -> Self {
        Self {
            session,
            primary,
            local,
            peer,
            source: 0,
            choices: 0,
            endpoints: 0,
            authorized: false,
            ticket: None,
            worker: None,
            tx,
        }
    }
    fn emit(&self, signal: &Signal, emit: &dyn Fn(Event)) {
        emit(Event::Audio {
            session: self.session.clone(),
            signal: signal.clone(),
        });
    }
    pub fn stop(&mut self, emit: &dyn Fn(Event)) -> Option<Body> {
        let notify = self.authorized && self.primary;
        self.worker = None;
        self.authorized = false;
        self.ticket = None;
        self.choices = 0;
        let signal = Signal::Stopped {
            source: self.source,
        };
        self.emit(&signal, emit);
        notify.then_some(Body::Audio(signal))
    }
    fn fail(&mut self, error: Error, emit: &dyn Fn(Event)) -> Option<Body> {
        let stopped = self.stop(emit);
        emit(Event::AudioError {
            session: self.session.clone(),
            error,
        });
        stopped
    }
    pub fn command(&mut self, c: Command, emit: &dyn Fn(Event)) -> Option<Body> {
        match c {
            Command::List if self.primary && !self.authorized => {
                self.worker = None;
                self.choices = 0;
                self.source = self.source.checked_add(1)?;
                let source = self.source;
                let tx = self.tx.clone();
                match Worker::list(self.local, self.peer, source, move |r| {
                    tx.try_send((source, r)).is_ok()
                }) {
                    Ok(w) => {
                        self.worker = Some(w);
                        None
                    }
                    Err(e) => self.fail(e, emit),
                }
            }
            Command::Start { source, index }
                if self.primary
                    && !self.authorized
                    && source == self.source
                    && index < self.choices =>
            {
                if !self
                    .worker
                    .as_ref()
                    .is_some_and(|w| w.send(Work::Select(index)))
                {
                    return self.fail(Error::Busy, emit);
                }
                self.authorized = true;
                self.choices = 0;
                let signal = Signal::Ready {
                    source,
                    application: index >= self.endpoints,
                };
                self.emit(&signal, emit);
                Some(Body::Audio(signal))
            }
            Command::Stop if self.primary => self.stop(emit),
            Command::Viewer { signal }
                if !self.primary
                    && self.authorized
                    && signal.source() == self.source
                    && signal.valid(false) =>
            {
                match &signal {
                    Signal::Offer { ticket, .. } => self.ticket = Some(*ticket),
                    Signal::Suspend { .. } => self.ticket = None,
                    _ => {}
                }
                Some(Body::Audio(signal))
            }
            _ => None,
        }
    }
    pub fn receive(&mut self, s: Signal, emit: &dyn Fn(Event)) -> Option<Body> {
        if !s.valid(!self.primary) {
            return None;
        }
        if let Signal::Ready { source, .. } = s {
            if source <= self.source || self.authorized {
                return None;
            }
            self.source = source;
            self.authorized = true;
        }
        if !self.authorized || s.source() != self.source {
            return None;
        }
        if self.primary {
            match &s {
                Signal::Offer { ticket, .. } if self.ticket.is_none() => {
                    self.ticket = Some(*ticket);
                }
                Signal::Suspend { .. } => {
                    self.ticket = None;
                    self.emit(&s, emit);
                }
                Signal::Quality { .. } if self.ticket.is_some() => {}
                _ => return None,
            }
            if !self.worker.as_ref().is_some_and(|w| w.send(Work::Peer(s))) {
                return self.fail(Error::Busy, emit);
            }
        } else {
            if let Signal::Answer { sdp, ticket, .. } = &s
                && (self.ticket != Some(*ticket) || !peer_candidates(sdp, self.peer))
            {
                return None;
            }
            if matches!(s, Signal::Stopped { .. }) {
                return self.stop(emit);
            }
            self.emit(&s, emit);
        }
        None
    }
    pub fn report(&mut self, id: u32, report: Report, emit: &dyn Fn(Event)) -> Option<Body> {
        if id != self.source || self.worker.is_none() {
            return None;
        }
        match report {
            Report::Sources(sources) => {
                self.choices = sources.labels.len();
                self.endpoints = sources.endpoints;
                emit(Event::AudioSources {
                    session: self.session.clone(),
                    source: id,
                    sources,
                });
                None
            }
            Report::Interrupted(ticket) => {
                if self.ticket != Some(ticket) {
                    return None;
                }
                self.ticket = None;
                self.emit(&Signal::Suspend { source: id }, emit);
                None
            }
            Report::Failed(e) => self.fail(e, emit),
            Report::Signal(s) if self.authorized && self.ticket.is_some() && s.valid(true) => {
                match &s {
                    Signal::Answer { ticket, .. } if Some(*ticket) == self.ticket => {}
                    Signal::Live { .. } => self.emit(&s, emit),
                    _ => return None,
                }
                Some(Body::Audio(s))
            }
            Report::Signal(_) => None,
        }
    }
}

#[test]
fn peer_cannot_start_or_replay_audio() {
    let ip = std::net::Ipv4Addr::LOCALHOST.into();
    let mut a = Audio::new(
        "pair".into(),
        false,
        ip,
        ip,
        tokio::sync::mpsc::channel(2).0,
    );
    a.command(Command::List, &|_| {});
    a.command(
        Command::Start {
            source: 1,
            index: 0,
        },
        &|_| {},
    );
    assert!(!a.authorized && a.worker.is_none());
    let ready = Signal::Ready {
        source: 1,
        application: true,
    };
    a.receive(ready.clone(), &|_| {});
    assert!(a.authorized);
    a.receive(Signal::Stopped { source: 2 }, &|_| {});
    assert!(a.authorized);
    a.receive(Signal::Stopped { source: 1 }, &|_| {});
    a.receive(ready, &|_| {});
    assert!(!a.authorized);
}
