//! Isolated Windows native integration boundary (`windows-rs` proofs of concept will live here).

use dualconnect_core::CoreError;
use serde::{Deserialize, Serialize};

/// Supported Windows theme modes detected from the OS in future phases.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WindowsTheme {
    /// Light mode.
    Light,
    /// Dark mode.
    Dark,
    /// Unknown or non-Windows host.
    Unknown,
}

/// Checks whether the current build targets Windows.
#[must_use]
pub const fn is_windows_target() -> bool {
    cfg!(target_os = "windows")
}

/// Placeholder for future `windows-rs` virtual desktop navigation integration.
///
/// # Errors
/// Always returns `CoreError::not_implemented` in Phase 1.
pub fn query_virtual_desktop_support() -> Result<bool, CoreError> {
    Err(CoreError::not_implemented(
        "dualconnect-windows-native",
        "Virtual desktop integration",
    ))
}

#[cfg(test)]
mod tests {
    use super::*;
    use dualconnect_core::ErrorCode;

    #[test]
    fn unimplemented_virtual_desktop_returns_structured_error() {
        let err = query_virtual_desktop_support().err();
        assert!(err.is_some());
        if let Some(e) = err {
            assert_eq!(e.code, ErrorCode::NotImplemented);
        }
    }
}
