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
        let mut link = transport::negotiate(socket, &self.identity, primary).await?;
        let hello = Hello {
            peer: self.local.clone(),
            trusted: self.identity.pin().is_some(),
            version: 1,
            app: env!("CARGO_PKG_VERSION").into(),
        };
        send(&mut link.wire, &hello).await?;
        let other: Hello = read(&mut link.wire).await?;
        if other.version != 1 || other.app != hello.app {
            return Err(Fault::Version);
        }
        if other.peer.id != link.peer
            || other.peer.primary == primary
            || !super::valid_name(&other.peer.name)
        {
            return Err(Fault::Identity);
        }
        let trusted = trust::matches(self.identity.pin(), &other.peer)? && other.trusted;
        if !trusted {
            if resuming {
                return Err(Fault::Identity);
            }
            pairing::prove(&mut link, &self.local.id, primary, code).await?;
        }
        Ok((link.wire, other.peer, trusted))
    }
    async fn host(&mut self, listener: &Listeners, resuming: bool) -> Result<Link> {
        let mut challenge = Challenge::new();
        let beacon = discovery::advertise(&self.local.id, &self.local.name, self.cfg.port);
        let expires = trust::now() + 300;
        loop {
            if challenge.remaining == 0 {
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
            let (socket, mut address) = timeout_at(challenge.expires, listener.accept())
                .await
                .map_err(|_| Fault::Expired)??;
            address.set_port(self.cfg.port);
            challenge.attempt()?;
            let attempt = timeout_at(
                challenge.expires,
                timed(12, self.verify(socket, &challenge.code, resuming)),
            )
            .await
            .map_err(|_| Fault::Expired)?;
            let (mut wire, peer, trusted) = match attempt {
                Ok(v) => v,
                Err(error) => {
                    (self.emit)(Event::Warning { error });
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
        let socket = dial(address).await?;
        let (mut wire, peer, trusted) =
            timed(12, self.verify(socket, &self.cfg.code, resuming)).await?;
        if !resuming {
            (self.emit)(Event::Pending)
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
    if !super::valid_name(&cfg.name) || cfg.retry > 60 || cfg.primary == cfg.target.is_some() {
        return Err(Fault::Denied);
    }
    let identity = Identity::load(&cfg.profile).ok_or(Fault::Storage)?;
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
        Some(Listeners::open(state.cfg.port).await?)
    } else {
        None
    };
    let mut link = state.connect(listeners.as_ref(), false).await?;
    zeroize::Zeroize::zeroize(&mut *state.cfg.code);
    state.control(&mut link).await
}
