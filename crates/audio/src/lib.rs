//! Authorized WASAPI audio capture skeleton (lazy-initialized).

use dualconnect_core::{CoreError, ModuleLifecycleState};

/// Heavy media module contract: remains uninitialized at application startup.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AudioCaptureController {
    state: ModuleLifecycleState,
}

impl Default for AudioCaptureController {
    fn default() -> Self {
        Self::new()
    }
}

impl AudioCaptureController {
    /// Creates an uninitialized audio controller without opening WASAPI endpoints.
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

    /// Placeholder for listing authorized audio capture endpoints.
    ///
    /// # Errors
    /// Always returns `CoreError::not_implemented` in Phase 1.
    pub fn list_audio_endpoints(&self) -> Result<Vec<String>, CoreError> {
        Err(CoreError::not_implemented(
            "dualconnect-audio",
            "WASAPI audio endpoint enumeration",
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn audio_controller_starts_uninitialized() {
        let controller = AudioCaptureController::new();
        assert_eq!(controller.state(), ModuleLifecycleState::UninitializedLazy);
    }
}
