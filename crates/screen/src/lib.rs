//! Screen and application window capture contracts (lazy-initialized).

use dualconnect_core::{CoreError, ModuleLifecycleState};

/// Heavy media module contract: must remain uninitialized until explicit capture activation.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ScreenCaptureController {
    state: ModuleLifecycleState,
}

impl Default for ScreenCaptureController {
    fn default() -> Self {
        Self::new()
    }
}

impl ScreenCaptureController {
    /// Creates an uninitialized controller without touching Windows Graphics Capture APIs.
    #[must_use]
    pub const fn new() -> Self {
        Self {
            state: ModuleLifecycleState::UninitializedLazy,
        }
    }

    /// Returns the current lifecycle state.
    #[must_use]
    pub const fn state(&self) -> ModuleLifecycleState {
        self.state
    }

    /// Placeholder for enumerating authorized capturable windows/displays.
    ///
    /// # Errors
    /// Always returns `CoreError::not_implemented` in Phase 1.
    pub fn list_authorized_sources(&self) -> Result<Vec<String>, CoreError> {
        Err(CoreError::not_implemented(
            "dualconnect-screen",
            "Windows Graphics Capture source enumeration",
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn screen_controller_starts_uninitialized() {
        let controller = ScreenCaptureController::new();
        assert_eq!(controller.state(), ModuleLifecycleState::UninitializedLazy);
    }
}
#[cfg(windows)]
pub mod capture;
#[cfg(windows)]
pub mod source;

#[cfg(windows)]
pub mod scale;
