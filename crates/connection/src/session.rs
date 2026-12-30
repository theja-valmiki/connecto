use super::{
    Duration, Fault, Listeners, Result, SocketAddr, TcpStream, dial, discovery,
    pairing::{self, Challenge},
    protocol::{Action, Decision, Event, Hello},
    read, send, timed,
    transport::{self, Wire},
    trust,
};
use dualconnect_security::identity::{Identity, Peer, fingerprint};
use rand::{Rng, rngs::OsRng};
use tokio::{sync::mpsc::Receiver, time::timeout_at};
use zeroize::Zeroizing;
/// Configuration is supplied by the native application after role validation.
#[allow(
    missing_docs,
    reason = "Inputs correspond to saved preferences and explicit connection parameters"
)]
pub struct Config {
    pub primary: bool,
    pub name: String,
    pub profile: String,
    pub port: u16,
    pub target: Option<SocketAddr>,
    pub code: Zeroizing<String>,
    pub retry: u64,
    pub selected: Option<String>,
    pub remote: bool,
}
pub(super) struct Session {
    pub cfg: Config,
    pub identity: Identity,
    pub local: Peer,
    pub actions: Receiver<Action>,
    pub emit: Box<dyn Fn(Event) + Send + Sync>,
}
pub(super) struct Link {
    pub peer: Peer,
    pub wire: Wire,
    pub id: String,
    pub address: SocketAddr,
    pub trusted: bool,
}
impl Session {
    async fn verify(
        &self,
        socket: TcpStream,
        code: &str,
        resuming: bool,
    ) -> Result<(Wire, Peer, bool)> {
        let primary = self.local.primary;
        let mut link = transport::negotiate(socket, &self.identity, !primary).await?;
        if self
            .cfg
            .selected
            .as_ref()
            .is_some_and(|id| id != &link.peer)
        {
            return Err(Fault::Identity);
        }
        if resuming && self.identity.pin().is_none_or(|p| p.peer.id != link.peer) {
            return Err(Fault::Identity);
        }
        let hello = Hello {
            peer: Peer {
                name: "Device".into(),
                ..self.local.clone()
            },
            trusted: self.identity.find(&link.peer).is_some(),
            version: 2,
            app: env!("CARGO_PKG_VERSION").into(),
        };
        send(&mut link.wire, &hello).await?;
        let mut other: Hello = read(&mut link.wire).await?;
        if other.version != 2 || other.app != hello.app {
            return Err(Fault::Version);
        }
        if other.peer.id != link.peer
            || other.peer.primary == primary
            || !super::valid_name(&other.peer.name)
        {
            return Err(Fault::Identity);
        }
        let trusted = trust::matches(self.identity.find(&link.peer), &other.peer)? && other.trusted;
        if !trusted {
            if resuming || self.cfg.selected.is_some() {
                return Err(Fault::Identity);
            }
            pairing::prove(&mut link, &self.local.id, !primary, code).await?;
        }
        send(&mut link.wire, &self.local.name).await?;
        other.peer.name = read(&mut link.wire).await?;
        if !super::valid_name(&other.peer.name) {
            return Err(Fault::Identity);
        }
        Ok((link.wire, other.peer, trusted))
    }
    async fn host(&mut self, listener: &Listeners, resuming: bool) -> Result<Link> {
        let mut challenge = Challenge::new();
        let beacon = if cfg!(test) || self.cfg.remote {
            Err(Fault::Discovery)
        } else {
            discovery::advertise(&self.local.id, &self.local.name, self.cfg.port)
        };
        let expires = trust::now() + 300;
        loop {
            if !resuming && challenge.remaining == 0 {
                return Err(Fault::Attempts);
            }
            if !resuming {
                (self.emit)(Event::Waiting {
                    code: challenge.code.to_string(),
                    expires,
                    remaining: challenge.remaining,
                    advertised: beacon.is_ok(),
                });
            }
            let (socket, mut address) = if self.cfg.selected.is_some() {
                let pair = listener.accept(self.cfg.remote).await?;
                challenge = Challenge::new();
                pair
            } else {
                timeout_at(challenge.expires, listener.accept(self.cfg.remote))
                    .await
                    .map_err(|_| Fault::Expired)??
            };
            address.set_port(self.cfg.port);
            if !resuming {
                challenge.attempt()?;
            }
            let attempt = timeout_at(
                challenge.expires,
                timed(12, self.verify(socket, &challenge.code, resuming)),
            )
            .await
            .map_err(|_| Fault::Expired)?;
            let (mut wire, peer, trusted) = match attempt {
                Ok(v) => v,
                Err(error) => {
                    (self.emit)(Event::Warning {
                        error,
                        site: "verify",
                        line: line!(),
                    });
                    tokio::time::sleep(Duration::from_secs(1)).await;
                    continue;
                }
            };
            drop(beacon);
            if !trusted {
                let request = format!("{:032x}", OsRng.r#gen::<u128>());
                (self.emit)(Event::Approval {
                    peer: peer.clone(),
                    request: request.clone(),
                });
                let action = timeout_at(challenge.expires, self.actions.recv())
                    .await
                    .map_err(|_| Fault::Expired)?;
                if !matches!(action,Some(Action::Approve{request:r}) if r==request) {
                    send(&mut wire, &Decision::Rejected).await?;
                    return Err(Fault::Rejected);
                }
            }
            let sid = OsRng.r#gen::<u128>();
            timed(5, send(&mut wire, &Decision::Accepted(sid))).await?;
            return Ok(Link {
                peer,
                wire,
                id: format!("{sid:032x}"),
                address,
                trusted,
            });
        }
    }
    async fn join(&self, resuming: bool) -> Result<Link> {
        let address = self.cfg.target.ok_or(Fault::Address)?;
        let socket = if self.cfg.remote {
            let route = super::routed(&address.to_string())?;
            timed(6, async {
                TcpStream::connect(route)
                    .await
                    .map_err(|_| Fault::Unreachable)
            })
            .await?
        } else {
            dial(address).await?
        };
        let (mut wire, peer, trusted) =
            timed(12, self.verify(socket, &self.cfg.code, resuming)).await?;
        if !resuming {
            (self.emit)(Event::Pending);
        }
        match timed(300, read(&mut wire)).await? {
            Decision::Accepted(sid) => Ok(Link {
                peer,
                wire,
                id: format!("{sid:032x}"),
                address,
                trusted,
            }),
            Decision::Rejected => Err(Fault::Rejected),
        }
    }
    pub(super) async fn connect(
        &mut self,
        listeners: Option<&Listeners>,
        retry: bool,
    ) -> Result<Link> {
        if let Some(l) = listeners {
            self.host(l, retry).await
        } else {
            self.join(retry).await
        }
    }
}
/// Run one cancellable session. Dropping the future closes its listener and transport.
/// # Errors
/// Returns a sanitized connection or protocol failure.
pub async fn run(
    cfg: Config,
    actions: Receiver<Action>,
    emit: impl Fn(Event) + Send + Sync + 'static,
) -> std::result::Result<(), Fault> {
    run_detailed(cfg, actions, emit).await.map_err(|e| e.0)
}
/// Run a session and report the stage and source line that observed a failure.
/// # Errors
/// Returns the sanitized fault, stage and line in this file.
pub async fn run_detailed(
    cfg: Config,
    actions: Receiver<Action>,
    emit: impl Fn(Event) + Send + Sync + 'static,
) -> std::result::Result<(), (Fault, &'static str, u32)> {
    if !super::valid_name(&cfg.name) || cfg.retry > 60 || cfg.primary != cfg.target.is_some() {
        return Err((Fault::Denied, "validate", line!()));
    }
    let identity = Identity::load(&cfg.profile).ok_or((Fault::Storage, "identity", line!()))?;
    if cfg.remote && cfg.selected.is_none()
        || cfg.selected.as_ref().is_some_and(|id| {
            identity
                .find(id)
                .is_none_or(|p| p.peer.primary == cfg.primary)
        })
    {
        return Err((Fault::Identity, "trust", line!()));
    }
    let local = Peer {
        name: cfg.name.clone(),
        primary: cfg.primary,
        id: fingerprint(identity.cert()),
    };
    let mut state = Session {
        cfg,
        identity,
        local,
        actions,
        emit: Box::new(emit),
    };
    let listeners = if state.cfg.primary {
        None
    } else {
        Some(
            Listeners::open(state.cfg.port)
                .await
                .map_err(|e| (e, "listen", line!()))?,
        )
    };
    let mut link = state
        .connect(listeners.as_ref(), false)
        .await
        .map_err(|e| {
            (
                e,
                if listeners.is_some() { "host" } else { "join" },
                line!(),
            )
        })?;
    zeroize::Zeroize::zeroize(&mut *state.cfg.code);
    loop {
        match state.control(&mut link).await {
            Err(Fault::Disconnected | Fault::Timeout) if link.trusted && state.cfg.retry > 0 => {
                (state.emit)(Event::Reconnecting);
                drop(link);
                link = Box::pin(timed(state.cfg.retry, state.reconnect(listeners.as_ref())))
                    .await
                    .map_err(|e| (e, "retry", line!()))?;
                while state.actions.try_recv().is_ok() {}
            }
            result => return result.map_err(|e| (e, "session", line!())),
        }
    }
}

impl Session {
    async fn reconnect(&mut self, listeners: Option<&Listeners>) -> Result<Link> {
        if listeners.is_some() {
            return self.connect(listeners, true).await;
        }
        let peer = self.identity.pin().ok_or(Fault::Identity)?.peer.clone();
        let (tx, mut rx) = tokio::sync::mpsc::channel(1);
        let scan = discovery::browse(move |items| {
            if let Some(candidate) = items.iter().find(|item| {
                item.instance
                    .starts_with(&format!("dc-{}.", &peer.id[..16]))
            }) {
                let _ = tx.try_send(candidate.address);
            }
        });
        let attempts = async {
            for wait in [0, 1, 3, 7, 15, 30]
                .into_iter()
                .chain(std::iter::repeat(30))
            {
                tokio::time::sleep(Duration::from_secs(wait)).await;
                if let Ok(address) = rx.try_recv() {
                    self.cfg.target = Some(address);
                }
                match self.connect(None, true).await {
                    Ok(link) => return Ok(link),
                    Err(Fault::Identity) => return Err(Fault::Identity),
                    Err(_) => {}
                }
            }
            Err(Fault::Timeout)
        };
        tokio::pin!(attempts);
        tokio::select! {r=&mut attempts=>r,_=scan=>attempts.await}
    }
}
