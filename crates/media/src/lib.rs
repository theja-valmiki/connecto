//! Media transport & hardware acceleration contracts (Direct3D 11 / WebRTC in future phases).
//!
//! Raw video frames must never be transferred over Tauri IPC.

use dualconnect_audio::AudioCaptureController;
use dualconnect_core::{CoreError, ModuleLifecycleState};
use dualconnect_screen::ScreenCaptureController;

/// Heavy media pipeline orchestrator (lazy-initialized).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MediaPipeline {
    state: ModuleLifecycleState,
    screen: ScreenCaptureController,
    audio: AudioCaptureController,
}

impl Default for MediaPipeline {
    fn default() -> Self {
        Self::new()
    }
}

impl MediaPipeline {
    /// Creates an uninitialized media pipeline without starting D3D11 or WebRTC.
    #[must_use]
    pub const fn new() -> Self {
        Self {
            state: ModuleLifecycleState::UninitializedLazy,
            screen: ScreenCaptureController::new(),
            audio: AudioCaptureController::new(),
        }
    }

    /// Returns whether any underlying heavy media subsystem has been initialized.
    #[must_use]
    pub const fn is_initialized(&self) -> bool {
        matches!(self.state, ModuleLifecycleState::Ready)
            || matches!(self.screen.state(), ModuleLifecycleState::Ready)
            || matches!(self.audio.state(), ModuleLifecycleState::Ready)
    }

    /// Placeholder for starting a WebRTC media session.
    ///
    /// # Errors
    /// Always returns `CoreError::not_implemented` in Phase 1.
    pub fn start_session(&self) -> Result<(), CoreError> {
        Err(CoreError::not_implemented(
            "dualconnect-media",
            "WebRTC / Direct3D 11 media pipeline",
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn media_pipeline_does_not_initialize_on_creation() {
        let pipeline = MediaPipeline::new();
        assert!(!pipeline.is_initialized());
    }
}
#[cfg(windows)]
mod encode;
#[cfg(windows)]
mod rtc;
pub mod stream;

#[cfg(windows)]
pub mod worker;

#[cfg(windows)]
pub mod audio;

/// A sender accepts ICE from its signaling peer or one locally approved TURN
/// allocation IP. A remote offer cannot add addresses to this allowlist.
static RELAY: std::sync::RwLock<Option<std::net::IpAddr>> = std::sync::RwLock::new(None);
/// Configure the sole active session before creating any media workers.
pub fn set_relay(ip: Option<std::net::IpAddr>) {
    if let Ok(mut relay) = RELAY.write() {
        *relay = ip;
    }
}
/// Capture the route policy when opening a sender.
#[must_use]
pub fn relay() -> Option<std::net::IpAddr> {
    RELAY.read().ok().and_then(|r| *r)
}

static STUN: std::sync::RwLock<Option<std::net::SocketAddr>> = std::sync::RwLock::new(None);
/// Use a numeric, operator-selected STUN endpoint only for paired routed sessions.
pub fn set_stun(endpoint: Option<std::net::SocketAddr>) {
    if let Ok(mut current) = STUN.write() {
        *current = endpoint;
    }
}
