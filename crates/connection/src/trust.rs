//! Explicit device pinning and removal.
use super::{Fault, Result};
use dualconnect_security::identity::{Identity, Peer, Pin};
use std::time::{SystemTime, UNIX_EPOCH};
pub(super) fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs()
}
pub(super) fn matches(pin: Option<&Pin>, peer: &Peer) -> Result<bool> {
    if let Some(p) = pin {
        if p.peer.id != peer.id || p.peer.primary != peer.primary {
            return Err(Fault::Identity);
        }
        Ok(true)
    } else {
        Ok(false)
    }
}
/// Return the public identity and current peer pin only.
/// # Errors
/// Windows user credential store unavailable.
pub fn devices(profile: &str) -> std::result::Result<(String, Option<Pin>), Fault> {
    let id = Identity::load(profile).ok_or(Fault::Storage)?;
    Ok((
        dualconnect_security::identity::fingerprint(id.cert()),
        id.pin().cloned(),
    ))
}
/// Caller must first shut down the session task.
/// # Errors
/// Fails closed on storage errors.
pub fn forget(profile: &str) -> std::result::Result<(), Fault> {
    Identity::load(profile)
        .and_then(|i| i.update(profile, None))
        .ok_or(Fault::Storage)?;
    Ok(())
}
pub(super) fn remember(
    id: &Identity,
    profile: &str,
    peer: &Peer,
    address: String,
) -> Result<Identity> {
    matches(id.pin(), peer)?;
    let pin = Pin {
        peer: peer.clone(),
        address,
        since: id.pin().map_or_else(now, |p| p.since),
        last: now(),
    };
    id.update(profile, Some(pin)).ok_or(Fault::Storage)
}
#[test]
fn new_identity_is_not_a_rename() {
    let mut peer = Peer {
        name: "PC".into(),
        id: "a".into(),
        primary: true,
    };
    let pin = Pin {
        peer: peer.clone(),
        address: String::new(),
        since: 0,
        last: 0,
    };
    peer.id = "b".into();
    assert_eq!(matches(Some(&pin), &peer), Err(Fault::Identity));
}
