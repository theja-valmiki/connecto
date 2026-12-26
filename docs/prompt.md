# DualConnect — Phase 5: COM 2 → COM 1 Application Window Streaming

## 1. Objective

- Act as a Senior Rust Developer, Windows Native Application Engineer, WebRTC Engineer and React TypeScript Developer.
- Continue development of the existing DualConnect application.
- Implement actual selected application window capture on COM 2.
- Implement real-time video transmission from COM 2 to COM 1.
- Display the incoming COM 2 application window in the COM 1 fullscreen viewer.
- Support simultaneous bidirectional video streaming.
- Reuse the Phase 4 capture, encoding and media transport architecture.
- Preserve the lightweight COM 1 architecture.
- Follow the feature-first development approach.
- Do not implement Phase 6 or subsequent phases.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branch strategy:

```text
main
develop
feature/phase-5-bidirectional-streaming
```

Requirements:

- Inspect existing repository status.
- Verify Phase 4 implementation.
- Continue from the verified Phase 4 integration commit.
- Preserve existing Git history and MIT license.
- Preserve unrelated user changes.
- Commit completed features separately.
- Do not force-push.
- Do not publish installers or releases without approval.

## 3. Existing implementation review

Review the existing source code and available documentation:

```text
docs/PROJECT_BLUEPRINT.md
docs/ARCHITECTURE.md
docs/PHASE_4_REPORT.md
docs/PHASE_5_READINESS.md
docs/SCREEN_CAPTURE_ARCHITECTURE.md
docs/MEDIA_PIPELINE.md
docs/WEBRTC_ARCHITECTURE.md
docs/CONTROL_PROTOCOL.md
docs/SECURITY_DESIGN.md
docs/KNOWN_LIMITATIONS.md
```

Verify:

- Native LAN connection.
- Authenticated device pairing.
- Encrypted control communication.
- Windows Graphics Capture.
- Direct3D 11 frame processing.
- H.264 encoding.
- Hardware encoding and supported fallback.
- WebRTC media transport.
- COM 1 to COM 2 screen streaming.
- Existing viewer implementation.
- Local authorization.
- Stream recovery.
- Media resource cleanup.

Reuse completed functionality instead of implementing duplicate pipelines.

Resolve essential Phase 4 prerequisites before proceeding.

## 4. Technology stack

Preserve the existing technology stack.

| Layer               | Technology                             |
| ------------------- | -------------------------------------- |
| Desktop framework   | Tauri 2                                |
| Frontend            | React + TypeScript                     |
| UI                  | Material UI                            |
| State management    | Zustand                                |
| Native backend      | Rust                                   |
| Async runtime       | Tokio                                  |
| Windows APIs        | windows-rs                             |
| Window capture      | Windows Graphics Capture               |
| Graphics processing | Direct3D 11                            |
| Video encoding      | Existing Phase 4 encoder               |
| Preferred codec     | H.264                                  |
| Media transport     | WebRTC                                 |
| Media encryption    | DTLS-SRTP                              |
| Signaling           | Existing authenticated control channel |

Do not introduce unnecessary dependencies.

Do not introduce Electron, external streaming servers, cloud services or separate Node.js processes.

## 5. Phase 5 development roadmap

| Step | Feature                                   |
| ---- | ----------------------------------------- |
| 5.1  | Reusable bidirectional media architecture |
| 5.2  | COM 2 application window selection        |
| 5.3  | Local window-sharing authorization        |
| 5.4  | Actual application window capture         |
| 5.5  | Reverse video encoding and transport      |
| 5.6  | COM 1 video receiver                      |
| 5.7  | COM 1 fullscreen viewer                   |
| 5.8  | Simultaneous bidirectional streaming      |
| 5.9  | Independent stream quality management     |
| 5.10 | Stream lifecycle and recovery             |
| 5.11 | UI integration and resource cleanup       |
| 5.12 | Functional validation and closure         |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Bidirectional streaming architecture

```text
COM 1                               COM 2
Primary Client                      Management Console

Screen Capture                      Application Window Capture
      |                                      |
      v                                      v
Video Encoder                       Video Encoder
      |                                      |
      |========== Video Stream A ==========>|
      |                                      |
      |<========= Video Stream B ============|
      |                                      |
      v                                      v
Video Receiver                      Video Receiver
      |                                      |
      v                                      v
Fullscreen Viewer                   Embedded Viewer

       Authenticated Control Channel
      <================================>
```

### Stream A

- Source: COM 1 authorized display or application window.
- Destination: COM 2.
- Implemented during Phase 4.

### Stream B

- Source: COM 2 authorized selected application window.
- Destination: COM 1.
- Implemented during Phase 5.

Requirements:

- Both streams operate simultaneously.
- Each stream has independent authorization.
- Each stream has independent capture state.
- Each stream has independent encoding state.
- Each stream has independent playback state.
- Each stream has independent quality configuration.
- Both streams belong to the same authenticated device session.
- No audio streaming during Phase 5.
- No recording during Phase 5.
- View-only communication.

## 7. Phase 5.1 — Reusable media architecture

Refactor the existing Phase 4 media implementation only where necessary to support both directions.

Avoid hardcoding the capture pipeline to COM 1.

Suggested stream model:

```typescript
type DeviceRole = "COM1" | "COM2";

type StreamDirection = "COM1_TO_COM2" | "COM2_TO_COM1";

interface VideoStream {
  streamId: string;
  sessionId: string;
  direction: StreamDirection;
  sourceDevice: DeviceRole;
  destinationDevice: DeviceRole;
  sourceType: "display" | "window";
  status: StreamStatus;
}
```

Requirements:

- Unique stream identifiers.
- Session-scoped stream ownership.
- Direction-specific authorization.
- Reusable capture pipeline.
- Reusable encoder pipeline.
- Reusable media transport.
- Reusable receiver implementation.
- Reusable viewer components.
- Independent stream cancellation.
- Independent stream cleanup.

Rust remains authoritative for actual capture and media transmission state.

## 8. Phase 5.2 — COM 2 application window selection

Implement actual application window selection on COM 2.

Prefer the Windows Graphics Capture system picker.

COM 2 must share only the explicitly selected application window.

Requirements:

- Display Select Application Window.
- Open the native Windows capture picker.
- Allow selection of an eligible application window.
- Display the selected application name or available source label.
- Display source availability.
- Handle canceled selection.
- Handle unavailable windows.
- Handle closed windows.
- Handle minimized windows.
- Handle protected windows.
- Handle application resolution changes.
- Allow source reselection.

Do not automatically select an application window.

Do not automatically capture the entire COM 2 desktop.

Do not silently switch to another application when the selected window closes.

## 9. Phase 5.3 — Local window-sharing authorization

Before starting COM 2 window sharing, display:

- Connected COM 1 device name.
- Selected application window.
- Explanation of the sharing activity.
- Start Sharing.
- Cancel.

Requirements:

- Require an authenticated device session.
- Require explicit local COM 2 authorization.
- Scope authorization to the selected application window.
- Scope authorization to the current session.
- Display a visible sharing indicator.
- Keep Stop Sharing accessible.
- Require fresh authorization when changing the selected window.
- Clear authorization when the session ends.
- Do not persist session consent.
- Do not automatically start sharing after pairing.
- Do not automatically start sharing after application restart.

COM 1 cannot remotely authorize COM 2 window capture.

## 10. Phase 5.4 — Actual application window capture

Reuse Windows Graphics Capture from Phase 4.

Implement:

- Window-specific capture item.
- Direct3D device initialization.
- Capture frame pool.
- Capture session.
- Asynchronous frame acquisition.
- Frame timestamp management.
- Dynamic window-size handling.
- Capture cancellation.
- Source closure handling.

Requirements:

- Capture only the authorized application window.
- Preserve the application window aspect ratio.
- Respect operating-system capture indicators.
- Respect protected-content restrictions.
- Do not capture unrelated applications.
- Do not silently fall back to entire-display capture.
- Release capture resources when sharing stops.

### Window behavior

Handle:

- Window resizing.
- Window maximizing.
- Window minimizing.
- Window restoration.
- Window movement between monitors.
- DPI changes.
- Application closure.

If Windows cannot provide valid frames for a minimized or protected window, display an appropriate unavailable or paused status.

Do not bypass operating-system restrictions.

## 11. GPU frame processing

Reuse the existing Phase 4 frame-processing implementation.

```text
Selected Application Window
             |
             v
Windows Graphics Capture
             |
             v
Direct3D 11 Texture
             |
             v
Scaling / Color Conversion
             |
             v
Encoder-Compatible Texture
```

Requirements:

- Prefer GPU-resident frame processing.
- Minimize GPU-to-CPU copies.
- Reuse compatible textures.
- Support dynamic source dimensions.
- Preserve aspect ratio.
- Avoid stretching.
- Use bounded frame queues.
- Drop stale frames when processing cannot keep up.
- Avoid unnecessary memory allocations.

Do not introduce a duplicate graphics-processing implementation.

## 12. Phase 5.5 — COM 2 video encoding

Reuse the existing Phase 4 encoder abstraction.

Requirements:

- Prefer hardware-accelerated H.264 encoding.
- Detect supported hardware capabilities.
- Support automatic compatible software fallback.
- Support dynamic bitrate.
- Support dynamic frame rate.
- Support resolution changes.
- Support keyframe requests.
- Maintain valid presentation timestamps.
- Handle encoder initialization failures.
- Release encoder resources when sharing stops.

### Default configuration

| Setting          | Default            |
| ---------------- | ------------------ |
| Resolution       | Up to 1080p        |
| Frame rate       | 30 FPS             |
| Codec            | H.264              |
| Initial bitrate  | 3 Mbps             |
| Encoding         | Hardware preferred |
| Quality profile  | Balanced           |
| Adaptive quality | Enabled            |
| Audio            | Disabled           |
| Recording        | Disabled           |

Preserve the selected window's original aspect ratio.

Do not unnecessarily upscale smaller application windows.

Treat bitrate as an initial engineering default and adjust according to actual conditions.

## 13. Bidirectional WebRTC transport

Extend the existing WebRTC implementation to support both video directions.

Prefer a single bidirectional peer connection when compatible with the existing Phase 4 implementation.

```text
WebRTC Peer Connection
          |
          ├── Video Track A: COM 1 → COM 2
          |
          └── Video Track B: COM 2 → COM 1
```

Requirements:

- Reuse the existing authenticated signaling channel.
- Maintain independent video tracks.
- Associate each track with its stream identifier.
- Associate each track with its authorized source.
- Support bidirectional media negotiation.
- Support adding and removing video tracks.
- Support renegotiation.
- Support independent stream termination.
- Support RTCP feedback.
- Support keyframe requests.
- Support congestion feedback.
- Preserve DTLS-SRTP encryption.
- Bind media negotiation to the authenticated session.

If the existing architecture requires separate peer connections, document the reason and preserve independent stream lifecycle management.

Do not unnecessarily create additional peer connections.

## 14. WebRTC signaling extensions

Extend the existing control protocol.

Suggested message categories:

```text
WindowShareRequest
WindowShareAuthorized
WindowShareRejected
WindowStreamOffer
WindowStreamAnswer
WindowStreamStarted
WindowStreamStopped
WindowStreamInterrupted
WindowStreamError
WindowSourceClosed
WindowAuthorizationRevoked
MediaTrackAdded
MediaTrackRemoved
StreamQualityRequest
StreamQualityResponse
```

Requirements:

- Include stream identifiers.
- Include stream direction.
- Include session identifiers.
- Validate peer identity.
- Validate sender role.
- Validate authorization.
- Validate payloads.
- Reject expired sessions.
- Reject unauthorized signaling.
- Prevent duplicate stream creation.
- Support simultaneous negotiation safely.
- Handle signaling collisions.

Reuse existing protocol messages where practical.

Avoid creating redundant message types.

## 15. Phase 5.6 — COM 1 video receiver

Implement actual incoming COM 2 video reception.

Requirements:

- Receive the authorized COM 2 video track.
- Negotiate supported codecs.
- Decode incoming video.
- Display actual application window content.
- Preserve aspect ratio.
- Handle first-frame loading.
- Handle dynamic resolution changes.
- Handle decoder failures.
- Handle interrupted streams.
- Handle stream termination.
- Release playback resources when no longer required.

Reuse the Phase 4 receiver implementation where compatible.

Prefer WebView2-supported hardware decoding when available.

Do not transfer raw video frames through JSON IPC.

Do not initialize unnecessary COM 2 management modules on COM 1.

## 16. Phase 5.7 — COM 1 fullscreen viewer

Implement the actual incoming COM 2 viewer on COM 1.

Default behavior:

- Open in fullscreen mode when the user selects Open COM 2 Viewer.
- Display only the authorized incoming application window content and viewer controls.
- Preserve the source aspect ratio.
- Auto-hide the viewer toolbar.
- Preserve visible sharing status and accessible exit controls.
- Return to the COM 1 connection interface when the viewer closes.

### Viewer layout

```text
┌──────────────────────────────────────────────────────────┐
│ COM 2 — Shared Application Window                       │
├──────────────────────────────────────────────────────────┤
│                                                          │
│                                                          │
│                                                          │
│              Incoming Application Window                 │
│                                                          │
│                    Actual Live Video                     │
│                                                          │
│                                                          │
│                                                          │
├──────────────────────────────────────────────────────────┤
│ Fit | Zoom − | 100% | Zoom + | Pause | Exit Fullscreen   │
└──────────────────────────────────────────────────────────┘
```

Requirements:

- Actual incoming video.
- Fullscreen mode.
- Embedded viewer support.
- Detached viewer support where already implemented.
- Fit to window.
- Actual size.
- Zoom range from 50% to 200%.
- Pause local playback.
- Resume local playback.
- Exit fullscreen.
- Close viewer.
- Stream status.
- Loading state.
- Error state.
- Reconnecting state.

Do not automatically open fullscreen without user action.

Do not implement always-hidden overlays or screen-sharing exclusion.

## 17. Viewer toolbar

Reuse existing viewer toolbar components.

Controls:

- Fit to window.
- Actual size.
- Zoom in.
- Zoom out.
- Reset zoom.
- Pause.
- Resume.
- Fullscreen.
- Exit fullscreen.
- Close viewer.

Requirements:

- Auto-hide after inactivity.
- Reappear on pointer movement.
- Reappear during keyboard interaction.
- Preserve accessibility.
- Preserve visible session indicators.
- Do not obscure essential stop or exit controls.
- Do not forward mouse or keyboard input to COM 2.

## 18. Keyboard shortcuts

Preserve application-scoped keyboard shortcuts.

| Shortcut         | Action                   |
| ---------------- | ------------------------ |
| F11              | Toggle fullscreen        |
| Esc              | Exit fullscreen          |
| Ctrl + Plus      | Zoom in                  |
| Ctrl + Minus     | Zoom out                 |
| Ctrl + 0         | Reset zoom               |
| Ctrl + Shift + V | Open viewer              |
| Space            | Pause or resume playback |
| Alt + F4         | Standard window close    |

Requirements:

- Avoid unnecessary global keyboard hooks.
- Preserve normal Windows shortcuts.
- Do not intercept unrelated application input.
- Do not implement remote keyboard control.
- Do not implement remote mouse control.

Windows virtual desktop integration belongs to Phase 7.

## 19. Phase 5.8 — Simultaneous bidirectional streaming

Support the following scenarios:

| COM 1 outgoing | COM 2 outgoing | Expected behavior          |
| -------------- | -------------- | -------------------------- |
| Inactive       | Inactive       | Connected without video    |
| Active         | Inactive       | COM 2 receives COM 1 video |
| Inactive       | Active         | COM 1 receives COM 2 video |
| Active         | Active         | Both devices receive video |

Requirements:

- Both streams operate independently.
- Starting COM 2 sharing must not stop COM 1 sharing.
- Starting COM 1 sharing must not stop COM 2 sharing.
- Stopping one stream must not stop the other.
- One encoder failure must not terminate the opposite stream.
- One capture failure must not terminate the opposite stream.
- One viewer failure must not terminate the opposite stream.
- Disconnecting the authenticated session must stop both streams.

Maintain separate cancellation tokens and resource ownership for each stream.

## 20. Independent stream state management

Suggested state model:

```typescript
type StreamStatus =
  | "unavailable"
  | "not-authorized"
  | "authorized"
  | "initializing"
  | "negotiating"
  | "streaming"
  | "paused"
  | "interrupted"
  | "stopping"
  | "stopped"
  | "failed";

interface BidirectionalMediaState {
  outgoing: {
    streamId: string | null;
    status: StreamStatus;
    sourceName: string | null;
  };
  incoming: {
    streamId: string | null;
    status: StreamStatus;
    sourceName: string | null;
  };
}
```

Requirements:

- Keep incoming and outgoing state independent.
- Keep connection state independent from media state.
- Keep viewer state independent from capture state.
- Keep authorization state independent from playback state.
- Prevent invalid state transitions.
- Prevent duplicate stream initialization.
- Do not persist transient stream state.
- Clear session state after disconnect.

## 21. Prevent recursive capture feedback

Bidirectional streaming can create a recursive screen-within-screen effect when a shared display contains the incoming viewer.

Requirements:

- Detect or warn about potential recursive capture scenarios where practical.
- Provide guidance to select an appropriate application window.
- Allow the user to stop or change the shared source.
- Preserve the explicitly authorized capture source.
- Do not silently alter captured content.
- Do not remove windows from captured frames.
- Do not use capture-exclusion mechanisms.
- Do not conceal DualConnect from other applications.

Use normal source selection and visible user controls to resolve recursive capture.

## 22. COM 2 management console integration

Update the existing Media page.

```text
┌──────────────────────────────────────────────────────────────┐
│ DualConnect — COM 2                                         │
├──────────────┬───────────────────────────────────────────────┤
│ Dashboard    │ Incoming COM 1 Screen                         │
│ Connection   │ ┌───────────────────────────────────────────┐ │
│ Media        │ │                                           │ │
│ Recordings   │ │             Live Video                    │ │
│ Performance  │ └───────────────────────────────────────────┘ │
│ Logs         │                                               │
│ Settings     │ Outgoing Application Window                   │
│              │ ┌───────────────────────────────────────────┐ │
│              │ │          Selected Window Preview          │ │
│              │ └───────────────────────────────────────────┘ │
│              │                                               │
│              │ [ Select Window ] [ Start / Stop Sharing ]    │
│              │                                               │
│              │ Incoming Quality     Outgoing Quality         │
│              │ 1080p / 30 FPS       1080p / 30 FPS            │
└──────────────┴───────────────────────────────────────────────┘
```

Implement:

- Incoming COM 1 screen preview.
- Outgoing COM 2 application window preview.
- Select Application Window.
- Change Application Window.
- Start Window Sharing.
- Stop Window Sharing.
- Incoming stream status.
- Outgoing stream status.
- Incoming stream quality.
- Outgoing stream quality.
- Actual source information.
- Stream error messages.
- Viewer access.

Avoid duplicate capture pipelines for outgoing previews.

Reuse the existing authorized capture pipeline where practical.

## 23. COM 1 lightweight client integration

Preserve the minimal COM 1 interface.

```text
┌──────────────────────────────────────────────────────────┐
│ DualConnect      COM 1      Connected                   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│                Connected to COM 2                        │
│                                                          │
│  Outgoing Screen Sharing       Active      [ Stop ]     │
│  Incoming COM 2 Window         Available                 │
│  Audio                         Not Available             │
│  Recording                     Not Available             │
│                                                          │
│                  [ Open COM 2 Viewer ]                   │
│                                                          │
│                  [ Stop All Sharing ]                    │
│                     [ Disconnect ]                       │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

Requirements:

- Display actual incoming stream availability.
- Enable Open COM 2 Viewer only when the stream is available.
- Display actual outgoing sharing status.
- Preserve local screen-sharing controls.
- Preserve Stop Sharing.
- Preserve Disconnect.
- Keep the interface lightweight.
- Do not add a management sidebar.
- Do not add advanced performance charts.
- Do not initialize a recording engine.

## 24. Phase 5.9 — Independent quality management

COM 2 manages incoming and outgoing quality configurations.

### Incoming COM 1 stream

- Request resolution changes.
- Request frame-rate changes.
- Request quality profile changes.
- Enable or disable adaptive quality.

### Outgoing COM 2 stream

- Configure resolution.
- Configure frame rate.
- Configure bitrate profile.
- Enable or disable adaptive quality.

Supported options:

| Profile      | Resolution  | FPS |
| ------------ | ----------- | --: |
| Performance  | Up to 720p  |  30 |
| Balanced     | Up to 1080p |  30 |
| High quality | Up to 1080p |  60 |

Additional options:

- 1440p where supported.
- Original source resolution.
- 15 FPS.
- 30 FPS.
- 60 FPS.

Requirements:

- Maintain separate requested and effective quality.
- Validate against source dimensions.
- Validate against encoder capabilities.
- Preserve aspect ratio.
- Support runtime quality changes where available.
- Avoid unnecessary full-session restarts.
- Do not allow quality changes to broaden the authorized capture source.

## 25. Bidirectional bandwidth management

Both video streams share available network resources.

Requirements:

- Monitor available WebRTC transport feedback.
- Maintain per-stream bitrate information.
- Consider aggregate media bandwidth.
- Reduce quality when network conditions degrade.
- Restore quality gradually when conditions improve.
- Avoid rapid quality oscillation.
- Avoid unbounded frame queues.
- Preserve responsiveness of the authenticated control channel.
- Reuse existing congestion-control mechanisms.
- Avoid unnecessary application-level polling.

Do not introduce arbitrary bandwidth limits without considering actual network conditions.

## 26. Phase 5.10 — Stream lifecycle

Implement independent lifecycle management for both directions.

```text
Authenticated Session
          |
          ├── COM 1 Authorization
          |          |
          |          v
          |     Stream A Active
          |
          └── COM 2 Authorization
                     |
                     v
                Stream B Active
```

Each stream must independently support:

- Source selection.
- Authorization.
- Initialization.
- Negotiation.
- Transmission.
- Playback.
- Pause.
- Stop.
- Interruption.
- Recovery.
- Resource cleanup.

Stopping Stream A must not automatically stop Stream B.

Stopping Stream B must not automatically stop Stream A.

## 27. Viewer pause and close behavior

When COM 1 closes the incoming viewer:

- Preserve the authenticated connection.
- Preserve authorized outgoing COM 1 screen sharing.
- Release incoming viewer-specific resources.
- Suspend unnecessary incoming video delivery when no authorized consumer remains.
- Display accurate stream status on COM 2.

When COM 1 reopens the viewer:

- Verify session validity.
- Verify COM 2 source authorization.
- Resume or renegotiate incoming video.
- Request a keyframe when necessary.

Apply equivalent independent behavior to the COM 2 viewer.

Prepare the lifecycle for future authorized recording consumers.

Do not implement recording during Phase 5.

## 28. Network interruption and recovery

Reuse the existing Phase 3 and Phase 4 recovery architecture.

Requirements:

- Detect transport interruption.
- Mark both affected streams accurately.
- Suspend capture and transmission when session validity cannot be established.
- Preserve the 60-second reconnection timeout.
- Verify the authenticated peer after reconnecting.
- Revalidate each stream's authorization independently.
- Renegotiate authorized media tracks.
- Resume only streams with valid authorization.
- Require fresh authorization when necessary.
- Stop both streams after unrecoverable session failure.
- Do not reconnect after intentional disconnection.
- Do not resume revoked streams.

If one stream fails independently, preserve the other healthy stream.

## 29. Native IPC integration

Reuse existing Phase 4 commands where possible.

Suggested additional or generalized commands:

```text
select_window_source
start_window_sharing
stop_window_sharing
get_outgoing_stream_status
get_incoming_stream_status
get_active_media_streams
request_stream_quality
get_stream_statistics
open_incoming_viewer
close_incoming_viewer
```

Suggested native events:

```text
window-source-selected
window-stream-started
window-stream-stopped
window-stream-interrupted
window-stream-error
window-source-closed
media-track-added
media-track-removed
incoming-stream-available
incoming-stream-unavailable
stream-quality-changed
```

Requirements:

- Include stream identifiers.
- Include stream direction.
- Validate all IPC inputs.
- Keep Rust authoritative.
- Use event-driven updates.
- Clean up frontend event subscriptions.
- Preserve least-privilege Tauri capabilities.
- Do not expose unrestricted capture operations.
- Do not transfer raw video frames through IPC.

## 30. Mock service replacement

Replace only relevant mock implementations.

```text
ConnectionService       → Existing Native Implementation
ScreenCaptureService    → Existing Native Implementation
ScreenStreamService     → Existing Native Implementation

WindowCaptureService    → Actual Native Implementation
OutgoingCOM2Service     → Actual Media Implementation
COM1ViewerService       → Actual Video Playback
BidirectionalMedia      → Actual Implementation

AudioService            → Mock / Unavailable
RecordingService        → Mock / Unavailable
RemoteMetricsService    → Mock / Unavailable
RemoteLogService        → Mock / Unavailable
```

Preserve deterministic mocks for automated tests.

Do not silently substitute simulated video when actual streaming fails.

## 31. Phase 5.11 — Resource management

Each device may now have:

- One outgoing capture pipeline.
- One outgoing encoder.
- One incoming video receiver.
- One incoming decoder.
- Shared authenticated connection infrastructure.

Requirements:

- Avoid duplicate capture sessions.
- Avoid duplicate encoders.
- Avoid duplicate receivers.
- Avoid unnecessary preview decoders.
- Reuse compatible graphics resources.
- Release resources independently for each stream.
- Release both pipelines on session disconnect.
- Dispose viewer resources when closed.
- Dispose timers and subscriptions.
- Dispose canceled negotiation tasks.
- Avoid orphaned native tasks.
- Avoid unnecessary WebView instances.
- Keep recording and audio engines uninitialized.

## 32. Security and privacy

Mandatory requirements:

- Authenticated device connection.
- Encrypted media transport.
- Explicit local authorization on both devices.
- Source-specific authorization.
- Session-scoped consent.
- Visible sharing indicators.
- Accessible local stop controls.
- Independent authorization revocation.
- Respect protected-content restrictions.
- Respect operating-system capture restrictions.
- No unauthorized capture.
- No hidden capture.
- No screen-sharing exclusion.
- No application concealment.
- No remote keyboard control.
- No remote mouse control.
- No cloud transmission.
- No automatic recording.
- No microphone capture.
- No persistence of captured frames.
- No captured content in diagnostic logs.

Neither device may override the other device's local capture permissions.

## 33. Error handling

| Error                        | Expected behavior                                    |
| ---------------------------- | ---------------------------------------------------- |
| Window selection canceled    | Preserve previous safe state                         |
| Selected window unavailable  | Request source reselection                           |
| Selected window minimized    | Display paused or unavailable state where applicable |
| Selected window closed       | Stop affected stream                                 |
| Authorization denied         | Do not initialize capture                            |
| Graphics device lost         | Attempt safe recovery                                |
| Hardware encoder unavailable | Use supported fallback                               |
| Encoder failed               | Stop affected stream                                 |
| Decoder failed               | Display viewer error                                 |
| Negotiation collision        | Resolve through existing WebRTC negotiation strategy |
| Network interrupted          | Attempt authorized recovery                          |
| Quality unsupported          | Reject or apply supported configuration              |
| One stream failed            | Preserve the opposite healthy stream                 |
| Authorization revoked        | Immediately stop affected capture                    |
| Session disconnected         | Stop both streams                                    |

Use structured errors and actionable messages.

Do not expose sensitive information or captured content.

## 34. Suggested project organization

Adapt the existing architecture.

```text
crates/
├── screen/
│   └── src/
│       ├── capture/
│       ├── source/
│       ├── display/
│       ├── window/
│       └── lifecycle/
├── media/
│   └── src/
│       ├── encoding/
│       ├── processing/
│       ├── transport/
│       ├── webrtc/
│       ├── streams/
│       ├── quality/
│       └── statistics/
├── connection/
│   └── src/
│       └── signaling/
├── windows-native/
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
│       ├── incoming/
│       ├── outgoing/
│       ├── source-selection/
│       └── quality/
├── services/
│   ├── contracts/
│   ├── ipc/
│   └── mocks/
├── stores/
└── types/
```

Reuse existing files and naming conventions.

Do not unnecessarily restructure the project.

## 35. Lightweight implementation requirements

- Initialize media pipelines only when required.
- Prefer hardware encoding and decoding.
- Prefer GPU-resident frame processing.
- Avoid unnecessary frame copies.
- Use bounded queues.
- Drop stale frames.
- Reuse existing WebRTC infrastructure.
- Avoid duplicate media pipelines.
- Avoid unnecessary React re-renders.
- Preserve role-based lazy loading.
- Avoid unnecessary background polling.
- Collect detailed statistics on demand.
- Release inactive resources.
- Keep COM 1 management functionality minimal.

Existing engineering targets:

| Metric                | Target                                                          |
| --------------------- | --------------------------------------------------------------- |
| Default video quality | 1080p / 30 FPS per stream where supported                       |
| LAN latency           | ≤150 ms                                                         |
| Active CPU            | ≤20% with hardware acceleration, subject to hardware capability |
| Startup               | ≤2 seconds                                                      |
| Idle CPU              | ≤1%                                                             |

Do not claim these targets have been achieved without measurement.

Do not perform extended performance benchmarking during Phase 5.

## 36. Feature-first validation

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

Defer comprehensive performance optimization to Phase 9.

Defer final release validation to Phase 10.

## 37. Automated tests

Add relevant tests covering:

- COM 2 window-source authorization.
- Window selection cancellation.
- Window source changes.
- Window closure handling.
- Incoming stream state.
- Outgoing stream state.
- Stream direction validation.
- Unauthorized signaling rejection.
- Duplicate stream prevention.
- Simultaneous stream initialization.
- Independent stream cancellation.
- Independent stream failure.
- Independent quality configuration.
- Viewer lifecycle.
- Authorization revocation.
- Reconnection.
- Resource cleanup.

Preserve existing frontend and Rust tests.

Use deterministic mocks where actual capture hardware is unavailable.

## 38. Phase 5.12 — Actual functional validation

Use two authorized Windows computers connected to the same LAN where available.

### Scenario A — COM 2 to COM 1

1. Launch COM 1.
2. Launch COM 2.
3. Establish the authenticated connection.
4. Select an application window on COM 2.
5. Approve window sharing locally.
6. Start the outgoing video stream.
7. Open COM 2 Viewer on COM 1.
8. Verify actual application window video.
9. Verify fullscreen behavior.
10. Verify zoom and fit controls.
11. Resize the selected application window.
12. Verify dynamic source-size handling.
13. Stop sharing on COM 2.
14. Verify incoming video stops on COM 1.

### Scenario B — Bidirectional streaming

1. Start authorized COM 1 screen sharing.
2. Verify COM 2 receives COM 1 video.
3. Start authorized COM 2 application window sharing.
4. Verify COM 1 receives COM 2 video.
5. Verify both streams operate simultaneously.
6. Change the quality of one stream.
7. Verify the opposite stream remains operational.
8. Stop COM 2 sharing.
9. Verify COM 1 sharing continues.
10. Restart COM 2 sharing with valid authorization.
11. Stop COM 1 sharing.
12. Verify COM 2 sharing continues.
13. Disconnect.
14. Verify both pipelines are released.

### Scenario C — Recovery

- Close the selected application window.
- Minimize and restore the selected window.
- Close and reopen the incoming viewer.
- Interrupt the network connection.
- Verify authorized reconnection.
- Revoke one stream's authorization.
- Verify the opposite stream remains operational.
- Exit either application during streaming.
- Verify resource cleanup.

Do not claim two-device LAN validation if only localhost testing was performed.

Document unavailable test environments.

## 39. Final quality checks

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

## 40. Documentation

Create or update only necessary documentation:

```text
docs/
├── PHASE_5_REPORT.md
├── PHASE_6_READINESS.md
├── BIDIRECTIONAL_MEDIA_ARCHITECTURE.md
├── SCREEN_CAPTURE_ARCHITECTURE.md
├── MEDIA_PIPELINE.md
├── WEBRTC_ARCHITECTURE.md
├── CONTROL_PROTOCOL.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Bidirectional streaming architecture.
- Application window selection.
- Local authorization.
- Reused capture pipeline.
- Video encoding and decoding.
- WebRTC track management.
- COM 1 fullscreen viewer.
- Independent stream lifecycle.
- Quality management.
- Recovery behavior.
- Actual functional test results.
- Remaining limitations.

Target Phase 5 milestone version: `0.4.1`.

Preserve the existing project versioning strategy.

## 41. Acceptance criteria

- [ ] Existing Phase 4 functionality preserved.
- [ ] Reusable bidirectional media architecture implemented.
- [ ] Actual COM 2 application window selection implemented.
- [ ] Explicit COM 2 local authorization implemented.
- [ ] Actual application window capture implemented.
- [ ] Existing GPU processing reused.
- [ ] Existing video encoder reused.
- [ ] Encrypted COM 2 to COM 1 video transport implemented.
- [ ] Actual COM 1 video receiver implemented.
- [ ] COM 1 fullscreen viewer implemented.
- [ ] Viewer toolbar integrated.
- [ ] Existing keyboard shortcuts preserved.
- [ ] Simultaneous bidirectional streaming implemented.
- [ ] Independent incoming and outgoing stream states implemented.
- [ ] Independent stream quality management implemented.
- [ ] Independent stream cancellation implemented.
- [ ] Independent stream failure handling implemented.
- [ ] Source closure handling implemented.
- [ ] Visible sharing indicators implemented.
- [ ] Local stop controls implemented.
- [ ] COM 2 Media page integrated.
- [ ] COM 1 lightweight interface preserved.
- [ ] Network interruption recovery implemented.
- [ ] Authorization revocation implemented.
- [ ] Resource cleanup validated.
- [ ] Existing tests preserved.
- [ ] Relevant new tests passed.
- [ ] Actual two-device validation completed or marked pending.
- [ ] No audio capture initialized.
- [ ] No recording engine initialized.
- [ ] Phase 6 readiness assessed.

## 42. Out of scope

Do not implement:

- WASAPI audio capture.
- Application-specific audio streaming.
- System audio streaming.
- Microphone capture.
- Audio playback pipeline.
- Windows virtual desktop integration.
- Automatic recording.
- MP4 generation.
- Recording recovery.
- Actual centralized log synchronization.
- Actual remote performance collection.
- Remote keyboard or mouse control.
- Hidden capture.
- Application concealment.
- Screen-sharing exclusion.

These belong to subsequent approved project phases where applicable.

## 43. Final report

Provide a concise report containing:

- Features completed.
- Important files modified.
- Dependencies added.
- Capture pipeline reuse.
- Bidirectional WebRTC implementation.
- COM 1 viewer implementation.
- Native commands and events added.
- Actual frontend and Rust test results.
- Actual two-device streaming results.
- Git commit information.
- Security findings.
- Remaining blockers.
- Implementation decisions.
- Phase 6 prerequisites.

Select exactly one final status:

```text
READY FOR PHASE 6

PARTIALLY READY — ACTION REQUIRED

BLOCKED — PREREQUISITES REQUIRED
```

Do not fabricate implementation or test results.

## 44. Final instructions

- Continue from the existing DualConnect repository.
- Verify Phase 4 prerequisites.
- Implement actual authorized COM 2 application window capture.
- Implement actual encrypted video transmission to COM 1.
- Implement COM 1 fullscreen video playback.
- Support simultaneous bidirectional video streaming.
- Reuse existing Phase 4 media infrastructure.
- Preserve independent stream lifecycle management.
- Preserve the existing UI and role architecture.
- Keep COM 1 lightweight.
- Keep advanced management functionality on COM 2.
- Prioritize feature completion.
- Avoid unnecessary benchmarking and documentation.
- Complete all Phase 5 steps sequentially.
- Stop before Phase 6.

**Start DualConnect Phase 5 development now.**
