//! Authorized WASAPI audio capture pipeline (lazy-initialized).

use dualconnect_core::ModuleLifecycleState;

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

use serde::{Deserialize, Serialize};
/// Supported encoder presets. Rates are in bits per second.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
pub enum Profile {
    /// One channel for constrained links.
    Performance,
    /// Stereo at a reduced bitrate.
    Balanced,
    /// Default stereo.
    #[default]
    High,
}
impl Profile {
    /// Target for the Opus encoder.
    #[must_use]
    pub fn rate(self) -> u32 {
        match self {
            Self::Performance => 48_000,
            Self::Balanced => 96_000,
            Self::High => 128_000,
        }
    }
}
/// Errors contain no application names or endpoint identifiers.
#[derive(Clone, Copy, Debug, Serialize, PartialEq, Eq)]
#[allow(missing_docs, reason = "User-facing failure categories")]
pub enum Error {
    Unavailable,
    SourceClosed,
    DeviceLost,
    Unsupported,
    Encoder,
    Transport,
    Busy,
}
/// Locally visible choices, never sent to the companion.
#[derive(Clone, Serialize)]
pub struct Sources {
    /// Windows NT build.
    pub build: u32,
    /// Active render devices followed by eligible application trees.
    pub labels: Vec<String>,
    /// Number of entries representing system playback.
    pub endpoints: usize,
}

#[cfg(windows)]
mod capture;
#[cfg(windows)]
pub use capture::{Catalog, Stream, clock};

pub mod protocol;
