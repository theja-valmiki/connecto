//! Local persistence contracts (SQLite will be introduced in later phases).

pub mod preferences;
use dualconnect_core::{CoreError, DeviceRole};

/// Placeholder for persisting the selected COM 1 / COM 2 device role.
///
/// # Errors
/// Always returns `CoreError::not_implemented` in Phase 1.
pub fn save_device_role(_role: DeviceRole) -> Result<(), CoreError> {
    Err(CoreError::not_implemented(
        "dualconnect-storage",
        "SQLite device role persistence",
    ))
}

#[cfg(test)]
mod tests {
    use super::*;
    use dualconnect_core::ErrorCode;

    #[test]
    fn save_device_role_reports_not_implemented() {
        let err = save_device_role(DeviceRole::Primary).err();
        assert!(matches!(err, Some(e) if e.code == ErrorCode::NotImplemented));
    }
}
