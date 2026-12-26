# Phase 4 screen streaming

**PARTIALLY READY — ACTION REQUIRED**

Branch `feature/phase-4-screen-streaming` builds on Phase 3 commit `5d72538`. The existing TLS session, device approval and reconnect flow provide the control channel. Implementation commits through `1af51cf` cover source consent, capture, encoding, media transport, playback, quality and cleanup.

## Implementation

- `crates/screen` uses windows-capture 2.0.1 and windows 0.62 for system selection, Windows Graphics Capture and Direct3D 11 scaling.
- `crates/media` uses win-native-media 0.1.1 for Media Foundation H.264 and str0m 0.26 for ICE-lite and DTLS-SRTP. Hardware is preferred with software retry. Actual acceleration remains unverified.
- `crates/connection/src/video.rs` extends lan_command and lan-state with session-scoped signaling. Local confirmation and matching peer addresses constrain delivery. Revocation drops worker ownership. Main window navigation cancels the network job.
- `src/services/video.ts`, VideoSurface, the connection panel, dashboard and viewer provide playback and quality controls through WebView2. No audio or recording engine was enabled.

## Verification

Frontend type checking, lint, all 48 tests and production build passed. A regression test exposed a spurious stop notification on permission denial without a source. The implementation now checks for an active selection or stream before emitting it.

Rust formatting, workspace check, strict Clippy and all 39 Rust tests passed, including the existing approval and pin reuse regression and a local video-only str0m offer and answer exchange.

The isolated Windows 0.4.0 desktop run reached onboarding and COM 1. Create Session reached Waiting for COM 2 and Cancel connection returned to Disconnected. WebView2 advertised H.264 Main 4d001f with packetization mode 1. The test instance was closed. No user screen was captured during validation.

No second Windows PC was available. Actual LAN playback, hardware fallback and source recovery remain pending. See [Phase 5 readiness](PHASE_5_READINESS.md).
