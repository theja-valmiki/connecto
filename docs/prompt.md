# DualConnect — Phase 13: Screen Streaming, System Audio & Media Transport

## 1. Objective

- Act as a Senior Software Architect, Rust Developer, React Developer, WebRTC Engineer, Windows Multimedia Engineer and Performance Engineer.
- Continue development of the existing DualConnect application.
- Verify Phase 12 implementation.
- Reuse existing screen capture, audio capture, encoding, decoding and WebRTC modules.
- Implement high-quality COM 1 screen streaming to COM 2.
- Implement COM 1 system audio streaming to COM 2.
- Support both LAN and cross-network media transmission.
- Integrate live screen and audio playback into the COM 2 Home page.
- Implement adaptive streaming quality.
- Maintain independent media lifecycle management.
- Prepare the existing media pipeline for 480p MP4 recording during Phase 16.
- Preserve existing application architecture and working functionality.

## 2. GitHub repository

Repository URL: https://github.com/theja-valmiki/connecto

Branch strategy:

```text
main
develop
feature/*
bugfix/*
release/*
```

Suggested development branch:

```text
feature/phase-13-media-streaming
```

Requirements:

- Inspect existing repository status.
- Verify Phase 12 implementation.
- Continue from the verified Phase 12 integration commit.
- Preserve existing Git history.
- Preserve the MIT license.
- Preserve unrelated user changes.
- Reuse existing signed build infrastructure.
- Commit implementation changes separately.
- Do not force-push.
- Do not merge into main without approval.
- Do not publish production releases without approval.

## 3. Existing implementation review

Review the complete source code and available documentation.

```text
docs/
├── PROJECT_BLUEPRINT.md
├── ARCHITECTURE.md
├── MEDIA_PIPELINE.md
├── SECURITY_DESIGN.md
├── PHASE_10_REPORT.md
├── PHASE_11_REPORT.md
├── PHASE_12_REPORT.md
├── PHASE_13_READINESS.md
├── CONNECTION_GUIDE.md
├── SIGNED_BUILD_GUIDE.md
└── KNOWN_LIMITATIONS.md
```

Requirements:

- Verify actual implementation rather than relying solely on previous reports.
- Review existing Windows screen capture implementation.
- Review existing Direct3D 11 integration.
- Review existing H.264 encoding and decoding.
- Review existing WASAPI audio capture.
- Review existing Opus audio encoding.
- Review existing WebRTC media transport.
- Review existing media playback functionality.
- Review existing adaptive quality mechanisms.
- Review existing recording consumers.
- Review existing media authorization controls.
- Review existing network recovery mechanisms.
- Identify reusable functionality.
- Identify incomplete implementations and production mocks.
- Resolve essential media-related implementation defects.

Do not rewrite completed features unnecessarily.

## 4. Technology stack

Preserve the existing architecture.

| Layer                | Technology                       |
| -------------------- | -------------------------------- |
| Desktop framework    | Tauri 2                          |
| Frontend             | React + TypeScript               |
| Build system         | Vite                             |
| UI framework         | Material UI                      |
| State management     | Zustand                          |
| Native backend       | Rust                             |
| Async runtime        | Tokio                            |
| Windows integration  | windows-rs                       |
| Screen capture       | Windows Graphics Capture         |
| Graphics processing  | Direct3D 11                      |
| Video encoding       | H.264                            |
| Audio capture        | WASAPI Loopback                  |
| Audio encoding       | Opus                             |
| Media transport      | WebRTC                           |
| Signaling            | COM 2 embedded WebSocket server  |
| NAT traversal        | ICE + STUN                       |
| Media relay fallback | TURN                             |
| Database             | SQLite                           |
| Logging              | tracing + tracing-appender       |
| Future recording     | H.264 + AAC + MP4                |
| CI/CD                | GitHub Actions                   |
| Installers           | NSIS EXE + MSI                   |
| Windows signing      | Existing Phase 11 infrastructure |
| License              | MIT                              |

Do not introduce a new application framework or unnecessary multimedia dependencies.

## 5. Phase 13 development roadmap

| Step  | Feature                                         |
| ----- | ----------------------------------------------- |
| 13.1  | Existing media pipeline audit                   |
| 13.2  | COM 1 screen capture                            |
| 13.3  | Video encoding and hardware acceleration        |
| 13.4  | COM 1 system audio capture                      |
| 13.5  | WebRTC media transport                          |
| 13.6  | COM 2 live video playback                       |
| 13.7  | COM 2 system audio playback                     |
| 13.8  | Adaptive streaming quality                      |
| 13.9  | Audio and video synchronization                 |
| 13.10 | Media lifecycle and network recovery            |
| 13.11 | Recording pipeline preparation                  |
| 13.12 | Essential functional validation                 |
| 13.13 | Signed development build and Phase 14 readiness |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Media architecture

```text
                     COM 1
                       |
           ┌───────────┴───────────┐
           |                       |
    Authorized Screen       Authorized System
         Capture              Audio Capture
           |                       |
     Windows Graphics            WASAPI
         Capture                Loopback
           |                       |
       Direct3D 11            Audio Processing
           |                       |
      H.264 Encoder            Opus Encoder
           |                       |
           └───────────┬───────────┘
                       |
              Single WebRTC Connection
                       |
           LAN / Internet P2P / TURN
                       |
                     COM 2
                       |
           ┌───────────┴───────────┐
           |                       |
      Video Decoder            Audio Decoder
           |                       |
       Live Viewer             Audio Playback
           |                       |
           └───────────┬───────────┘
                       |
             Future Recording Consumer
                       |
                 Phase 16 MP4
```

Requirements:

- COM 1 is the screen and system audio source.
- COM 2 is the media receiver.
- COM 2 must not transmit its entire screen to COM 1.
- COM 2 Chat & Suggestions content will use a WebRTC data channel during Phase 14.
- Maintain a single WebRTC peer connection per active session.
- Do not establish separate connections for screen, audio and future recording.
- Do not transmit media through the signaling WebSocket.
- Do not upload captured media to cloud storage.
- Preserve explicit media-sharing authorization and local stop controls.

## 7. Phase 13.1 — Existing media pipeline audit

Review the existing media implementation.

| Module              | Review requirements                  |
| ------------------- | ------------------------------------ |
| Screen capture      | Windows capture lifecycle            |
| Graphics processing | Direct3D 11 resources                |
| Video encoding      | H.264 hardware and software encoding |
| Video decoding      | Existing receiver implementation     |
| Audio capture       | WASAPI loopback                      |
| Audio encoding      | Opus                                 |
| Audio decoding      | Existing playback pipeline           |
| Media transport     | WebRTC tracks                        |
| Adaptive quality    | Resolution, bitrate and FPS          |
| Recording           | Existing media consumers             |
| Diagnostics         | Actual media statistics              |
| Recovery            | Media restart and resource cleanup   |

Requirements:

- Identify actual module paths.
- Identify existing media interfaces.
- Identify reusable capture and encoding implementations.
- Identify unnecessary duplicate processing.
- Identify existing resource lifecycle defects.
- Identify unsupported Windows capabilities.
- Preserve existing working functionality.
- Remove production media mocks where encountered.
- Do not replace existing modules without technical justification.

## 8. Phase 13.2 — COM 1 screen capture

Implement or enhance actual authorized COM 1 screen capture.

Requirements:

- Reuse Windows Graphics Capture.
- Capture the selected entire COM 1 display.
- Support the primary display.
- Preserve existing multiple-monitor support.
- Support authorized monitor selection where multiple displays are available.
- Preserve native display resolution information.
- Detect display resolution changes.
- Detect display disconnection.
- Handle display configuration changes.
- Handle capture initialization failures.
- Handle capture termination.
- Maintain visible screen-sharing status.
- Provide accessible local screen-sharing revocation.
- Release native capture resources when sharing stops.

### Windows virtual desktop compatibility

- Preserve normal application behavior across Windows virtual desktops.
- Support standard Windows Task View.
- Preserve authorized screen capture during ordinary desktop switching where supported.
- Preserve standard Windows window-management behavior.
- Do not treat virtual desktops as security boundaries.
- Do not implement hidden capture, application concealment or screen-sharing exclusion.

### Capture restrictions

- Do not capture Windows login interfaces.
- Do not capture secure desktops.
- Do not silently switch to another capture source.
- Do not capture unauthorized displays.
- Respect Windows and application capture restrictions.

## 9. Phase 13.3 — Video encoding

Reuse and enhance the existing H.264 encoding pipeline.

Requirements:

- Prefer supported hardware-accelerated encoding.
- Detect actual hardware encoding capabilities.
- Support compatible Intel, AMD and NVIDIA hardware where available.
- Preserve existing software encoding fallback.
- Support dynamic bitrate adjustment.
- Support dynamic frame-rate adjustment.
- Support supported resolution changes.
- Preserve valid video timestamps.
- Support keyframe generation.
- Support keyframe requests after media recovery.
- Prevent unnecessary frame duplication.
- Avoid unnecessary GPU-to-CPU frame copies.
- Use bounded media queues.
- Release encoder resources after stream termination.

Do not claim hardware acceleration when software encoding is being used.

## 10. Live streaming quality

Implement high-quality live streaming independently of future recording quality.

| Quality profile | Resolution | Frame rate   |
| --------------- | ---------- | ------------ |
| High            | 1080p      | Up to 30 FPS |
| Standard        | 720p       | Up to 30 FPS |
| Low bandwidth   | 480p       | Adaptive     |
| Automatic       | Adaptive   | Adaptive     |

Requirements:

- Preserve 1080p at 30 FPS as the existing preferred streaming target.
- Support 720p when bandwidth or hardware capabilities are limited.
- Support lower resolution when required for connection stability.
- Preserve the source aspect ratio.
- Avoid unnecessary upscaling.
- Support automatic quality selection.
- Support manual quality selection from COM 2 within authorized capabilities.
- Display actual effective streaming quality.
- Display requested quality separately from effective quality.
- Preserve higher-quality live streaming when future recording uses 480p.

Do not hardcode a fixed bitrate for every network configuration.

## 11. Phase 13.4 — COM 1 system audio capture

Implement actual authorized system audio capture using WASAPI Loopback.

Requirements:

- Capture COM 1 system playback audio.
- Capture audio from the authorized playback endpoint.
- Include supported audio played by applications through that endpoint.
- Do not capture microphone input.
- Do not initialize microphone capture devices.
- Detect the default audio playback endpoint.
- Handle audio endpoint changes.
- Handle audio device disconnection.
- Handle audio capture interruption.
- Support silence correctly.
- Preserve audio timestamps.
- Implement bounded audio buffering.
- Prevent audio buffer accumulation.
- Release audio capture resources when sharing stops.
- Maintain visible audio-sharing status.
- Provide accessible local audio-sharing revocation.

Do not bypass protected audio restrictions.

Document any Windows limitations involving protected content or multiple simultaneous playback endpoints.

## 12. Audio encoding

Reuse the existing Opus encoding implementation.

Requirements:

- Use WebRTC-compatible Opus audio encoding.
- Preserve supported sample rates and channel configurations.
- Perform resampling only when required.
- Preserve audio timing.
- Support network-appropriate bitrate adjustment.
- Avoid unnecessary audio transcoding.
- Handle encoder initialization failures.
- Handle temporary audio interruption.
- Preserve video streaming when audio encoding fails.
- Release audio encoder resources after stream termination.

Do not introduce AAC encoding into the live WebRTC audio path.

AAC encoding remains part of the future MP4 recording pipeline.

## 13. Phase 13.5 — WebRTC media transport

Reuse the connectivity architecture implemented during Phase 12.

```text
COM 1
  |
  ├── Video Track
  ├── Audio Track
  └── Data Channel
          |
    WebRTC Peer Connection
          |
        COM 2
```

Requirements:

- Use the existing authenticated peer connection.
- Attach the COM 1 screen video track.
- Attach the COM 1 system audio track.
- Preserve the existing WebRTC data channel.
- Support SDP negotiation.
- Support ICE candidate negotiation.
- Preserve direct LAN connectivity.
- Preserve direct internet P2P connectivity.
- Preserve TURN fallback where required and available.
- Preserve encrypted media transport.
- Support independent video and audio track lifecycle management.
- Handle media negotiation failures.
- Handle track initialization failures.
- Prevent duplicate peer connections.
- Prevent duplicate media tracks.
- Preserve existing pairing and session authorization.

Do not introduce additional media servers.

## 14. Signaling and media separation

Maintain the following responsibilities.

| Component              | Responsibility                       |
| ---------------------- | ------------------------------------ |
| COM 2 WebSocket server | Signaling and session negotiation    |
| WebRTC video track     | COM 1 screen transmission            |
| WebRTC audio track     | COM 1 system audio transmission      |
| WebRTC data channel    | Authorized application communication |
| TURN                   | Media relay fallback when required   |

Requirements:

- Do not send video frames through WebSocket signaling.
- Do not send audio samples through WebSocket signaling.
- Do not encode media as Base64 signaling messages.
- Do not create a separate recording transmission.
- Preserve actual selected ICE candidate information.
- Report whether media uses direct P2P or TURN.
- Preserve Phase 12 connection indicators and logs.

## 15. Phase 13.6 — COM 2 Home page live viewer

Integrate actual COM 1 screen playback into the COM 2 Home page.

Suggested layout:

```text
┌──────────────────────────────────────────────────────────┐
│ DualConnect                                             │
├────────────────┬─────────────────────────────────────────┤
│ Home           │ COM 1: Connected Device                 │
│ Chat           │ Username: lorem                        │
│ Media          │ Connection: Direct P2P                  │
│ Logs           ├─────────────────────────────────────────┤
│ Settings       │                                         │
│                │                                         │
│                │          COM 1 Live Screen              │
│                │                                         │
│                │                                         │
│                ├─────────────────────────────────────────┤
│                │ Quality: Auto   Audio: On   Fullscreen  │
│                │                                         │
│                │                              Connected ●│
└────────────────┴─────────────────────────────────────────┘
```

Requirements:

- Display the actual received COM 1 screen.
- Display the connected COM 1 username.
- Display actual device connection information.
- Display actual streaming resolution.
- Display actual frame rate where available.
- Display actual connection type.
- Preserve source aspect ratio.
- Support viewer resizing.
- Support fullscreen playback.
- Preserve existing detached viewer functionality where compatible.
- Display loading states while waiting for media.
- Display actionable media errors.
- Display unavailable video states accurately.
- Preserve the authenticated connection when the viewer is closed.
- Do not display simulated video or media statistics.

Recording controls remain reserved for Phase 16.

Remote mouse and keyboard control remains reserved for Phase 15.

## 16. Video decoding and rendering

Requirements:

- Reuse existing H.264 decoding functionality.
- Prefer supported hardware decoding.
- Preserve software decoding fallback.
- Render actual decoded frames.
- Avoid unnecessary frame copying.
- Handle video resolution changes.
- Handle decoder initialization failures.
- Handle corrupted or incomplete frames.
- Request recovery keyframes where supported.
- Prevent uncontrolled frame queue growth.
- Prevent unnecessary frontend re-rendering.
- Release decoder and rendering resources when no longer required.

Do not initialize multiple independent decoders for the same viewer unnecessarily.

## 17. Phase 13.7 — COM 2 audio playback

Implement actual playback of received COM 1 system audio.

Requirements:

- Decode received Opus audio.
- Play received audio through the selected COM 2 playback endpoint.
- Support volume adjustment.
- Support playback mute and unmute.
- Preserve volume preferences.
- Handle COM 2 playback endpoint changes.
- Handle playback device disconnection.
- Handle temporary audio interruption.
- Preserve video playback when audio playback fails.
- Release audio playback resources after disconnection.

COM 2 playback mute must not automatically terminate COM 1 audio transmission.

Future recording must consume authorized received audio independently of COM 2 playback volume and mute settings.

## 18. Phase 13.8 — Adaptive streaming quality

Reuse and enhance the existing adaptive quality implementation.

Evaluate actual available media statistics:

- Available bandwidth.
- Packet loss.
- Network round-trip time.
- Jitter.
- Effective video bitrate.
- Effective audio bitrate.
- Frame rate.
- Dropped frames.
- Encoder performance.
- Decoder performance.

Requirements:

- Reduce video quality when network conditions deteriorate.
- Restore video quality when network conditions improve.
- Avoid frequent quality oscillation.
- Preserve audio continuity where practical.
- Support automatic bitrate adjustment.
- Support supported resolution adjustment.
- Support supported frame-rate adjustment.
- Preserve manual quality preferences.
- Display actual effective quality.
- Support both direct P2P and TURN connections.
- Avoid unnecessary stream restarts.
- Preserve future recording consumer compatibility.

Do not fabricate network or media statistics.

## 19. Phase 13.9 — Audio and video synchronization

Requirements:

- Preserve consistent media timestamps.
- Reuse existing WebRTC synchronization mechanisms.
- Maintain appropriate audio and video buffering.
- Handle network jitter.
- Handle temporary media interruption.
- Prevent uncontrolled latency accumulation.
- Maintain synchronized playback after quality changes.
- Maintain synchronized playback after authorized reconnection.
- Handle dropped video frames safely.
- Preserve audio continuity where supported.
- Prepare consistent timestamps for future MP4 recording.

Do not generate fabricated media samples to conceal implementation defects.

## 20. Phase 13.10 — Media lifecycle management

Implement independent media lifecycle states.

```text
Disconnected
      |
Authenticated Connection
      |
Media Authorization
      |
Initialize Capture
      |
Initialize Encoders
      |
Attach WebRTC Tracks
      |
Start Media Transmission
      |
COM 2 Live Playback
      |
Stop / Disconnect / Permission Revocation
      |
Release Media Resources
```

Suggested media states:

```text
IDLE
INITIALIZING
STREAMING
PAUSED
RECOVERING
STOPPED
ERROR
```

Requirements:

- Maintain separate screen and audio lifecycle states.
- Initialize capture only when authorized.
- Prevent duplicate capture initialization.
- Prevent duplicate encoding tasks.
- Prevent orphaned media tasks.
- Support cancellation.
- Release native Windows handles.
- Release Direct3D resources.
- Release encoder and decoder resources.
- Release audio resources.
- Preserve unrelated healthy media tracks.
- Integrate media lifecycle events with existing diagnostics.

## 21. Network interruption and recovery

Reuse the Phase 12 connection recovery mechanism.

```text
Active Media Session
        |
Unexpected Network Interruption
        |
Stop Affected Media Transmission
        |
Release or Suspend Affected Resources
        |
Phase 12 Reconnection
        |
Revalidate Peer Identity and Authorization
        |
Restore Authorized Media Tracks
        |
Resume Live Playback
```

Requirements:

- Detect media transport interruption.
- Detect signaling interruption.
- Distinguish signaling failures from media failures.
- Notify dependent media consumers.
- Preserve recoverable recording data if existing recording is active.
- Prevent duplicate media initialization after reconnection.
- Restore authorized screen streaming.
- Restore authorized system audio streaming.
- Request a recovery keyframe where supported.
- Preserve existing quality preferences.
- Stop recovery after intentional disconnection.
- Stop recovery after permission revocation.
- Preserve Phase 12 session management rules.

Do not implement seamless network switching.

New recording segmentation and automatic recording resumption remain in Phase 16.

## 22. Intentional disconnection

When COM 2 manually disconnects:

- Stop the active media session.
- Stop COM 1 screen capture.
- Stop COM 1 system audio capture.
- Stop video encoding.
- Stop audio encoding.
- Stop COM 2 playback.
- Notify existing recording consumers.
- Release affected media resources.
- Return COM 1 to the waiting screen.
- Display the disconnected state on COM 2.
- Prevent automatic session restart.
- Wait for COM 2 to initiate another authorized session.

Local permission revocation or emergency disconnection on COM 1 must immediately stop the affected activity.

## 23. Failure isolation

| Failure                  | Expected result                                    |
| ------------------------ | -------------------------------------------------- |
| Screen capture fails     | Preserve healthy authorized audio                  |
| Audio capture fails      | Preserve healthy video                             |
| Hardware encoder fails   | Use supported software fallback                    |
| Video decoder fails      | Preserve healthy audio and signaling               |
| Audio playback fails     | Preserve healthy video                             |
| Viewer closes            | Preserve authorized media consumers where required |
| Signaling fails          | Evaluate existing media health                     |
| WebRTC transport fails   | Initiate authorized recovery                       |
| TURN becomes unavailable | Attempt supported recovery or report failure       |
| Monitor disconnects      | Stop affected capture safely                       |
| Permission revoked       | Stop affected activity immediately                 |
| Application exits        | Release media resources                            |

Do not terminate unrelated healthy subsystems unnecessarily.

## 24. Windows lifecycle handling

Preserve existing Windows integration.

Handle:

- Windows session lock.
- Windows session unlock.
- Sleep.
- Wake.
- Display resolution changes.
- Monitor disconnection.
- Audio endpoint changes.
- Graphics device loss.
- Application shutdown.
- Role switching.

Requirements:

- Suspend affected capture when session validity cannot be established.
- Do not capture secure Windows interfaces.
- Revalidate affected authorizations after recovery.
- Prevent duplicate native resources.
- Prevent orphaned media processing tasks.
- Preserve normal Windows security behavior.

## 25. Phase 13.11 — Recording pipeline preparation

Prepare the existing media pipeline for Phase 16 recording.

```text
Received WebRTC Media
          |
    Media Processing
          |
    ┌─────┴───────────┐
    |                 |
Live Playback    Recording Consumer
1080p / 720p      Future 480p MP4
```

Requirements:

- Identify the existing recording consumer interface.
- Reuse received media for future recording.
- Keep live playback and recording consumers independent.
- Preserve media timestamps.
- Preserve synchronized audio and video.
- Support independent consumer lifecycle management.
- Avoid duplicate network transmission.
- Prepare independent recording resolution conversion.
- Preserve existing recording functionality where compatible.
- Ensure future recording is unaffected by local playback mute.
- Ensure future recording is unaffected by viewer resizing.

Future recording requirements:

| Component                 | Target                             |
| ------------------------- | ---------------------------------- |
| Recording location        | COM 2 only                         |
| Recording format          | MP4                                |
| Video codec               | H.264                              |
| Audio codec               | AAC                                |
| Recording resolution      | 480p                               |
| Live streaming resolution | Adaptive, preferably 1080p or 720p |
| Recording filename        | COM 1 username                     |
| Recording organization    | Date-wise folders                  |

Do not implement new recording controls, filename changes, recording segmentation or new MP4 generation functionality during Phase 13.

## 26. Media diagnostics and logging

Reuse the existing COM 2 Logs page and tracing infrastructure.

Log:

- Screen capture initialization.
- Screen capture authorization status.
- Screen capture termination.
- Selected video encoder.
- Hardware acceleration availability.
- Software fallback activation.
- Audio capture initialization.
- Audio endpoint changes.
- Audio capture termination.
- WebRTC media negotiation.
- Video track initialization.
- Audio track initialization.
- Effective quality changes.
- Media transport interruption.
- Media recovery.
- Video decoding errors.
- Audio playback errors.
- Media resource cleanup.

Requirements:

- Include timestamps.
- Include severity levels.
- Include sanitized session references.
- Preserve existing log retention policies.
- Avoid excessive per-frame logging.
- Avoid excessive per-audio-packet logging.
- Display actionable error information.

Do not log captured screen content, audio samples, credentials, authentication tokens or private application content.

## 27. Security and privacy requirements

Mandatory requirements:

- Authenticated device connections.
- Explicit screen-sharing authorization.
- Explicit system audio-sharing authorization.
- Encrypted WebRTC media transport.
- Visible screen-sharing indicators.
- Visible audio-sharing indicators.
- Accessible local stop controls.
- Immediate permission revocation.
- Restricted Tauri IPC capabilities.
- Secure native resource management.
- No microphone capture.
- No unauthorized media transmission.
- No automatic cloud uploads.
- No hidden capture.
- No hidden recording.
- No application concealment.
- No meeting-platform detection bypass.
- No screen-sharing exclusion.
- No Windows security bypass.

Permanent device pairing must not substitute for media authorization.

## 28. Performance requirements

Preserve existing approved performance targets.

| Metric                        | Existing target                                     |
| ----------------------------- | --------------------------------------------------- |
| Preferred live streaming      | 1080p / 30 FPS                                      |
| LAN end-to-end media latency  | ≤150 ms                                             |
| Active application CPU        | ≤20% with hardware acceleration, hardware dependent |
| Native idle working set       | ≤50 MB                                              |
| Total idle application memory | ≤150 MB original target                             |
| Future recording resolution   | 480p                                                |

Implementation requirements:

- Prefer hardware acceleration.
- Avoid unnecessary frame copies.
- Avoid unnecessary media transcoding.
- Avoid duplicate capture pipelines.
- Avoid duplicate peer connections.
- Use bounded queues.
- Use asynchronous processing.
- Prevent unnecessary frontend rendering.
- Initialize media resources only when required.
- Release media resources after termination.

Do not silently revise existing performance targets.

Do not treat internet latency as equivalent to LAN latency.

Do not perform extended benchmarking during this phase.

## 29. Cost and infrastructure requirements

| Component             | Requirement                        |
| --------------------- | ---------------------------------- |
| Screen capture        | Native Windows APIs                |
| Audio capture         | Native Windows APIs                |
| Encoding and decoding | Existing supported implementations |
| Signaling             | Existing COM 2 embedded server     |
| Media transport       | Direct WebRTC where possible       |
| NAT traversal         | Existing free STUN configuration   |
| Relay fallback        | Existing TURN configuration        |
| Media storage         | No cloud storage                   |
| Windows signing       | Existing Phase 11 infrastructure   |

Requirements:

- Target zero additional infrastructure cost.
- Do not introduce paid media processing services.
- Do not introduce paid streaming platforms.
- Do not introduce cloud recording services.
- Do not introduce additional mandatory media servers.
- Review third-party codec redistribution requirements.
- Document any external relay limitations.

## 30. Phase 13.12 — Essential functional validation

Use authorized physical Windows computers where available.

| Scenario                      | Expected result                             |
| ----------------------------- | ------------------------------------------- |
| COM 1 screen capture          | Actual authorized display capture           |
| COM 2 live viewer             | Actual received video                       |
| 1080p streaming               | Supported where hardware and network permit |
| 720p streaming                | Supported                                   |
| Adaptive quality              | Actual quality adjustment                   |
| Hardware encoding             | Used where supported                        |
| Software fallback             | Functional where supported                  |
| COM 1 system audio            | Actual received audio                       |
| Microphone capture            | Not initialized                             |
| COM 2 volume control          | Functional                                  |
| COM 2 playback mute           | Functional                                  |
| Audio/video synchronization   | Functional                                  |
| Fullscreen viewer             | Functional                                  |
| Same-LAN media streaming      | Functional                                  |
| Cross-network media streaming | Functional where reachable                  |
| TURN media transport          | Functional where available                  |
| Network interruption          | Authorized recovery                         |
| Intentional disconnection     | Media stopped                               |
| Local permission revocation   | Affected media stopped                      |
| Audio failure                 | Healthy video preserved                     |
| Video failure                 | Healthy audio preserved                     |
| Application shutdown          | Resources released                          |

Requirements:

- Use authorized test content.
- Verify actual screen frames.
- Verify actual system audio.
- Verify simultaneous video and audio transmission.
- Verify actual selected connection type.
- Verify existing pairing functionality remains intact.
- Verify existing role-based UI remains functional.
- Verify existing recording functionality is not broken.
- Record actual validation results.
- Mark unavailable hardware-dependent scenarios as pending.

Do not perform:

- Idle resource sampling.
- Soak testing.
- Eight-hour endurance testing.
- Repetitive performance benchmarking.
- Unnecessary full application regression testing.

## 31. Essential build checks

Execute existing script equivalents where required.

Frontend:

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

Rust:

```bash
cargo fmt --all -- --check
cargo check --workspace
```

Requirements:

- Resolve compilation errors.
- Resolve relevant lint failures.
- Run relevant existing media-related regression tests.
- Preserve dependency lockfiles.
- Do not suppress errors without documented justification.
- Do not fabricate successful validation results.

## 32. Phase 13.13 — Signed development build

Reuse the signing infrastructure implemented during Phase 11.

Expected build command:

```powershell
.\scripts\build-signed.ps1
```

Requirements:

- Reuse the existing development signing certificate.
- Do not regenerate the certificate unnecessarily.
- Generate the actual Windows x64 application executable.
- Generate the NSIS EXE installer.
- Generate the MSI installer.
- Sign application binaries.
- Sign final installers.
- Verify Authenticode signatures.
- Generate SHA-256 checksums.
- Record actual artifact paths.
- Record actual artifact sizes.
- Preserve existing application identifiers.
- Preserve installer upgrade compatibility.
- Preserve existing application data.
- Do not silently fall back to unsigned installers.
- Do not publish production releases.

## 33. Documentation requirements

Create or update necessary documentation.

```text
docs/
├── PHASE_13_REPORT.md
├── PHASE_13_MEDIA_REPORT.md
├── PHASE_14_READINESS.md
├── MEDIA_PIPELINE.md
├── ARCHITECTURE.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Reuse and consolidate existing documentation where appropriate.

Each implementation report must include:

- Implemented functionality.
- Reused existing modules.
- Newly added modules.
- Modified files.
- Dependencies added or removed.
- Implementation decisions.
- Actual validation results.
- Known limitations.
- Remaining blockers.

## 34. Final acceptance criteria

### Screen capture

- [ ] Existing screen capture implementation reviewed.
- [ ] Actual authorized COM 1 screen capture.
- [ ] Supported display selection.
- [ ] Display configuration handling.
- [ ] Visible screen-sharing status.
- [ ] Local permission revocation.
- [ ] Native resource cleanup.

### Video processing

- [ ] Actual H.264 encoding.
- [ ] Hardware acceleration detection.
- [ ] Supported software fallback.
- [ ] Actual video decoding.
- [ ] 1080p streaming where supported.
- [ ] 720p streaming.
- [ ] Adaptive bitrate.
- [ ] Adaptive resolution.
- [ ] Adaptive frame rate.

### System audio

- [ ] Actual WASAPI loopback capture.
- [ ] Actual Opus encoding.
- [ ] Actual COM 2 audio playback.
- [ ] Volume control.
- [ ] Playback mute and unmute.
- [ ] Audio endpoint recovery.
- [ ] No microphone capture.
- [ ] Audio resource cleanup.

### Media transport

- [ ] Existing WebRTC connection reused.
- [ ] Single peer connection.
- [ ] Actual video track.
- [ ] Actual audio track.
- [ ] Existing data channel preserved.
- [ ] Direct LAN media transmission.
- [ ] Cross-network media transmission.
- [ ] TURN media transport where available.
- [ ] Encrypted media transport.

### COM 2 viewer

- [ ] Actual live screen playback.
- [ ] Actual connected username.
- [ ] Actual streaming quality information.
- [ ] Actual connection type.
- [ ] Fullscreen playback.
- [ ] Loading and error states.
- [ ] No production media mocks.

### Media lifecycle

- [ ] Independent screen and audio lifecycle.
- [ ] Audio and video synchronization.
- [ ] Unexpected interruption recovery.
- [ ] Intentional disconnection handling.
- [ ] Permission revocation handling.
- [ ] Failure isolation.
- [ ] Resource cleanup.

### Recording preparation

- [ ] Existing recording consumer reviewed.
- [ ] Shared received media pipeline.
- [ ] Independent playback and recording consumers.
- [ ] Consistent media timestamps.
- [ ] Future 480p recording compatibility.
- [ ] No duplicate media transmission.

### Development readiness

- [ ] Existing functionality preserved.
- [ ] Essential functional validation completed.
- [ ] Signed EXE installer generated.
- [ ] Signed MSI installer generated.
- [ ] Signatures verified.
- [ ] Checksums generated.
- [ ] Phase 13 report completed.
- [ ] Phase 14 readiness report completed.

## 35. Final Phase 13 report

Provide a concise final report containing:

### Project information

- Application name.
- Current application version.
- Git branch.
- Git commit.
- Existing architecture.

### Implementation

- Completed screen capture functionality.
- Completed system audio functionality.
- Completed media transport functionality.
- Completed COM 2 viewer functionality.
- Existing modules reused.
- Newly added modules.
- Modified files.
- Dependencies added or removed.

### Media information

- Supported capture sources.
- Effective streaming resolution.
- Effective frame rate.
- Video encoding implementation.
- Hardware acceleration status.
- Software fallback status.
- Audio capture implementation.
- Audio encoding implementation.
- Audio playback status.
- Audio and video synchronization status.
- Actual connection types tested.
- Media recovery status.

### Recording preparation

- Existing recording consumer status.
- Shared media pipeline status.
- Future 480p recording compatibility.
- Required Phase 16 changes.

### Distribution

- Application executable path.
- NSIS installer path.
- MSI installer path.
- Actual artifact sizes.
- Signing status.
- SHA-256 checksums.

### Remaining issues

- Unverified media capabilities.
- Hardware-dependent limitations.
- Network-dependent limitations.
- Existing implementation defects.
- Required user approvals.
- Phase 14 blockers.

## 36. Phase 13 readiness classification

Select exactly one final status:

```text
READY FOR PHASE 14

PARTIALLY READY — ACTION REQUIRED

BLOCKED — MEDIA PREREQUISITES REQUIRED
```

### READY FOR PHASE 14

Use only when:

- Actual COM 1 screen streaming is functional.
- Actual COM 1 system audio streaming is functional.
- COM 2 live playback is functional.
- Required WebRTC media transport is functional.
- Required media authorization controls are enforced.
- Media lifecycle management is functional.
- Signed development installers are generated.
- No critical media blockers remain.

### PARTIALLY READY — ACTION REQUIRED

Use when:

- Core media functionality is substantially complete.
- Physical two-device validation remains pending.
- Some hardware capabilities remain unverified.
- Cross-network media validation remains pending.
- TURN media transport remains unverified.
- Other noncritical requirements remain incomplete.

### BLOCKED — MEDIA PREREQUISITES REQUIRED

Use when:

- Screen capture fails.
- Required system audio capture fails.
- Video encoding or decoding fails.
- WebRTC media transmission fails.
- Required media authorization controls fail.
- Critical resource lifecycle defects remain.
- Required build or signing infrastructure fails.

Do not fabricate readiness.

## 37. Out-of-scope requirements

Do not implement during Phase 13:

- Full Chat & Suggestions functionality.
- COM 2 full-screen transmission to COM 1.
- New remote mouse and keyboard control.
- New 480p MP4 recording functionality.
- Username-based recording filenames.
- Date-wise recording storage changes.
- New recording segmentation.
- New media management functionality.
- Mandatory five-day update policy.
- Major architectural changes.
- Unnecessary dependency upgrades.
- Paid media infrastructure.
- Production release publication.
- Extended performance testing.

## 38. Final execution instructions

- Continue from the verified Phase 12 codebase.
- Preserve the existing architecture.
- Preserve existing working functionality.
- Reuse existing signed build infrastructure.
- Review the existing media pipeline.
- Reuse existing Windows screen capture functionality.
- Implement authorized COM 1 screen streaming.
- Implement authorized COM 1 system audio streaming.
- Reuse H.264 video encoding.
- Reuse Opus audio encoding.
- Reuse the existing WebRTC peer connection.
- Implement COM 2 live screen playback.
- Implement COM 2 audio playback.
- Implement adaptive streaming quality.
- Maintain audio and video synchronization.
- Implement independent media lifecycle management.
- Integrate authorized network recovery.
- Prepare the shared media pipeline for Phase 16 recording.
- Perform essential functional validation.
- Generate signed Windows development installers.
- Complete Phase 13 documentation.
- Generate the Phase 14 readiness report.
- Do not proceed to Phase 14 automatically.
- Do not publish a production release without approval.

**Start DualConnect Phase 13 development now. Complete COM 1 screen streaming, system audio streaming, COM 2 live playback and shared media pipeline preparation before proceeding to Phase 14.**
