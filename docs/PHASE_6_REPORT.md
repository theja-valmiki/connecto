# Phase 6 audio streaming | 0.5.0

**PARTIALLY READY — ACTION REQUIRED**

## Implementation

The feature branch starts at develop commit 63c23e8, including Phase 5 bidirectional video. Commits 52762e5, 58f0d33 and 63e5cf5 add profiles, enumeration and authorization. Commits 075eb65, f953770 and a951b89 implement capture, transport and playback. Commits 06191b7 and 195b4ef add timing and UI. The final verification change improves quiet signal readings.

- crates/audio adds wasapi 0.28 for event-driven loopback of a selected render endpoint or an application tree on Windows build 20348 and later. Windows 10 22H2 supports endpoint capture only. COM 1 starts disabled. A closed application cannot silently redirect capture to the system.
- crates/media/src/audio.rs uses opus 0.4 with bundled libopus (CMake required). A 60 ms PCM queue feeds 20 ms packets at 48 kHz. Targets are 48 kbps mono or 96/128 kbps stereo. A dedicated one-way WebRTC connection uses DTLS-SRTP. WGC and WASAPI share a performance-counter timeline with RTCP mapping and matching browser jitter targets where supported. Separate transports make synchronization best effort.
- crates/connection/src/audio.rs and crates/audio/src/protocol.rs separate local lan_command audio actions List, Start, Stop and Viewer from peer signaling. The lan-state events include audioSources, audio and audioError. Local source labels stay on COM 1. Session, role and generation checks guard against stale or unauthorized signaling.
- src/services/audio.ts and src/components/AudioControls.tsx provide explicit COM 2 playback in WebView2, listening controls, volume, mute, output selection where supported, activity and quality. No microphone, recording or reverse audio was added.

## Validation

Frontend type checking, lint, 56 tests across 14 files and the production build passed. Rust formatting, workspace check, Clippy with warnings denied and 45 Rust tests passed. Coverage includes Opus round trips, signaling rejection and negotiation.

On Windows build 26200 two isolated profiles paired on one PC. COM 1 granted a synthetic application and COM 2 explicitly started playback. The receiver reported playback and received 392 packets with nonzero energy. The meter showed 0.27% during a quiet tone and zero during silence. A separate process playing a tone while the selected source was silent produced no increase in received energy. Volume, mute, switching from stereo 128 to mono 48, suspending and resuming listening, revoking permission and pairing again were exercised. Closing the source disabled audio while reverse video and the control session remained active.

No physical two-device test was run. Speaker audibility, system loopback, all three streams together, sustained A/V skew, device switching and recovery under loss remain unverified. Complete [Phase 7 prerequisites](PHASE_7_READINESS.md) before proceeding.
