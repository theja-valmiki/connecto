# DualConnect 0.4.1 · Phase 5

**PARTIALLY READY — ACTION REQUIRED**

The Phase 5 branch starts at verified develop commit `1c7564e`. Commits `646f11a` through `2d0dcb9` implement the two directions, application selection, fullscreen playback, preview and lifecycle fixes. Phase 6 has not started.

## Implementation

- The screen crate retains the COM 1 system picker. COM 2 enumerates application windows locally and binds the user's selection to a Windows Graphics Capture item. It cannot fall back to a display. The confirmation shows the application and peer. Stop and change revoke the selection.
- The connection and media crates reuse D3D11, Media Foundation, H.264, str0m and TLS signaling. Each direction uses a separate WebRTC connection because native sender and WebView2 receiver run in different runtimes. No new dependency was added. Additional windows crate features enable WinRT initialization and window state checks.
- The Media page controls incoming and outgoing quality independently. COM 2 previews already encoded keyframes via the main-window-only window_preview command. COM 1 uses the existing viewer and shortcuts. Audio, recording and remote control remain outside this work.
- Native validation binds the direction to the authenticated role. Session, generation and offer ticket checks reject stale updates. The preview carries encoded data only. See [control protocol](CONTROL_PROTOCOL.md) and [bidirectional media](BIDIRECTIONAL_MEDIA_ARCHITECTURE.md).

## Local verification

Windows desktop validation used two isolated application profiles on one computer with an authenticated loopback session and a synthetic timestamp window. Neither role started sharing on connection.

| Check                | Observed result                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend             | TypeScript, lint, Prettier and production build passed. 52 tests passed.                                                                                                                    |
| Rust                 | Formatting, workspace check and strict Clippy passed. 41 tests passed.                                                                                                                      |
| Application playback | COM 1 decoded 932 × 528 video with a 30 FPS, 3 Mbps target. The changing timestamp produced roughly 8–10 measured FPS. The sender reported software encoding.                               |
| Viewer               | Fullscreen state, actual size, fit, pause and resume verified. The COM 2 preview canvas updated from a decoded keyframe.                                                                    |
| Recovery             | Initial viewer close could revoke consent when DTLS closed first. After the fix both endpoints reported suspension and reopening restored playback.                                         |
| Window and quality   | Resize changed playback to 682 × 440. Minimize paused both sides. Restore resumed playback. Changing to a 15 FPS, 1.5 Mbps target preserved playback.                                       |
| Revocation           | Local stop ended video while connected. A fresh selection and confirmation restarted it. Closing the test source ended video and reported SourceClosed. Disconnect then cleared both roles. |

## Remaining validation

This was a real one-direction stream on localhost. No two-computer LAN run or simultaneous live two-way capture was performed. Direction isolation was tested with deterministic state and protocol tests. Hardware encoding, protected content and physical network interruption require additional Windows testing. See [Phase 6 readiness](PHASE_6_READINESS.md).
