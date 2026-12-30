# DualConnect architecture

A single Tauri 2 desktop application runs on each Windows PC. The selected role determines the available screens. Rust checks roles, window identity and session permissions before privileged operations. See the [project blueprint](PROJECT_BLUEPRINT.md) for product goals.

## Startup and roles

The main WebView loads [native preferences](PREFERENCES_SCHEMA.md) before mounting a role. First launch opens onboarding. COM 1 joins the connection and approves screen and audio sharing. COM 2 hosts the authenticated signaling endpoint, shares a selected window back and manages local recordings and diagnostics. The detached viewer is a separate window with limited controls. See [Windows behavior](WINDOWS_COMPATIBILITY.md) and the [design system](DESIGN_SYSTEM.md).

## Phase 12 connection path

A single native job owns discovery, listening or dialing and one peer session. The COM 2 listener authenticates a TCP peer before upgrading the TLS stream to WebSocket. The bounded control protocol carries session negotiation and management events. Browser peers negotiate an independent readiness data channel. Existing WebView2 and str0m media transports remain separate per source. The sender can use the approved STUN server for a mapped UDP address on routed sessions. See [connection setup](CONNECTION_GUIDE.md) for the approved relay policy and limitations.

## Phase 13 media ownership

Each native sender owns its capture and encoding resources. The WebView2 receiver service owns tracks. Display surfaces and the COM 2 recording coordinator borrow those tracks. Disconnect or revocation takes priority over consumer references. The existing per-track WebRTC transports have independent failure handling. See [media lifecycle](PHASE_13_MEDIA_REPORT.md) for the pending single-connection design.

## Ownership

| Code                                              | Responsibility                                                                                              |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| src/features and src/components                   | Role-specific routes, source selection, confirmations and viewer controls                                   |
| src/services and src/stores                       | Zustand state, typed Tauri requests, native events, browser media playback and recording coordination       |
| src-tauri                                         | Window lifecycle, IPC authorization, notifications and local diagnostic storage                             |
| crates/core, diagnostics, storage, windows-native | Shared types, host information, validated preferences and platform integration                              |
| crates/security and connection                    | Device identity, trust, discovery, authenticated [control messages](CONTROL_PROTOCOL.md) and session grants |
| crates/screen, media and audio                    | [Capture, encoding and WebRTC](MEDIA_PIPELINE.md) with separate source lifetimes                            |
| crates/recording                                  | [Local MP4 lifecycle and recovery](RECORDING_ARCHITECTURE.md) and [SQLite catalog](DATABASE_SCHEMA.md)      |

## Data flow

1. A native authenticated connection event establishes the session. Each new session starts without sharing grants. Trust does not authorize capture.
2. The source owner chooses and confirms content. The authenticated control connection carries signaling. WebRTC transports media. A viewer can close while an authorized recording continues.
3. COM 2 coordinates local recording. Native commands validate the source and recording token before accepting binary chunks. Recording consent remains separate from playback.
4. [Device management](DEVICE_MANAGEMENT_ARCHITECTURE.md) has independent grants for samples, diagnostic batches and configuration. Disconnect clears grants and pending work. See [security boundaries](SECURITY_DESIGN.md).

## Preference state and lifecycle

The existing Zustand store owns the current validated preferences and transient diagnostics. Flat fields project into the native schema at the persistence boundary. Components subscribe to individual fields. No second theme provider or persistent frontend database was added.

1. Initialization moves from idle to loading and ends in ready or error. Calls made while loading or ready do not issue another native read. React StrictMode remounts are covered by tests.
2. The role card choice and device name draft are component-local. Continue, Save and Confirm send a proposed snapshot together with the last saved snapshot. Cancel discards local edits.
3. The saving flag suppresses overlapping submissions. Identical changes are skipped. A failed write leaves the saved view intact and exposes a sanitized retryable notice. The native file is authoritative.
4. Role changes advance a generation counter. Slow diagnostic and ping responses from older generations are ignored. Existing messages, inventory snapshots and in-flight flags are cleared. Theme, device name and console rail preference remain available.
5. Error boundaries suppress exception details in production. A production view reload retries lazy imports. Storage errors never render arbitrary OS text.

Performance marks preferences-start and preferences-ready cover the initial IPC load, legacy lookup and validation. Detailed collection is limited to visible Performance views. Diagnostic synchronization has its own consent and timer.

## Phase 14 chat

The console sends text and code over the existing ordered presence channel. The primary displays a read-only session view. See [chat architecture](CHAT_ARCHITECTURE.md).
