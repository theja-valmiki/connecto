# DualConnect — Phase 4: COM 1 → COM 2 Screen Capture & Streaming

## 1. Objective

- Act as a Senior Rust Developer, Windows Native Application Engineer, WebRTC Engineer and React TypeScript Developer.
- Continue development of the existing DualConnect application.
- Implement actual authorized screen capture on COM 1.
- Implement real-time video transmission from COM 1 to COM 2 over the local network.
- Display the incoming COM 1 screen in the COM 2 viewer.
- Replace relevant Phase 2 mock media services with actual native implementations.
- Preserve Phase 3 authenticated connection architecture.
- Follow the feature-first development approach.
- Do not implement Phase 5 or subsequent phases.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branch strategy:

```text
main
develop
feature/phase-4-screen-streaming
```

Requirements:

- Inspect existing repository status.
- Verify Phase 3 implementation.
- Continue from the verified Phase 3 integration commit.
- Preserve existing Git history and MIT license.
- Preserve unrelated user changes.
- Commit completed features separately.
- Do not force-push.
- Do not publish installers or releases without approval.

## 3. Existing implementation review

Review available documentation and source code:

- `PROJECT_BLUEPRINT.md`
- `ARCHITECTURE.md`
- `PHASE_3_REPORT.md`
- `PHASE_4_READINESS.md`
- `CONNECTION_ARCHITECTURE.md`
- `CONTROL_PROTOCOL.md`
- `SECURITY_DESIGN.md`
- `SERVICE_CONTRACTS.md`
- `KNOWN_LIMITATIONS.md`

Verify:

- COM 1 and COM 2 role initialization.
- Native LAN connection.
- Authenticated encrypted communication.
- Device discovery.
- Secure pairing.
- Trusted-device management.
- Session lifecycle.
- Local authorization.
- Heartbeat and reconnection.
- Existing viewer interface.
- Existing media service contracts.

Do not assume previous phases are complete without inspecting the implementation.

Resolve essential prerequisites before implementing actual streaming.

## 4. Technology stack

Preserve the existing stack.

| Layer                 | Technology                               |
| --------------------- | ---------------------------------------- |
| Desktop application   | Tauri 2                                  |
| Frontend              | React + TypeScript                       |
| UI                    | Material UI                              |
| State management      | Zustand                                  |
| Native backend        | Rust                                     |
| Async runtime         | Tokio                                    |
| Windows APIs          | windows-rs                               |
| Screen capture        | Windows Graphics Capture                 |
| Graphics processing   | Direct3D 11                              |
| Video encoding        | Windows Media Foundation                 |
| Preferred codec       | H.264                                    |
| Media transport       | WebRTC                                   |
| Encryption            | DTLS-SRTP                                |
| Control communication | Existing authenticated Phase 3 transport |

Evaluate maintained and compatible Rust libraries before adding dependencies.

Reuse existing workspace crates.

Do not introduce Electron, external streaming servers, cloud services or unnecessary Node.js processes.

## 5. Phase 4 development roadmap

| Step | Feature                             |
| ---- | ----------------------------------- |
| 4.1  | Native media foundation             |
| 4.2  | Display and window source selection |
| 4.3  | Windows Graphics Capture            |
| 4.4  | GPU frame processing                |
| 4.5  | Video encoding                      |
| 4.6  | WebRTC media transport              |
| 4.7  | COM 2 video playback                |
| 4.8  | Stream quality management           |
| 4.9  | Stream lifecycle and recovery       |
| 4.10 | Existing UI integration             |
| 4.11 | Security and resource cleanup       |
| 4.12 | Functional validation and closure   |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Screen streaming architecture

```text
COM 1 — Primary Client
          |
          v
Explicit Local Authorization
          |
          v
Windows Graphics Capture
          |
          v
Direct3D 11 GPU Texture
          |
          v
Frame Processing
          |
          v
H.264 Video Encoder
          |
          v
WebRTC Encrypted Media Transport
          |
      Local Network
          |
          v
COM 2 — Management Console
          |
          v
WebRTC Receiver
          |
          v
Video Decoder
          |
          v
COM 2 Viewer
```

Separate control communication from media transmission.

```text
COM 1                            COM 2
  |                                |
  |<=== Authenticated Control ====>|
  |                                |
  |===== Encrypted Video =========>|
  |                                |
  |<=== Quality / Stream Status ===|
```

Requirements:

- Same-LAN communication.
- No cloud infrastructure.
- No external relay server.
- One active authorized screen stream.
- View-only streaming.
- No remote keyboard or mouse control.
- No recording during Phase 4.

## 7. Phase 4.1 — Native media foundation

Implement the native screen-streaming infrastructure.

Requirements:

- Initialize media modules only when an authorized stream starts.
- Maintain independent connection and media states.
- Use asynchronous processing.
- Use bounded frame queues.
- Support cancellation.
- Support stream lifecycle management.
- Implement structured media errors.
- Avoid blocking the UI thread.
- Avoid transferring raw video frames through Tauri IPC.
- Preserve existing Rust workspace boundaries.

Suggested media states:

```typescript
type ScreenStreamStatus =
  | "unavailable"
  | "not-authorized"
  | "authorized"
  | "initializing"
  | "starting"
  | "streaming"
  | "paused"
  | "interrupted"
  | "stopping"
  | "stopped"
  | "failed";
```

Rust must remain the authoritative source for actual capture and transmission state.

## 8. Phase 4.2 — Screen source selection

Implement actual Windows capture source selection on COM 1.

Supported sources:

- Entire display.
- Selected application window.

Prefer the Windows Graphics Capture system picker.

Requirements:

- Display the selected source.
- Require explicit local selection.
- Support multiple monitors.
- Handle different monitor resolutions.
- Handle different DPI configurations.
- Handle canceled source selection.
- Handle unavailable windows.
- Handle closed windows.
- Handle disconnected monitors.
- Require fresh authorization when changing sources.
- Do not capture content before authorization.
- Do not expose protected content.
- Respect Windows capture restrictions.

COM 2 may request a source change, but COM 1 must approve and select the source locally.

## 9. Local screen-sharing authorization

Before starting capture, display:

- Connected COM 2 device name.
- Selected capture source.
- Explanation of the screen-sharing activity.
- Start Sharing button.
- Cancel button.

Requirements:

- Verify the authenticated session.
- Require explicit authorization.
- Scope authorization to the selected source and session.
- Display a visible sharing indicator.
- Keep Stop Sharing accessible.
- Allow immediate authorization revocation.
- Do not persist screen-sharing consent across application restarts.
- Do not treat trusted-device status as capture authorization.
- Respect operating-system capture indicators.
- Do not implement hidden capture or screen-sharing exclusion.

## 10. Phase 4.3 — Windows Graphics Capture

Implement actual capture using Windows Graphics Capture.

Requirements:

- Create the capture item from the authorized source.
- Initialize the Direct3D device.
- Create the frame pool.
- Create the capture session.
- Receive frames asynchronously.
- Preserve frame timestamps.
- Handle source resolution changes.
- Handle capture-item closure.
- Handle capture initialization failures.
- Handle graphics-device loss.
- Release capture resources when sharing stops.

Supported environments:

- Windows 10 22H2 x64.
- Supported Windows 11 x64 releases.

Verify API availability at runtime.

Document unsupported Windows configurations.

Do not bypass protected-content restrictions or operating-system security controls.

## 11. Phase 4.4 — GPU frame processing

Implement efficient frame processing using Direct3D 11.

Preferred pipeline:

```text
Captured GPU Texture
         |
         v
GPU Scaling
         |
         v
Color Format Conversion
         |
         v
Encoder-Compatible Texture
```

Requirements:

- Prefer GPU-resident frame processing.
- Minimize GPU-to-CPU copies.
- Avoid unnecessary frame allocations.
- Preserve aspect ratio.
- Support resolution scaling.
- Support BGRA-to-NV12 conversion where required.
- Handle dynamic source dimensions.
- Maintain correct frame timestamps.
- Reuse compatible textures and buffers.
- Use bounded queues.
- Drop stale frames when processing cannot keep up.
- Avoid accumulating outdated frames.

Do not claim zero-copy processing unless the implemented pipeline actually achieves it.

## 12. Phase 4.5 — Video encoding

Implement video encoding using Windows Media Foundation or another suitable maintained native encoder.

Preferred codec:

```text
H.264 / AVC
```

Requirements:

- Prefer hardware-accelerated encoding.
- Detect supported encoder capabilities.
- Support Intel, AMD and NVIDIA hardware where available.
- Use automatic supported software fallback when hardware encoding is unavailable.
- Support configurable bitrate.
- Support configurable frame rate.
- Support configurable resolution.
- Support keyframe generation.
- Support keyframe requests from the receiver.
- Maintain valid presentation timestamps.
- Produce WebRTC-compatible encoded output.
- Handle encoder initialization failures.
- Handle encoder reconfiguration.
- Release encoder resources when sharing stops.

Do not bundle incompatible or unreviewed codec binaries.

Review dependency licenses before adding encoder libraries.

## 13. Default streaming configuration

Use the approved default profile:

| Setting          | Default                 |
| ---------------- | ----------------------- |
| Resolution       | 1920 × 1080             |
| Frame rate       | 30 FPS                  |
| Codec            | H.264                   |
| Encoding         | Hardware preferred      |
| Quality profile  | Balanced                |
| Adaptive quality | Enabled                 |
| Audio            | Disabled during Phase 4 |
| Recording        | Disabled during Phase 4 |

Suggested starting bitrate profiles:

| Profile      | Resolution | FPS | Initial bitrate |
| ------------ | ---------- | --: | --------------: |
| Performance  | 720p       |  30 |        1.5 Mbps |
| Balanced     | 1080p      |  30 |          3 Mbps |
| High quality | 1080p      |  60 |          6 Mbps |

Treat bitrate values as initial engineering defaults.

Adjust them according to encoder capabilities, negotiated codec parameters and actual connection conditions.

## 14. Phase 4.6 — WebRTC media transport

Implement WebRTC video transmission.

Requirements:

- Reuse the authenticated Phase 3 control channel for signaling.
- Exchange SDP offers and answers.
- Exchange ICE candidates.
- Establish an encrypted WebRTC media session.
- Use DTLS-SRTP.
- Bind media negotiation to the authenticated peer and session.
- Verify negotiated DTLS fingerprints through authenticated signaling.
- Support H.264 negotiation.
- Support RTP video transmission.
- Support RTCP feedback.
- Support keyframe requests.
- Support congestion feedback.
- Handle negotiation failures.
- Handle media connection interruption.
- Support cancellation and graceful shutdown.

### LAN-only configuration

- Use local ICE candidates where appropriate.
- Do not depend on external STUN servers.
- Do not depend on external TURN servers.
- Do not use cloud signaling.
- Do not open router ports automatically.
- Do not expose the media service publicly.
- Handle local firewall restrictions safely.

If a maintained Rust WebRTC implementation cannot satisfy the required media pipeline, document the technical blocker and propose a compatible alternative.

Do not invent custom media encryption or transport protocols.

## 15. WebRTC signaling protocol

Extend the existing authenticated control protocol.

Suggested message categories:

```text
ScreenShareRequest
ScreenShareAuthorized
ScreenShareRejected
ScreenStreamOffer
ScreenStreamAnswer
IceCandidate
ScreenStreamStarted
ScreenStreamStopped
ScreenStreamInterrupted
ScreenStreamError
QualityChangeRequest
QualityChangeResponse
KeyframeRequest
ScreenAuthorizationRevoked
```

Requirements:

- Strongly typed message variants.
- Session validation.
- Peer identity validation.
- Role validation.
- Request correlation.
- Payload validation.
- Message size limits.
- Duplicate-message protection.
- Reject unauthorized signaling.
- Reject signaling for expired sessions.
- Preserve protocol compatibility handling.

Do not transmit raw video frames through the control channel.

## 16. Phase 4.7 — COM 2 video playback

Implement actual incoming screen playback on COM 2.

Preferred approach:

- Use the existing WebView2 WebRTC playback capabilities where compatible.
- Use a native receiver and rendering approach if required by the selected architecture.
- Evaluate the simplest maintainable approach before adding dependencies.

Requirements:

- Receive the authenticated WebRTC stream.
- Negotiate a supported video codec.
- Decode and display incoming video.
- Preserve aspect ratio.
- Handle dynamic resolution changes.
- Handle first-frame loading.
- Handle interrupted streams.
- Handle decoder failures.
- Handle stream termination.
- Release playback resources when the viewer closes.

Do not send individual decoded frames through JSON IPC.

Do not implement an unnecessary secondary video pipeline.

## 17. COM 2 viewer integration

Replace the existing simulated screen preview with actual incoming video.

Support existing viewer modes:

- Embedded viewer.
- Detached viewer.
- Fullscreen viewer.

Viewer controls:

- Fit to window.
- Actual size.
- Zoom in.
- Zoom out.
- Reset zoom.
- Fullscreen.
- Exit fullscreen.
- Pause local playback.
- Resume local playback.
- Detach viewer.
- Close viewer.

Requirements:

- Preserve existing keyboard shortcuts.
- Preserve existing toolbar behavior.
- Prevent duplicate detached viewer windows.
- Avoid creating duplicate network receivers unnecessarily.
- Keep playback state separate from connection state.
- Keep screen-sharing authorization separate from viewer state.
- Display the actual stream status.
- Do not display mock content as a live screen.

## 18. COM 1 interface integration

Preserve the lightweight COM 1 interface.

```text
┌──────────────────────────────────────────────────────┐
│ DualConnect      COM 1      Connected     ─   □   × │
├──────────────────────────────────────────────────────┤
│                                                      │
│                Connected to COM 2                    │
│                   COMPANION-PC                       │
│                                                      │
│   Screen Source: Display 1                           │
│   Screen Sharing: Active                             │
│   Audio Sharing: Unavailable                         │
│   Recording: Not Available                           │
│                                                      │
│                  [ Stop Sharing ]                    │
│                  [ Change Source ]                   │
│                   [ Disconnect ]                     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

Requirements:

- Display actual selected capture source.
- Display actual sharing status.
- Display visible sharing indicator.
- Display sharing errors.
- Provide Start Sharing.
- Provide Stop Sharing.
- Provide Change Source.
- Provide Disconnect.
- Keep advanced quality controls on COM 2.
- Do not add a management sidebar.
- Do not initialize a recording engine.
- Do not initialize audio capture.

## 19. COM 2 dashboard integration

Replace relevant mock screen information with actual stream information.

Display:

- Incoming COM 1 screen preview.
- Connected device name.
- Actual screen-sharing status.
- Actual stream resolution.
- Actual frame rate where available.
- Actual bitrate where available.
- Stream availability.
- Viewer action.
- Quality controls.
- Stream interruption status.

Audio and recording features must remain clearly marked as unavailable or simulated until their corresponding phases.

Do not display fabricated live measurements.

## 20. Phase 4.8 — Quality management

Implement actual video quality configuration.

Supported resolution options:

- 720p.
- 1080p.
- 1440p.
- Original source resolution.

Supported frame rates:

- 15 FPS.
- 30 FPS.
- 60 FPS.

Requirements:

- Validate against actual source and encoder capabilities.
- Preserve source aspect ratio.
- Display requested quality.
- Display effective quality.
- Handle unsupported configurations.
- Support runtime quality changes where supported.
- Request keyframes when necessary.
- Avoid unnecessary full-session restarts.
- Preserve local screen-sharing authorization boundaries.

COM 2 may request quality changes.

COM 1 validates and applies supported quality changes without broadening the authorized capture source.

## 21. Adaptive quality

Implement automatic quality adjustment using available WebRTC feedback.

Consider:

- Available bandwidth.
- Packet loss.
- Round-trip time.
- Encoder throughput.
- Dropped frames.
- Receiver feedback.

Requirements:

- Reduce bitrate during network degradation.
- Reduce frame rate or resolution when necessary.
- Restore quality gradually when conditions improve.
- Avoid rapid quality oscillation.
- Support manual quality override.
- Respect encoder capability limits.
- Display adaptive quality status.
- Avoid unnecessary application-level polling.

Use existing WebRTC congestion-control mechanisms where available instead of duplicating them.

## 22. Stream lifecycle

Implement the complete screen-stream lifecycle.

```text
Authenticated Connection
           |
           v
Local Source Selection
           |
           v
Explicit Authorization
           |
           v
Initialize Capture
           |
           v
Initialize Encoder
           |
           v
Negotiate WebRTC
           |
           v
Transmit Video
           |
           v
COM 2 Displays Video
           |
           v
Stop / Interrupt / Revoke
           |
           v
Release Media Resources
```

Requirements:

- Prevent duplicate stream initialization.
- Prevent multiple capture sessions for the same stream.
- Support cancellation during initialization.
- Support immediate local stop.
- Support graceful media shutdown.
- Keep the authenticated control connection available when only screen sharing stops.
- Do not automatically start capture after pairing.
- Do not automatically start capture after application restart.

## 23. Viewer pause and close behavior

Implement independent viewer and capture lifecycle handling.

When COM 2 pauses local playback:

- Pause rendering or playback presentation.
- Preserve the authenticated connection.
- Display paused status.
- Avoid unnecessary decoding where supported.

When COM 2 closes the viewer:

- Release viewer-specific resources.
- Preserve the authenticated control session.
- Suspend unnecessary video delivery when no authorized consumer remains.
- Display the actual stream state on COM 1.

When the viewer reopens:

- Verify the current session.
- Verify valid source authorization.
- Resume or renegotiate the media stream.
- Request a keyframe where required.

Do not treat viewer closure as permanent session disconnection.

Prepare the lifecycle for future authorized recording consumers, but do not implement recording during Phase 4.

## 24. Phase 4.9 — Network interruption and recovery

Integrate media recovery with the existing Phase 3 reconnection architecture.

Requirements:

- Detect media transport interruption.
- Display interrupted status.
- Suspend capture and transmission when session validity cannot be established.
- Preserve the existing 60-second reconnection timeout.
- Verify the authenticated peer after reconnecting.
- Revalidate capture authorization.
- Renegotiate WebRTC when necessary.
- Resume only when authorization remains valid.
- Request fresh local authorization when required.
- Handle changed IP addresses.
- Handle network adapter changes.
- Handle sleep and wake.
- Release media resources after reconnect timeout.
- Do not reconnect after intentional disconnection.
- Do not resume after authorization revocation.

## 25. Capture source recovery

Handle:

- Shared window closed.
- Shared display disconnected.
- Display resolution changed.
- Graphics device lost.
- Capture permission revoked.
- Encoder unavailable.
- Capture frame timeout.

Expected behavior:

- Stop the affected capture pipeline safely.
- Preserve the authenticated connection where possible.
- Display an actionable error.
- Offer source reselection or retry.
- Require fresh authorization for a different source.
- Never silently switch to another display or application window.

## 26. Phase 4.10 — Native IPC integration

Extend existing typed Tauri IPC contracts.

Suggested commands:

```text
get_screen_capture_capabilities
select_screen_source
get_selected_screen_source
start_screen_sharing
stop_screen_sharing
get_screen_stream_status
request_stream_quality
get_stream_statistics
pause_viewer
resume_viewer
```

Suggested native events:

```text
screen-source-selected
screen-authorization-changed
screen-stream-starting
screen-stream-started
screen-stream-stopped
screen-stream-interrupted
screen-stream-error
screen-quality-changed
screen-source-closed
screen-statistics-updated
```

Requirements:

- Validate all IPC inputs.
- Keep Rust authoritative for capture and encoder state.
- Return structured errors.
- Preserve least-privilege Tauri capabilities.
- Clean up frontend event subscriptions.
- Use event-driven updates.
- Do not transfer raw video frames through IPC.
- Do not expose unrestricted native capture commands.

Adapt command and event names to existing service contracts.

## 27. Mock service replacement

Replace only relevant mock services.

```text
ConnectionService       → Existing Native Implementation
DiscoveryService        → Existing Native Implementation
PairingService          → Existing Native Implementation

ScreenCaptureService    → Actual Native Implementation
ScreenStreamService     → Actual Media Implementation
IncomingViewerService   → Actual Video Playback
QualityService          → Actual Screen Quality Management

OutgoingCOM2Service     → Mock / Unavailable
AudioService            → Mock / Unavailable
RecordingService        → Mock / Unavailable
RemoteMetricsService    → Mock / Unavailable
RemoteLogService        → Mock / Unavailable
```

Keep deterministic mocks available for automated tests.

Do not silently substitute mock success when actual capture or transmission fails.

## 28. Phase 4.11 — Resource management

Implement reliable resource cleanup.

Release:

- Windows capture session.
- Capture frame pool.
- Direct3D textures.
- Graphics device references.
- Encoder resources.
- Frame queues.
- WebRTC peer connections.
- Media tracks.
- Viewer resources.
- Event subscriptions.
- Cancellation tokens.
- Background tasks.

Requirements:

- Release resources after Stop Sharing.
- Release resources after Disconnect.
- Release resources after authorization revocation.
- Release resources after application exit.
- Release resources after role changes.
- Release resources after unrecoverable errors.
- Avoid orphaned native tasks.
- Avoid unbounded frame buffering.
- Avoid unnecessary background capture.

## 29. Security and privacy requirements

Mandatory:

- Authenticated peer connection.
- Encrypted media transport.
- Explicit local capture authorization.
- Source-specific authorization.
- Session-scoped consent.
- Visible sharing indicators.
- Accessible local stop controls.
- Respect protected-content restrictions.
- Respect Windows capture restrictions.
- No unauthorized capture.
- No hidden capture.
- No application concealment.
- No screen-sharing exclusion.
- No remote keyboard or mouse control.
- No cloud transmission.
- No automatic recording.
- No microphone capture.
- No persistence of captured frames.
- No captured content in diagnostic logs.

COM 2 must never override COM 1 local permissions.

## 30. Error handling

Implement actionable errors.

| Error                         | Expected behavior                                      |
| ----------------------------- | ------------------------------------------------------ |
| Capture API unavailable       | Display compatibility error                            |
| Source selection canceled     | Return to disconnected media state                     |
| Authorization denied          | Do not initialize capture                              |
| Source closed                 | Stop affected stream                                   |
| Graphics device lost          | Attempt safe recovery                                  |
| Hardware encoder unavailable  | Use supported fallback                                 |
| Encoder initialization failed | Display error and release resources                    |
| WebRTC negotiation failed     | Retry or stop safely                                   |
| Unsupported codec             | Display compatibility error                            |
| Network interrupted           | Suspend stream and attempt authorized recovery         |
| Decoder failed                | Display viewer error                                   |
| Quality unsupported           | Reject request or use approved supported configuration |
| Session disconnected          | Stop capture and release media resources               |
| Authorization revoked         | Immediately stop affected capture                      |

Never expose sensitive credentials or captured content in error messages.

## 31. Suggested project organization

Adapt the existing Cargo workspace.

```text
crates/
├── screen/
│   └── src/
│       ├── capture/
│       ├── source/
│       ├── frame/
│       └── lifecycle/
├── media/
│   └── src/
│       ├── encoding/
│       ├── processing/
│       ├── transport/
│       ├── webrtc/
│       ├── quality/
│       └── statistics/
├── connection/
│   └── src/
│       └── signaling/
├── windows-native/
│   └── src/
│       ├── graphics/
│       └── media_foundation/
├── security/
├── diagnostics/
└── core/
```

Frontend:

```text
src/
├── features/
│   ├── primary-client/
│   ├── management-console/
│   ├── viewer/
│   └── media/
├── services/
│   ├── contracts/
│   ├── ipc/
│   └── mocks/
├── stores/
└── types/
```

Reuse existing files and naming conventions.

Do not unnecessarily restructure the project.

## 32. Lightweight implementation requirements

- Initialize capture only when required.
- Prefer hardware acceleration.
- Prefer GPU-resident frame processing.
- Avoid unnecessary frame copies.
- Use bounded queues.
- Drop stale frames.
- Avoid duplicate media pipelines.
- Avoid duplicate encoders.
- Avoid unnecessary WebView windows.
- Avoid unnecessary React re-renders.
- Keep media processing outside the React UI thread.
- Avoid unnecessary statistics polling.
- Collect detailed statistics only when requested.
- Release resources immediately when no longer required.

Existing project targets:

| Metric                 | Target                                                          |
| ---------------------- | --------------------------------------------------------------- |
| Default video quality  | 1080p / 30 FPS                                                  |
| LAN latency            | ≤150 ms                                                         |
| Active application CPU | ≤20% with hardware acceleration, subject to hardware capability |
| Startup                | ≤2 seconds                                                      |
| Idle CPU               | ≤1%                                                             |

Treat these as engineering targets, not verified results.

Do not perform extended performance benchmarking during Phase 4.

## 33. Feature-first validation

During development:

- Implement required features.
- Run TypeScript validation.
- Run ESLint.
- Run relevant frontend tests.
- Run Rust compilation.
- Run relevant Rust tests.
- Perform basic desktop functionality checks.
- Fix implementation errors.
- Commit completed features.

Do not perform:

- Idle resource sampling.
- Extended soak testing.
- Repeated startup benchmarking.
- Detailed CPU, RAM or GPU benchmarking.
- Repeated memory stress testing.
- Repeated installer generation.
- Extensive intermediate documentation.
- Unnecessary screenshot generation.

Defer comprehensive performance optimization to Phase 9 and final release validation to Phase 10.

## 34. Automated tests

Add relevant tests covering:

- Capture authorization validation.
- Source selection cancellation.
- Stream state transitions.
- Duplicate stream prevention.
- Invalid session rejection.
- Unauthorized signaling rejection.
- Invalid quality configuration.
- Encoder capability selection.
- Hardware fallback behavior.
- Frame queue limits.
- Stream cancellation.
- Source closure handling.
- Authorization revocation.
- Viewer lifecycle.
- Media interruption.
- Reconnection behavior.
- Resource cleanup.

Preserve existing frontend and Rust tests.

Use deterministic mocks for tests that do not require actual Windows capture hardware.

## 35. Phase 4.12 — Actual functional validation

Use two authorized Windows computers connected to the same LAN where available.

### Primary workflow

1. Launch COM 1.
2. Launch COM 2.
3. Establish the authenticated connection.
4. Select a screen source on COM 1.
5. Approve local screen sharing.
6. Initialize the capture pipeline.
7. Establish the WebRTC media connection.
8. Verify actual COM 1 video appears on COM 2.
9. Verify default 1080p/30 FPS configuration where supported.
10. Open fullscreen viewer.
11. Test zoom and fit controls.
12. Change supported video quality.
13. Stop sharing from COM 1.
14. Verify video transmission stops.
15. Verify the control connection remains available.
16. Start sharing again with valid authorization.
17. Disconnect the session.
18. Verify media resource cleanup.

### Additional functional scenarios

- Selected application window sharing.
- Source window closure.
- Source resolution change.
- Viewer pause and resume.
- Viewer close and reopen.
- Hardware encoder unavailable.
- Network interruption.
- Authorized reconnection.
- Capture authorization revocation.
- Application exit during streaming.

Do not claim actual two-device validation if only localhost testing was performed.

Document unavailable hardware or environments.

## 36. Final quality checks

Execute existing script equivalents:

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:run
npm.cmd run build
```

Rust:

```bash
cargo fmt --all -- --check
cargo check --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

Perform a basic native desktop run.

Do not repeatedly generate installers.

Record actual test results and unresolved failures.

## 37. Documentation

Create or update only necessary documentation:

```text
docs/
├── PHASE_4_REPORT.md
├── PHASE_5_READINESS.md
├── SCREEN_CAPTURE_ARCHITECTURE.md
├── MEDIA_PIPELINE.md
├── WEBRTC_ARCHITECTURE.md
├── CONTROL_PROTOCOL.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Implemented capture architecture.
- Source selection.
- Local authorization.
- Graphics processing.
- Encoding implementation.
- Hardware fallback.
- WebRTC transport.
- Viewer integration.
- Quality management.
- Recovery behavior.
- Native IPC contracts.
- Actual functional test results.
- Remaining limitations.

Target Phase 4 milestone version: `0.4.0`.

## 38. Acceptance criteria

- [ ] Existing Phase 3 connection architecture preserved.
- [ ] Actual Windows screen source selection implemented.
- [ ] Explicit local capture authorization implemented.
- [ ] Windows Graphics Capture implemented.
- [ ] Direct3D 11 frame processing implemented.
- [ ] H.264 encoding implemented.
- [ ] Hardware encoding capability detection implemented.
- [ ] Supported software fallback implemented.
- [ ] Authenticated WebRTC signaling implemented.
- [ ] Encrypted video transport implemented.
- [ ] Actual COM 1 screen displayed on COM 2.
- [ ] Embedded viewer integrated.
- [ ] Fullscreen viewer integrated.
- [ ] Detached viewer integrated.
- [ ] Actual quality configuration implemented.
- [ ] Adaptive quality implemented.
- [ ] Visible sharing indicator implemented.
- [ ] Stop Sharing implemented.
- [ ] Source-change authorization implemented.
- [ ] Stream interruption handling implemented.
- [ ] Authorized reconnection implemented.
- [ ] Resource cleanup validated.
- [ ] Existing tests preserved.
- [ ] Relevant new tests passed.
- [ ] Actual LAN streaming validated or explicitly marked pending.
- [ ] No audio capture initialized.
- [ ] No recording engine initialized.
- [ ] Phase 5 readiness assessed.

## 39. Out of scope

Do not implement:

- COM 2 to COM 1 outgoing application window streaming.
- WASAPI audio capture.
- Microphone capture.
- Audio streaming.
- Windows virtual desktop integration.
- Automatic recording.
- MP4 generation.
- Recording recovery.
- Actual remote performance collection.
- Actual centralized log synchronization.
- Remote keyboard or mouse control.
- Hidden capture.
- Screen-sharing exclusion.
- Application concealment.

These belong to subsequent approved project phases where applicable.

## 40. Final report

Provide a concise report containing:

- Features completed.
- Important files modified.
- Dependencies added.
- Capture implementation.
- Encoder implementation.
- Hardware acceleration availability.
- WebRTC implementation.
- Native commands and events added.
- Actual frontend and Rust test results.
- Actual two-device streaming results.
- Git commit information.
- Security findings.
- Remaining blockers.
- Implementation decisions.
- Phase 5 prerequisites.

Select exactly one final status:

```text
READY FOR PHASE 5

PARTIALLY READY — ACTION REQUIRED

BLOCKED — PREREQUISITES REQUIRED
```

Do not fabricate implementation or test results.

## 41. Final instructions

- Continue from the existing DualConnect repository.
- Verify Phase 3 prerequisites.
- Implement actual authorized COM 1 screen capture.
- Implement actual encrypted video transmission to COM 2.
- Preserve the existing UI and role architecture.
- Keep COM 1 lightweight.
- Prefer hardware acceleration.
- Replace only relevant mock services.
- Prioritize feature completion.
- Avoid unnecessary benchmarking and documentation.
- Complete all Phase 4 steps sequentially.
- Stop before Phase 5.

**Start DualConnect Phase 4 development now.**
