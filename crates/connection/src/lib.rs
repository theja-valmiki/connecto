//! LAN discovery (mDNS) and peer connection management skeleton.

use dualconnect_core::CoreError;
use dualconnect_security::PairingChallenge;
use serde::{Deserialize, Serialize};

/// Connection status reported to upper layers in future phases.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConnectionState {
    /// Not connected to any peer.
    Disconnected,
    /// Discovering peers over LAN.
    Discovering,
    /// Active authenticated LAN session.
    Connected,
}

/// Placeholder for LAN mDNS peer discovery.
///
/// # Errors
/// Always returns `CoreError::not_implemented` in Phase 1.
pub fn discover_lan_peers() -> Result<Vec<String>, CoreError> {
    Err(CoreError::not_implemented(
        "dualconnect-connection",
        "mDNS LAN peer discovery",
    ))
}

/// Placeholder for establishing an authenticated LAN session.
///
/// # Errors
/// Delegates validation to `dualconnect-security` and returns `NotImplemented` in Phase 1.
pub fn connect_peer(challenge: &PairingChallenge) -> Result<ConnectionState, CoreError> {
    dualconnect_security::verify_pairing_challenge(challenge)?;
    Err(CoreError::not_implemented(
        "dualconnect-connection",
        "Peer-to-peer LAN connection",
    ))
}

#[cfg(test)]
mod tests {
    use super::*;
    use dualconnect_core::ErrorCode;

    #[test]
    fn discover_lan_peers_returns_not_implemented() {
        let err = discover_lan_peers().err();
        assert!(matches!(err, Some(e) if e.code == ErrorCode::NotImplemented));
    }
}
