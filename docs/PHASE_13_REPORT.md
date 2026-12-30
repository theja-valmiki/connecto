# DualConnect Phase 13 · Screen, system audio and live playback

**PARTIALLY READY — ACTION REQUIRED**

Windows x64 `1.0.0-rc.1` · `feature/phase-13-media-streaming`. [Phase 12 PR 17](https://github.com/theja-valmiki/connecto/pull/17) was merged into develop at `8897f53` before branching. The application revision is `abdfe62675f2c3eb3544e5a8498132a60630a6bd`. The report is maintained separately from application commits. No version, dependency, installer identifier or trust-policy change.

## Live resolution revision

The revised 480p maximum supersedes the initial streaming targets. The signed files listed below predate this cap. Use matching revised builds on both computers.

## Implementation

- `68a5595` modified `crates/media/src/stream.rs`, `worker.rs` and `crates/connection/src/management.rs`. New adaptive caps retain manual limits, prevent upscaling and consume each bandwidth sample once. The worker skips redundant encoder resets. Diagnostic events have a fixed vocabulary.
- `abdfe62` added `src/services/rtpMetrics.ts` and `mediaLifecycle.ts`. Updated Dashboard, the viewer quality controls, VideoSurface, AudioControls, audio/video services, LAN diagnostics, events and recording coordination. The tests cover reset-safe telemetry, limited ICE recovery, shared track ownership, jitter target and listener cleanup.
- The current Windows capture, D3D11, Media Foundation H.264, WASAPI, Opus, str0m, WebView2 and authenticated signaling modules are reused. Home renders the actual incoming stream and reports selected ICE paths, requested settings, encoder targets and measured receiver data separately. The new recording input selector borrows existing authorized tracks. No new recorder or 480p output was introduced.

See the [media report](PHASE_13_MEDIA_REPORT.md) for source permissions, quality thresholds, timing, fallback and the hands-on test matrix. [Architecture](ARCHITECTURE.md), [media pipeline](MEDIA_PIPELINE.md), [security design](SECURITY_DESIGN.md), [limitations](KNOWN_LIMITATIONS.md) and [phase checklist](PHASE_WISE_FINAL_TESTING.md) were updated.

## Validation and remaining issues

Local TypeScript, lint, 80 tests in 19 test files, frontend build and Rust formatting passed. [Windows CI](https://github.com/theja-valmiki/connecto/actions/runs/52635169827) passed workspace compilation, Clippy, 80 frontend tests, 57 Rust tests and the debug desktop build. These include feedback hysteresis, adaptive caps, authenticated pairing and pin reuse. The first installer workflow attempt reported `Storage` in the pairing integration test. The same test passed in branch CI. The error did not identify the underlying storage or setup operation. No check was disabled.

No physical screen, speaker, network route, sustained frame rate, A/V offset or GPU path was measured. The test suite does not establish real LAN, Internet or TURN playback. The existing audio, video and data transports remain separate. Consolidation into a single WebRTC peer connection and persistent sanitized session correlation remain open. Media grant renewal after signaling loss remains mandatory. [Phase 14 entry review](PHASE_14_READINESS.md) records these gaps. Phase 14 has not started.

## Phase 13.13 · Signed Windows x64 build

[Artifact workflow 52635175427](https://github.com/theja-valmiki/connecto/actions/runs/52635175427) passed on attempt 2 at the same application commit. The archive digest matched GitHub SHA-256 `79a1f66ae87cb97dd92cbf99ae6544f8901d0a4173b71e970b47402b94bc465a`. The split build used the existing Phase 11 signing scripts. The MSI template matched Phase 12 and only the estimated size changed in the NSIS template.

Local signed output is under `target/signed-development/1.0.0-rc.1-5f83dc6a2d274907ac8f1573ddcdcb3d/`.

| File                                 |    Bytes | SHA-256                                                            |
| ------------------------------------ | -------: | ------------------------------------------------------------------ |
| DualConnect-Development.cer          |     1048 | `052befb555cd5df8c884be938f5e6294789939116f0cddf1aaec7410de0b78a8` |
| dualconnect.exe                      | 14280976 | `11a0f3084e3cb08c5e3513cd1b7a46b8a4c2ad4ebcb70a58dc431a1a70b70269` |
| DualConnect_1.0.0-rc.1_x64-setup.exe |  5177640 | `ca06b5a461156be7ef4ea8bf2365699ec5efc29f87c2dd9a7570778f59add1cb` |
| DualConnect_1.0.0-rc.1_x64_en-US.msi |  7090176 | `71b8f9491a6965b2e25028ccdbe6952850d109270a9644edb5dab71d1439f1f7` |
| SHA256SUMS.txt                       |      386 | `0e46f1a085bf018101614b59a4cee60aac5eacad3c9d9b2934124f4a0e31e3b4` |

Both application variants and both final installers matched the expected SHA-256 Authenticode signer `CN=DualConnect Development`, thumbprint `5B55040FBA26061BD1B941844FBBF3E980742D3C`. No timestamp. Windows reported UntrustedRoot. No trust changes, install, launch or production publication. Windows policy remediation is deferred to Phase 19.

All four manifest entries matched independently. The extracted MSI application matched the standalone binary. The decoded NSIS payload contained the exact signed NSS variant from `target/signing-work/5f83dc6a2d274907ac8f1573ddcdcb3d/inputs/nsis-app/dualconnect.exe` (14280976 bytes, SHA-256 `d6099ff52c8bc3b63758031288947b399536a21244df8c5aebaae0a58cd89565`). The development outputs remain local.
