//! Security, pairing, and Windows DPAPI credential protection skeleton.

use dualconnect_core::CoreError;
use serde::{Deserialize, Serialize};

/// Six-digit pairing code specification for LAN device authorization.
pub const PAIRING_CODE_LENGTH: usize = 6;

/// Pairing verification request contract for Phase 3+.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PairingChallenge {
    /// Target device identifier.
    pub device_id: String,
    /// Six-digit numeric pairing code.
    pub code: String,
}

/// Validates basic pairing code format without authorizing any session yet.
///
/// # Errors
/// Returns `InvalidInput` for malformed codes, or `NotImplemented` for valid codes in Phase 1.
pub fn verify_pairing_challenge(challenge: &PairingChallenge) -> Result<(), CoreError> {
    if challenge.code.len() != PAIRING_CODE_LENGTH
        || !challenge.code.bytes().all(|b| b.is_ascii_digit())
    {
        return Err(CoreError::invalid_input(
            "dualconnect-security",
            "Pairing code must be exactly 6 ASCII digits",
        ));
    }
    Err(CoreError::not_implemented(
        "dualconnect-security",
        "LAN pairing authentication and DPAPI storage",
    ))
}

#[cfg(test)]
mod tests {
    use super::*;
    use dualconnect_core::ErrorCode;

    #[test]
    fn rejects_invalid_pairing_code_format() {
        let challenge = PairingChallenge {
            device_id: "com2".to_owned(),
            code: "12ab".to_owned(),
        };
        let err = verify_pairing_challenge(&challenge).err();
        assert!(matches!(err, Some(e) if e.code == ErrorCode::InvalidInput));
    }
}
pub mod identity;
