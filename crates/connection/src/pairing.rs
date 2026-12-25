//! OPAQUE login. The primary provisions a single, volatile registration
//! locally. Login is bound to the TLS exporter and both certificate IDs.
use super::{Fault, Result, read, send, transport::Channel};
use opaque_ke::{
    CipherSuite, ClientLogin, ClientLoginFinishParameters, ClientRegistration,
    CredentialFinalization, CredentialRequest, CredentialResponse, Identifiers, ServerLogin,
    ServerLoginParameters, ServerRegistration, ServerSetup, rand::rngs::OsRng,
};
struct Suite;
impl CipherSuite for Suite {
    type OprfCs = opaque_ke::Ristretto255;
    type KeyExchange = opaque_ke::TripleDh<opaque_ke::Ristretto255, sha2::Sha512>;
    type Ksf = opaque_ke::ksf::Identity;
}
fn auth<T>(_: T) -> Fault {
    Fault::Authentication
}
const USER: &[u8] = b"DualConnect/1";
pub(super) async fn prove(link: &mut Channel, own: &str, primary: bool, code: &str) -> Result<()> {
    if code.len() != 6 || !code.bytes().all(|b| b.is_ascii_digit()) {
        return Err(Fault::Authentication);
    }
    let (client, server) = if primary {
        (link.peer.as_str(), own)
    } else {
        (own, link.peer.as_str())
    };
    let identifiers = Identifiers {
        client: Some(client.as_bytes()),
        server: Some(server.as_bytes()),
    };
    let context = Some(link.binding.as_slice());
    let pass = code.as_bytes();
    let wire = &mut link.wire;
    if primary {
        let setup = ServerSetup::<Suite>::new(&mut OsRng);
        let reg = ClientRegistration::<Suite>::start(&mut OsRng, pass).map_err(auth)?;
        let resp = ServerRegistration::<Suite>::start(&setup, reg.message, USER).map_err(auth)?;
        let upload = reg
            .state
            .finish(
                &mut OsRng,
                pass,
                resp.message,
                opaque_ke::ClientRegistrationFinishParameters {
                    identifiers,
                    ..Default::default()
                },
            )
            .map_err(auth)?;
        let file = ServerRegistration::finish(upload.message);
        let first: Vec<u8> = read(wire).await?;
        let params = ServerLoginParameters {
            identifiers,
            context,
        };
        let start = ServerLogin::start(
            &mut OsRng,
            &setup,
            Some(file),
            CredentialRequest::deserialize(&first).map_err(auth)?,
            USER,
            params.clone(),
        )
        .map_err(auth)?;
        send(wire, &start.message.serialize().to_vec()).await?;
        let last: Vec<u8> = read(wire).await.map_err(auth)?;
        start
            .state
            .finish(
                CredentialFinalization::deserialize(&last).map_err(auth)?,
                params,
            )
            .map_err(auth)?;
    } else {
        let start = ClientLogin::<Suite>::start(&mut OsRng, pass).map_err(auth)?;
        send(wire, &start.message.serialize().to_vec()).await?;
        let resp: Vec<u8> = read(wire).await?;
        let end = start
            .state
            .finish(
                &mut OsRng,
                pass,
                CredentialResponse::deserialize(&resp).map_err(auth)?,
                ClientLoginFinishParameters {
                    context,
                    identifiers,
                    ksf: None,
                },
            )
            .map_err(auth)?;
        send(wire, &end.message.serialize().to_vec()).await?;
    }
    Ok(())
}

pub(super) struct Challenge {
    pub code: zeroize::Zeroizing<String>,
    pub expires: tokio::time::Instant,
    pub remaining: u8,
}
impl Challenge {
    pub fn new() -> Self {
        use rand::Rng;
        Self {
            code: zeroize::Zeroizing::new(format!(
                "{:06}",
                rand::rngs::OsRng.gen_range(0..1_000_000)
            )),
            expires: tokio::time::Instant::now() + std::time::Duration::from_secs(300),
            remaining: 5,
        }
    }
    pub fn attempt(&mut self) -> Result<()> {
        if tokio::time::Instant::now() >= self.expires {
            return Err(Fault::Expired);
        }
        self.remaining = self.remaining.checked_sub(1).ok_or(Fault::Attempts)?;
        Ok(())
    }
}
#[test]
fn expire_and_limit() {
    let mut c = Challenge::new();
    for _ in 0..5 {
        assert!(c.attempt().is_ok());
    }
    assert_eq!(c.attempt(), Err(Fault::Attempts));
    c.expires = tokio::time::Instant::now();
    assert_eq!(c.attempt(), Err(Fault::Expired));
}
