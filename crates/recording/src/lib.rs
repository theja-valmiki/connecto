//! Consent-based local recording and offline playback skeleton for COM 2.

use dualconnect_core::{CoreError, ModuleLifecycleState};

/// Recording controller (heavy media module, lazy-initialized).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RecordingController {
    state: ModuleLifecycleState,
}

impl Default for RecordingController {
    fn default() -> Self {
        Self::new()
    }
}

impl RecordingController {
    /// Creates an uninitialized recording controller.
    #[must_use]
    pub const fn new() -> Self {
        Self {
            state: ModuleLifecycleState::UninitializedLazy,
        }
    }

    /// Returns the lifecycle state.
    #[must_use]
    pub const fn state(&self) -> ModuleLifecycleState {
        self.state
    }

    /// Placeholder for starting a consent-verified local recording.
    ///
    /// # Errors
    /// Returns `InvalidInput` if consent was not granted, or `NotImplemented` in Phase 1.
    pub fn start_recording(&self, consent_granted: bool) -> Result<(), CoreError> {
        if !consent_granted {
            return Err(CoreError::invalid_input(
                "dualconnect-recording",
                "Explicit participant consent is required before recording",
            ));
        }
        Err(CoreError::not_implemented(
            "dualconnect-recording",
            "Local session recording",
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use dualconnect_core::ErrorCode;

    #[test]
    fn rejects_recording_without_consent() {
        let recorder = RecordingController::new();
        let err = recorder.start_recording(false).err();
        assert!(matches!(err, Some(e) if e.code == ErrorCode::InvalidInput));
    }
}
