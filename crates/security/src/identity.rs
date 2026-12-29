//! Windows user-bound TLS credentials and peer pins.
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use zeroize::Zeroize;

/// Public device metadata. The certificate fingerprint is the persistent ID.
#[derive(Clone, Serialize, Deserialize, Debug, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct Peer {
    /// User-chosen display name.
    pub name: String,
    /// SHA-256 fingerprint of the exact leaf.
    pub id: String,
    /// True for the primary computer.
    pub primary: bool,
}
/// Last explicitly approved counterpart.
#[derive(Clone, Serialize, Deserialize)]
pub struct Pin {
    /// Authenticated endpoint.
    pub peer: Peer,
    /// Last known address.
    pub address: String,
    /// First pairing in Unix seconds.
    pub since: u64,
    /// Most recent connection in Unix seconds.
    pub last: u64,
}
/// Operator-provided ICE endpoints stored alongside the local DPAPI identity.
#[derive(Default, Clone, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Ice {
    /// Optional STUN endpoint.
    pub stun: String,
    /// Optional authenticated TURN endpoint.
    pub turn: String,
    /// Short-lived account.
    pub username: String,
    /// TURN password, never sent over signaling.
    pub credential: String,
    /// Explicitly approved UDP relay address on the sender.
    pub relay: Option<std::net::IpAddr>,
}
impl Drop for Ice {
    fn drop(&mut self) {
        self.credential.zeroize();
    }
}
#[derive(Serialize, Deserialize)]
struct Secrets {
    cert: Vec<u8>,
    key: Vec<u8>,
    pin: Option<Pin>,
    #[serde(default)]
    others: Vec<Pin>,
    #[serde(default)]
    ice: Ice,
}
impl Drop for Secrets {
    fn drop(&mut self) {
        self.key.zeroize();
    }
}
/// Native only. Never serialize this handle for IPC.
pub struct Identity(Secrets);

/// Computes a stable certificate identifier.
#[must_use]
pub fn fingerprint(cert: &[u8]) -> String {
    hex::encode(Sha256::digest(cert))
}
#[cfg_attr(not(windows), allow(dead_code))]
enum Change<'a> {
    Save(Option<Pin>),
    Revoke(&'a str),
    Configure(Ice),
}
impl Identity {
    /// Make a new self-signed TLS device. First use requires OPAQUE.
    /// # Errors
    /// Fails if OS randomness is unavailable.
    #[must_use]
    pub fn generate() -> Option<Self> {
        let c = rcgen::generate_simple_self_signed(vec!["dualconnect.local".into()]).ok()?;
        Some(Self(Secrets {
            cert: c.cert.der().to_vec(),
            key: c.signing_key.serialize_der(),
            pin: None,
            others: Vec::new(),
            ice: Ice::default(),
        }))
    }
    /// Device TLS certificate.
    #[must_use]
    pub fn cert(&self) -> &[u8] {
        &self.0.cert
    }
    /// For the native TLS provider only.
    #[must_use]
    pub fn pkcs8(&self) -> &[u8] {
        &self.0.key
    }
    /// ICE credentials for the local WebRTC engine only.
    #[must_use]
    pub fn ice(&self) -> &Ice {
        &self.0.ice
    }
    /// Replace the encrypted ICE configuration.
    #[must_use]
    pub fn configure(&self, profile: &str, ice: Ice) -> Option<Self> {
        Self::transaction(profile, Some((self.cert(), Change::Configure(ice))))
    }
    /// Previously approved peer.
    #[must_use]
    pub fn pin(&self) -> Option<&Pin> {
        self.0.pin.as_ref()
    }
    /// Includes records written by the original single-peer store.
    pub fn pins(&self) -> impl Iterator<Item = &Pin> {
        self.0.pin.iter().chain(&self.0.others)
    }
    /// Look up a previously approved TLS fingerprint.
    #[must_use]
    pub fn find(&self, id: &str) -> Option<&Pin> {
        self.pins().find(|p| p.peer.id == id)
    }
    /// Remove only the chosen credential while holding the same store lock.
    #[must_use]
    pub fn revoke(&self, profile: &str, id: &str) -> Option<Self> {
        self.find(id)?;
        Self::transaction(profile, Some((self.cert(), Change::Revoke(id))))
    }
    /// Read or initialize an entry while holding the DPAPI store lock.
    #[must_use]
    pub fn load(profile: &str) -> Option<Self> {
        Self::transaction(profile, None)
    }
    /// Replace the trust record only for this identity.
    #[must_use]
    pub fn update(&self, profile: &str, pin: Option<Pin>) -> Option<Self> {
        Self::transaction(profile, Some((self.cert(), Change::Save(pin))))
    }
    #[cfg(not(windows))]
    fn transaction(_: &str, _: Option<(&[u8], Change<'_>)>) -> Option<Self> {
        None
    }
    #[cfg(windows)]
    fn transaction(profile: &str, change: Option<(&[u8], Change<'_>)>) -> Option<Self> {
        use dpapi_store::{Binding, BindingFields, Lookup, Origin, Store, Timing, WindowsOptions};
        let store = Store::windows(WindowsOptions::default());
        let binding = Binding::windows(BindingFields {
            tool: "dualconnect".into(),
            profile: profile.into(),
            origin: Origin {
                scheme: "https".into(),
                host: "dualconnect.local".into(),
                port: None,
            },
            account: None,
            kind: "identity".into(),
            resource: None,
            oauth: None,
        })
        .ok()?;
        let mut lock = store
            .lock(&binding, std::time::Duration::from_secs(3))
            .ok()?;
        let mut identity = match store.get_locked(&lock, Timing::Bounded).ok()? {
            Lookup::Found { secret, .. } => {
                let data: Secrets = serde_json::from_slice(&secret).ok()?;
                rcgen::KeyPair::try_from(data.key.as_slice()).ok()?;
                if data.cert.is_empty() {
                    return None;
                }
                if change.is_none() {
                    return Some(Self(data));
                }
                Self(data)
            }
            Lookup::Missing => Self::generate()?,
        };
        if let Some((cert, pin)) = change {
            if cert != identity.cert() {
                return None;
            }
            let store = &mut identity.0;
            match pin {
                Change::Save(Some(next)) => {
                    if let Some(old) = store.pin.take() {
                        store.others.push(old);
                    }
                    store.others.retain(|p| p.peer.id != next.peer.id);
                    if store.others.len() >= 32 {
                        return None;
                    }
                    store.pin = Some(next);
                }
                Change::Save(None) => {
                    store.others.clear();
                    store.pin = None;
                }
                Change::Configure(ice) => store.ice = ice,
                Change::Revoke(id) => {
                    store.others.retain(|p| p.peer.id != id);
                    if store.pin.as_ref().is_some_and(|p| p.peer.id == id) {
                        store.pin = store.others.pop();
                    }
                }
            }
        }
        let bytes = zeroize::Zeroizing::new(serde_json::to_vec(&identity.0).ok()?);
        store.set(&mut lock, &bytes).ok()?;
        Some(identity)
    }
}
#[cfg(all(test, windows))]
mod tests {
    use super::*;
    #[test]
    fn dpapi_roundtrip() -> Result<(), &'static str> {
        let profile = format!("test-{}", std::process::id());
        let a = Identity::load(&profile).ok_or("DPAPI")?;
        let b = Identity::load(&profile).ok_or("DPAPI")?;
        assert_eq!(a.cert(), b.cert());
        let b = b.update(&profile, None).ok_or("clear")?;
        for id in ["one", "two"] {
            b.update(
                &profile,
                Some(Pin {
                    peer: Peer {
                        id: id.into(),
                        primary: true,
                        name: id.into(),
                    },
                    address: "127.0.0.1:47921".into(),
                    since: 1,
                    last: 2,
                }),
            )
            .ok_or("pin")?;
        }
        let saved = Identity::load(&profile).ok_or("load")?;
        assert_eq!(saved.pins().count(), 2);
        let after = saved.revoke(&profile, "one").ok_or("revoke")?;
        assert!(after.find("two").is_some() && after.find("one").is_none());
        Ok(())
    }
}
