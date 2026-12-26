# DualConnect — Phase 6: COM 1 → COM 2 Audio Streaming

## 1. Objective

- Act as a Senior Rust Developer, Windows Native Audio Engineer, WebRTC Engineer and React TypeScript Developer.
- Continue development of the existing DualConnect application.
- Implement actual authorized audio capture on COM 1.
- Implement real-time audio transmission from COM 1 to COM 2.
- Implement audio playback on COM 2.
- Synchronize incoming audio with the existing COM 1 video stream.
- Preserve simultaneous bidirectional video streaming.
- Preserve the lightweight COM 1 architecture.
- Keep advanced audio management on COM 2.
- Follow the feature-first development approach.
- Do not implement Phase 7 or subsequent phases.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branch strategy:

```text
main
develop
feature/phase-6-audio-streaming
```

Requirements:

- Inspect existing repository status.
- Verify Phase 5 implementation.
- Continue from the verified Phase 5 integration commit.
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
docs/PHASE_5_REPORT.md
docs/PHASE_6_READINESS.md
docs/BIDIRECTIONAL_MEDIA_ARCHITECTURE.md
docs/MEDIA_PIPELINE.md
docs/WEBRTC_ARCHITECTURE.md
docs/CONTROL_PROTOCOL.md
docs/SECURITY_DESIGN.md
docs/KNOWN_LIMITATIONS.md
```

Verify:

- Authenticated LAN connection.
- Secure device pairing.
- Existing control protocol.
- Bidirectional WebRTC video streaming.
- COM 1 screen capture.
- COM 2 application window capture.
- Independent video stream lifecycle.
- Existing media authorization architecture.
- Existing audio UI and mock services.
- Existing viewer implementation.
- Network interruption and recovery.
- Resource cleanup.

Reuse completed functionality.

Resolve essential prerequisites before implementing actual audio streaming.

## 4. Technology stack

Preserve the existing stack.

| Layer             | Technology                             |
| ----------------- | -------------------------------------- |
| Desktop framework | Tauri 2                                |
| Frontend          | React + TypeScript                     |
| UI                | Material UI                            |
| State management  | Zustand                                |
| Native backend    | Rust                                   |
| Async runtime     | Tokio                                  |
| Windows APIs      | windows-rs                             |
| Audio capture     | WASAPI                                 |
| Audio encoding    | Opus                                   |
| Media transport   | Existing WebRTC implementation         |
| Media encryption  | DTLS-SRTP                              |
| Signaling         | Existing authenticated control channel |
| Audio playback    | WebView2 or compatible native playback |

Evaluate maintained Rust libraries for:

- WASAPI integration.
- Opus encoding.
- Audio resampling.
- Audio buffering.
- Audio device management.

Prefer existing dependencies and native Windows APIs.

Do not introduce unnecessary audio frameworks, external servers or cloud services.

## 5. Phase 6 development roadmap

| Step | Feature                               |
| ---- | ------------------------------------- |
| 6.1  | Native audio foundation               |
| 6.2  | Audio device and source selection     |
| 6.3  | Local audio authorization             |
| 6.4  | WASAPI audio capture                  |
| 6.5  | Audio processing and Opus encoding    |
| 6.6  | WebRTC audio transmission             |
| 6.7  | COM 2 audio decoding and playback     |
| 6.8  | Audio and video synchronization       |
| 6.9  | Audio controls and quality management |
| 6.10 | Audio lifecycle and recovery          |
| 6.11 | UI integration and resource cleanup   |
| 6.12 | Functional validation and closure     |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Complete media architecture

```text
COM 1                              COM 2
Primary Client                     Management Console

Screen Capture
      |
Video Encoder
      |
      |======= Video Stream A ========> Video Viewer
      |
Audio Capture
      |
Opus Encoder
      |
      |======= Audio Stream ==========> Audio Playback
      |
Video Viewer <======= Video Stream B == Window Capture
                                             |
                                        Video Encoder

       Authenticated Control Channel
      <================================>
```

Supported media directions:

| Stream  | Source                   | Destination |
| ------- | ------------------------ | ----------- |
| Video A | COM 1 screen             | COM 2       |
| Video B | COM 2 application window | COM 1       |
| Audio A | COM 1 authorized audio   | COM 2       |

Requirements:

- Maintain independent video and audio tracks.
- Preserve bidirectional video streaming.
- Support simultaneous audio and video transmission.
- Keep audio authorization independent from video authorization.
- Keep audio lifecycle independent from video lifecycle.
- Use the existing authenticated device session.
- Do not implement COM 2 to COM 1 audio streaming.
- Do not implement microphone capture.
- Do not implement recording during Phase 6.

## 7. Phase 6.1 — Native audio foundation

Implement the audio infrastructure inside the existing audio crate.

Requirements:

- Initialize audio modules only when authorized audio sharing starts.
- Use asynchronous audio processing.
- Use event-driven WASAPI capture where supported.
- Maintain bounded audio buffers.
- Support cancellation.
- Support independent audio lifecycle management.
- Implement structured audio errors.
- Preserve audio timestamps.
- Avoid blocking the React UI thread.
- Avoid transferring raw audio samples through JSON IPC.
- Preserve existing Rust workspace boundaries.

Suggested audio states:

```typescript
type AudioStreamStatus =
  | "unavailable"
  | "disabled"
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

Rust must remain authoritative for actual audio capture and transmission state.

## 8. Phase 6.2 — Audio source selection

Support three audio source modes on COM 1.

| Source               | Description                                                 |
| -------------------- | ----------------------------------------------------------- |
| Disabled             | No audio capture                                            |
| Selected application | Audio from an explicitly selected supported application     |
| System audio         | Audio from an explicitly selected Windows playback endpoint |

Default audio source: Disabled.

Requirements:

- Display available audio source modes.
- Detect supported capture capabilities.
- Display available playback endpoints.
- Allow local source selection.
- Display selected audio source.
- Display unsupported source modes.
- Handle source selection cancellation.
- Handle unavailable audio devices.
- Handle device disconnection.
- Handle application closure.
- Handle default playback-device changes.
- Require fresh authorization when changing sources.

Do not automatically select system audio.

Do not silently expand application-specific audio capture into system-wide audio capture.

## 9. Windows compatibility

Support:

- Windows 10 22H2 x64.
- Supported Windows 11 x64 releases.

Requirements:

- Detect Windows version and build.
- Detect WASAPI loopback availability.
- Detect application-specific process loopback availability.
- Verify API support at runtime.
- Disable unsupported options gracefully.
- Display clear compatibility messages.

Application-specific process loopback capture requires supported Windows builds, generally build 20348 or later.

Windows 10 22H2 build 19045 does not support this process-loopback API.

For unsupported environments:

- Display application-specific capture as unavailable.
- Offer system audio only as a separately authorized alternative.
- Never automatically switch to system audio.
- Do not install virtual audio drivers as a workaround.
- Do not bypass Windows audio or privacy restrictions.

## 10. Phase 6.3 — Local audio authorization

Before starting audio capture, display:

- Connected COM 2 device name.
- Selected audio source.
- Explanation of the audio-sharing activity.
- Start Audio Sharing.
- Cancel.

Requirements:

- Require an authenticated device session.
- Require explicit local COM 1 authorization.
- Scope authorization to the selected audio source.
- Scope authorization to the current session.
- Keep audio and screen-sharing permissions independent.
- Display a visible audio-sharing indicator.
- Keep Stop Audio Sharing accessible.
- Allow immediate local authorization revocation.
- Require fresh authorization when changing sources.
- Do not persist audio consent across application restarts.
- Do not treat trusted-device status as audio authorization.
- Do not treat screen-sharing consent as audio authorization.
- Do not treat audio-sharing consent as recording authorization.

For conversations, meetings or third-party audio, require appropriate permission from the participants and applicable organizational policies before transmission.

COM 2 cannot override COM 1 local audio permissions.

## 11. Phase 6.4 — WASAPI system audio capture

Implement Windows system playback loopback capture using WASAPI.

Requirements:

- Capture audio from the explicitly authorized playback endpoint.
- Initialize the appropriate Windows audio client.
- Use shared-mode loopback capture where supported.
- Prefer event-driven capture.
- Read audio buffers asynchronously.
- Detect actual sample format.
- Detect actual sample rate.
- Detect actual channel count.
- Handle silent audio packets.
- Handle discontinuities.
- Preserve audio timing information.
- Handle endpoint invalidation.
- Handle playback-device removal.
- Handle audio-service interruptions.
- Release audio resources when sharing stops.

Do not capture microphone input.

Do not silently switch to a different playback endpoint.

Do not bypass protected audio restrictions.

## 12. Application-specific audio capture

Implement application-specific process loopback capture only on supported Windows environments.

Requirements:

- Allow explicit local application selection.
- Validate the selected application identity.
- Use supported Windows process-loopback APIs.
- Scope capture to the selected process or authorized process tree.
- Clearly communicate the scope of capture.
- Handle application closure.
- Handle process termination.
- Handle application restart.
- Handle unavailable audio sessions.
- Handle unsupported applications.
- Stop capture when the authorized source is no longer valid.

Do not capture unrelated processes.

Do not automatically authorize a newly started process.

Do not inject code into third-party applications.

Do not hook private application audio APIs.

Do not bypass application privacy or meeting-platform restrictions.

## 13. Phase 6.5 — Audio processing pipeline

Implement a reusable native audio-processing pipeline.

```text
Authorized Audio Source
          |
          v
WASAPI Loopback Capture
          |
          v
PCM Audio Frames
          |
          v
Sample Format Conversion
          |
          v
Resampling / Channel Conversion
          |
          v
Bounded Audio Buffer
          |
          v
Opus Encoder
          |
          v
WebRTC Audio Track
```

Requirements:

- Convert supported native PCM formats.
- Resample audio when required.
- Preserve channel information.
- Maintain accurate timestamps.
- Avoid unnecessary audio copies.
- Reuse compatible audio buffers.
- Handle silence efficiently.
- Prevent audio clipping during conversion.
- Prevent unbounded buffering.
- Handle discontinuities safely.
- Keep audio processing outside the React UI thread.

Do not introduce unnecessary audio effects or AI processing.

## 14. Default audio configuration

Use the following initial engineering configuration:

| Setting         | Default                   |
| --------------- | ------------------------- |
| Codec           | Opus                      |
| Sample rate     | 48 kHz                    |
| Channels        | Stereo                    |
| Frame duration  | 20 ms                     |
| Initial bitrate | 128 kbps                  |
| Capture mode    | WASAPI loopback           |
| Audio source    | Disabled until authorized |
| Playback volume | 100%                      |
| Recording       | Disabled                  |

Validate actual source and encoder capabilities.

Support mono where appropriate.

Treat bitrate and frame duration as initial defaults rather than mandatory values for every source.

## 15. Opus encoding

Implement audio encoding using a maintained Opus implementation.

Requirements:

- Encode compatible PCM audio.
- Support 48 kHz output.
- Support mono and stereo.
- Support configurable bitrate.
- Support valid frame durations.
- Maintain correct RTP timestamps.
- Support variable bitrate where appropriate.
- Support packet-loss resilience.
- Support in-band forward error correction where negotiated.
- Handle encoder initialization failures.
- Handle encoding errors.
- Release encoder resources when audio sharing stops.

Review dependency licenses before introducing additional native codec libraries.

Do not implement custom audio codecs.

## 16. Phase 6.6 — WebRTC audio transmission

Extend the existing WebRTC implementation.

Preferred architecture:

```text
Existing WebRTC Peer Connection
              |
              ├── Video Track A: COM 1 → COM 2
              |
              ├── Video Track B: COM 2 → COM 1
              |
              └── Audio Track A: COM 1 → COM 2
```

Requirements:

- Reuse existing authenticated signaling.
- Add an independent outgoing audio track on COM 1.
- Add an independent incoming audio track on COM 2.
- Negotiate Opus support.
- Support RTP audio transmission.
- Support RTCP feedback.
- Preserve DTLS-SRTP encryption.
- Bind audio negotiation to the authenticated session.
- Support adding and removing the audio track.
- Support renegotiation.
- Handle audio negotiation failures.
- Preserve existing video tracks during audio changes.
- Support independent audio cancellation.

Prefer reusing the existing peer connection.

If the current implementation requires a separate audio peer connection, document the technical reason.

Do not introduce unnecessary media connections.

## 17. Audio signaling protocol

Extend the existing authenticated control protocol.

Suggested message categories:

```text
AudioShareRequest
AudioShareAuthorized
AudioShareRejected
AudioStreamOffer
AudioStreamAnswer
AudioStreamStarted
AudioStreamStopped
AudioStreamInterrupted
AudioStreamError
AudioSourceUnavailable
AudioAuthorizationRevoked
AudioQualityRequest
AudioQualityResponse
```

Requirements:

- Include session identifiers.
- Include stream identifiers.
- Validate peer identity.
- Validate sender role.
- Validate authorization.
- Validate payloads.
- Reject unauthorized signaling.
- Reject expired sessions.
- Prevent duplicate audio initialization.
- Preserve protocol version compatibility.
- Reuse existing media signaling messages where practical.

Do not transmit raw audio samples through the control channel.

## 18. Phase 6.7 — COM 2 audio reception and playback

Implement actual incoming audio playback on COM 2.

Preferred approach:

- Reuse the existing WebView2 WebRTC receiver where compatible.
- Use native audio playback only when required by the existing media architecture.
- Avoid duplicate decoding and playback pipelines.

Requirements:

- Receive the authorized incoming audio track.
- Negotiate supported audio codecs.
- Decode Opus audio.
- Support continuous playback.
- Handle packet loss.
- Handle network jitter.
- Handle silent audio.
- Handle interrupted streams.
- Handle audio device changes.
- Handle playback initialization failures.
- Handle audio stream termination.
- Release playback resources when no longer required.

Do not transfer individual PCM samples through JSON IPC.

Do not implement microphone monitoring.

## 19. Audio playback controls

Implement COM 2 playback controls.

Features:

- Volume slider.
- Mute.
- Unmute.
- Audio availability indicator.
- Incoming audio activity indicator.
- Playback-device selection where supported.
- Audio error status.

Volume range:

```text
0% to 100%
```

Requirements:

- Apply volume changes locally on COM 2.
- Do not modify COM 1 system volume.
- Do not modify COM 1 application volume.
- Do not modify Windows global volume unnecessarily.
- Preserve local playback preferences.
- Keep mute state independent from capture authorization.
- Keep playback volume independent from transmitted audio quality.

Muting playback must not be presented as stopping audio capture.

Provide a separate Stop Audio Sharing workflow requiring the source device to stop transmission.

## 20. Phase 6.8 — Audio and video synchronization

Synchronize COM 1 audio with the existing COM 1 video stream.

Requirements:

- Use compatible media timing references.
- Preserve source timestamps.
- Maintain correct RTP clock rates.
- Reuse WebRTC synchronization mechanisms.
- Support audio and video synchronization through appropriate RTCP timing.
- Handle independent audio and video startup.
- Handle audio interruptions.
- Handle video interruptions.
- Handle clock drift.
- Avoid continuously growing playback buffers.
- Avoid unnecessary additional synchronization layers.

The COM 2 outgoing video stream must remain independent of COM 1 audio synchronization.

Do not claim perfect synchronization without actual functional verification.

## 21. Audio buffering and latency

Implement appropriate audio buffering.

Requirements:

- Prefer existing WebRTC jitter-buffer functionality.
- Maintain bounded capture buffers.
- Maintain bounded encoding queues.
- Avoid duplicate jitter buffers.
- Prevent stale audio accumulation.
- Handle packet loss gracefully.
- Handle temporary network degradation.
- Recover from buffer underruns.
- Preserve responsive playback.

Prioritize intelligible and stable audio over unnecessarily aggressive latency settings.

Existing LAN latency target remains an engineering target, not a verified result.

## 22. Phase 6.9 — Audio quality management

Implement audio quality settings on COM 2.

Suggested profiles:

| Profile      | Channels | Initial bitrate |
| ------------ | -------- | --------------: |
| Performance  | Mono     |         48 kbps |
| Balanced     | Stereo   |         96 kbps |
| High quality | Stereo   |        128 kbps |

Requirements:

- Support compatible bitrate configuration.
- Support supported channel configurations.
- Display requested audio quality.
- Display effective audio quality.
- Validate encoder capabilities.
- Support runtime bitrate changes where available.
- Preserve source authorization.
- Avoid unnecessary stream restarts.
- Support adaptive bitrate where appropriate.
- Preserve audio intelligibility during network degradation.

Quality changes must not change or broaden the authorized audio source.

## 23. Audio and video independence

Support the following scenarios:

| COM 1 video | COM 1 audio | COM 2 video | Expected behavior           |
| ----------- | ----------- | ----------- | --------------------------- |
| Off         | Off         | Off         | Connected without media     |
| On          | Off         | Off         | COM 1 video only            |
| Off         | On          | Off         | Authorized audio only       |
| On          | On          | Off         | COM 1 audio and video       |
| Off         | Off         | On          | COM 2 video only            |
| On          | Off         | On          | Bidirectional video         |
| Off         | On          | On          | COM 1 audio and COM 2 video |
| On          | On          | On          | All three media tracks      |

Requirements:

- Starting audio must not stop existing video streams.
- Stopping audio must not stop existing video streams.
- Stopping one video stream must not automatically stop authorized audio.
- Audio failure must not terminate healthy video streams.
- Video failure must not terminate healthy authorized audio.
- Viewer closure must not automatically revoke unrelated audio permissions.
- Session disconnection must stop all media tracks.

Maintain independent cancellation tokens and resource ownership.

## 24. COM 1 lightweight client integration

Update the existing COM 1 interface.

```text
┌──────────────────────────────────────────────────────┐
│ DualConnect      COM 1       Connected               │
├──────────────────────────────────────────────────────┤
│                                                      │
│                Connected to COM 2                    │
│                                                      │
│  Screen Sharing          Active          [ Stop ]   │
│  Audio Sharing           Active          [ Stop ]   │
│  Audio Source            Selected Application       │
│  Incoming COM 2 Window   Available                  │
│  Recording               Not Available              │
│                                                      │
│              [ Change Audio Source ]                 │
│              [ Open COM 2 Viewer ]                   │
│              [ Stop All Sharing ]                    │
│                   [ Disconnect ]                     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

Implement:

- Actual audio-sharing status.
- Selected audio source.
- Audio source selection.
- Start Audio Sharing.
- Stop Audio Sharing.
- Change Audio Source.
- Visible audio-sharing indicator.
- Audio availability status.
- Audio authorization dialog.
- Audio error messages.

Requirements:

- Preserve the minimal interface.
- Do not add a management sidebar.
- Do not add advanced audio-processing controls.
- Do not add advanced performance charts.
- Keep local authorization controls accessible.
- Do not initialize a recording engine.

## 25. COM 2 dashboard integration

Replace mock audio indicators with actual incoming audio information.

Display:

- Audio stream availability.
- Audio playback status.
- Actual incoming audio activity.
- Playback volume.
- Mute state.
- Audio source label where authorized.
- Effective audio bitrate where available.
- Audio quality.
- Audio interruption status.
- Audio errors.

Suggested dashboard presentation:

```text
┌──────────────────────────────────────────────────────┐
│ Incoming COM 1 Screen                               │
│                                                      │
│                   Live Video                         │
│                                                      │
├──────────────────────────────────────────────────────┤
│ Audio: Active      Activity: ▂▄▆▃▅                  │
│ Volume:  [──────────────●───] 80%                    │
│ [ Mute ]            Quality: Balanced               │
└──────────────────────────────────────────────────────┘
```

Use actual audio activity measurements where available.

Do not display animated fake activity indicators as live audio measurements.

## 26. COM 2 Media page integration

Extend the existing Media page.

Sections:

- Incoming COM 1 video.
- Incoming COM 1 audio.
- Outgoing COM 2 application window.
- Incoming video quality.
- Outgoing video quality.
- Audio playback controls.
- Audio quality settings.
- Media connection status.

Audio controls:

- Playback volume.
- Mute and unmute.
- Audio quality profile.
- Request audio sharing.
- Request audio source change.
- Request audio sharing stop.
- Audio device selection where supported.

Requests affecting COM 1 capture must respect local COM 1 authorization.

COM 2 may request a source change, but COM 1 must explicitly select and authorize the new source.

## 27. Audio activity indicator

Implement a lightweight audio activity indicator.

Requirements:

- Use actual audio signal measurements.
- Calculate suitable peak or RMS levels.
- Avoid exposing raw audio samples through IPC.
- Limit UI update frequency.
- Stop unnecessary activity updates when the relevant page is not visible.
- Display silent state accurately.
- Display unavailable state accurately.
- Do not record audio for activity measurement.

Reuse existing WebRTC statistics or native audio measurements where appropriate.

Do not introduce a heavy audio visualization framework.

## 28. Phase 6.10 — Audio lifecycle

Implement the complete audio lifecycle.

```text
Authenticated Connection
           |
           v
Local Audio Source Selection
           |
           v
Explicit Audio Authorization
           |
           v
Initialize WASAPI Capture
           |
           v
Initialize Opus Encoder
           |
           v
Negotiate Audio Track
           |
           v
Transmit Audio
           |
           v
COM 2 Playback
           |
           v
Stop / Interrupt / Revoke
           |
           v
Release Audio Resources
```

Requirements:

- Prevent duplicate audio initialization.
- Prevent multiple capture sessions for the same audio source.
- Support cancellation during initialization.
- Support immediate local stop.
- Support graceful audio-track shutdown.
- Preserve healthy video tracks when audio stops.
- Preserve authenticated connection when audio stops.
- Do not automatically start audio after pairing.
- Do not automatically start audio after application restart.

## 29. Viewer pause and close behavior

Audio playback must remain independently manageable.

When COM 2 pauses video playback:

- Preserve the authenticated connection.
- Preserve authorized audio unless the user also pauses or mutes audio.
- Display the actual audio state.

When COM 2 closes the viewer:

- Preserve audio playback through the management console if explicitly enabled.
- Keep playback controls accessible.
- Suspend unnecessary audio delivery when no authorized consumer remains.
- Display actual audio-sharing status on COM 1.

When the viewer reopens:

- Verify session validity.
- Verify audio authorization.
- Reuse the existing audio track where appropriate.
- Prevent duplicate playback.

Prepare the lifecycle for future authorized recording consumers.

Do not implement recording during Phase 6.

## 30. Network interruption and recovery

Reuse the existing Phase 3, Phase 4 and Phase 5 recovery architecture.

Requirements:

- Detect audio transport interruption.
- Display interrupted status.
- Suspend capture and transmission when session validity cannot be established.
- Preserve the existing 60-second reconnection timeout.
- Verify authenticated peer identity after reconnecting.
- Revalidate audio authorization.
- Renegotiate the audio track where required.
- Resume only when authorization remains valid.
- Request fresh local authorization when necessary.
- Handle network adapter changes.
- Handle changed IP addresses.
- Handle sleep and wake.
- Release audio resources after reconnect timeout.
- Do not reconnect after intentional disconnection.
- Do not resume revoked audio streams.

Preserve healthy media tracks when audio fails independently.

## 31. Audio device and source recovery

Handle:

- Selected application closed.
- Selected application stopped producing audio.
- Playback endpoint disconnected.
- Default playback endpoint changed.
- Windows audio service interrupted.
- Audio capture client invalidated.
- Unsupported audio format.
- Encoder failure.
- Playback device unavailable.
- Audio decoder failure.

Expected behavior:

- Stop or suspend the affected audio pipeline safely.
- Preserve healthy video streams.
- Preserve the authenticated connection.
- Display actionable error messages.
- Offer Retry or Select Source.
- Require fresh authorization for a different source.
- Never silently switch to broader audio capture.

## 32. Native IPC integration

Extend existing typed Tauri IPC contracts.

Suggested commands:

```text
get_audio_capture_capabilities
get_available_audio_sources
get_available_playback_devices
select_audio_source
get_selected_audio_source
start_audio_sharing
stop_audio_sharing
get_audio_stream_status
set_audio_playback_volume
set_audio_playback_muted
request_audio_quality
get_audio_statistics
```

Suggested native events:

```text
audio-source-selected
audio-authorization-changed
audio-stream-starting
audio-stream-started
audio-stream-stopped
audio-stream-interrupted
audio-stream-error
audio-source-unavailable
audio-device-changed
audio-quality-changed
audio-activity-updated
```

Requirements:

- Validate all IPC inputs.
- Include relevant session and stream identifiers.
- Keep Rust authoritative for capture and transmission state.
- Use event-driven updates.
- Clean up frontend event subscriptions.
- Preserve least-privilege Tauri capabilities.
- Do not expose unrestricted audio capture commands.
- Do not transfer raw PCM samples through IPC.

Adapt command and event names to existing service contracts.

## 33. Mock service replacement

Replace only relevant mock services.

```text
ConnectionService       → Existing Native Implementation
ScreenCaptureService    → Existing Native Implementation
WindowCaptureService    → Existing Native Implementation
BidirectionalMedia      → Existing Native Implementation

AudioCaptureService     → Actual Native Implementation
AudioStreamService      → Actual WebRTC Audio
AudioPlaybackService    → Actual Playback
AudioQualityService     → Actual Implementation

RecordingService        → Mock / Unavailable
RemoteMetricsService    → Mock / Unavailable
RemoteLogService        → Mock / Unavailable
```

Preserve deterministic mocks for automated tests.

Do not silently substitute simulated audio when actual audio capture or playback fails.

## 34. Phase 6.11 — Resource management

Release:

- WASAPI audio clients.
- Audio capture buffers.
- Audio device references.
- Audio processing resources.
- Opus encoder resources.
- Audio decoder resources.
- Audio queues.
- WebRTC audio tracks.
- Playback resources.
- Event subscriptions.
- Cancellation tokens.
- Background tasks.

Requirements:

- Release audio resources after Stop Audio Sharing.
- Release audio resources after authorization revocation.
- Release audio resources after Disconnect.
- Release audio resources after application exit.
- Release audio resources after role changes.
- Release audio resources after unrecoverable errors.
- Preserve healthy video resources when only audio stops.
- Avoid orphaned audio-processing tasks.
- Avoid unnecessary background audio capture.
- Avoid unbounded audio buffering.
- Keep recording modules uninitialized.

## 35. Security and privacy

Mandatory requirements:

- Authenticated device connection.
- Encrypted audio transport.
- Explicit local audio authorization.
- Source-specific authorization.
- Session-scoped consent.
- Visible audio-sharing indicators.
- Accessible local stop controls.
- Appropriate participant permission for shared conversations.
- Independent audio authorization revocation.
- Respect protected-content restrictions.
- Respect Windows privacy restrictions.
- No unauthorized audio capture.
- No hidden audio capture.
- No microphone capture.
- No application injection.
- No application concealment.
- No bypass of meeting-platform restrictions.
- No cloud transmission.
- No automatic recording.
- No persistence of captured audio.
- No captured audio content in diagnostic logs.

COM 2 must never override COM 1 local audio permissions.

## 36. Error handling

| Error                         | Expected behavior                         |
| ----------------------------- | ----------------------------------------- |
| WASAPI unavailable            | Display compatibility error               |
| Process loopback unsupported  | Disable application-specific capture      |
| Source selection canceled     | Preserve previous safe state              |
| Authorization denied          | Do not initialize capture                 |
| Selected application closed   | Stop affected audio stream                |
| Playback device disconnected  | Suspend or stop affected audio            |
| Audio format unsupported      | Use supported conversion or display error |
| Encoder initialization failed | Release resources and display error       |
| Audio negotiation failed      | Retry or stop audio safely                |
| Decoder failed                | Display playback error                    |
| Playback device unavailable   | Offer supported device selection          |
| Network interrupted           | Attempt authorized recovery               |
| Audio stream failed           | Preserve healthy video streams            |
| Authorization revoked         | Immediately stop affected capture         |
| Session disconnected          | Stop all media tracks                     |

Use structured errors and actionable messages.

Do not expose sensitive information or captured audio content.

## 37. Suggested project organization

Adapt the existing Cargo workspace.

```text
crates/
├── audio/
│   └── src/
│       ├── capture/
│       ├── wasapi/
│       ├── sources/
│       ├── devices/
│       ├── processing/
│       ├── resampling/
│       ├── encoding/
│       ├── playback/
│       └── lifecycle/
├── media/
│   └── src/
│       ├── webrtc/
│       ├── streams/
│       ├── synchronization/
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
│       ├── audio/
│       │   ├── AudioSourceSelector.tsx
│       │   ├── AudioAuthorizationDialog.tsx
│       │   ├── AudioPlaybackControls.tsx
│       │   ├── AudioActivityIndicator.tsx
│       │   └── AudioQualitySettings.tsx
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

## 38. Lightweight implementation requirements

- Initialize audio capture only when required.
- Prefer event-driven WASAPI capture.
- Avoid unnecessary audio copies.
- Reuse compatible audio buffers.
- Use bounded queues.
- Reuse existing WebRTC infrastructure.
- Avoid duplicate audio encoders.
- Avoid duplicate audio decoders.
- Avoid duplicate playback.
- Avoid unnecessary React re-renders.
- Preserve role-based lazy loading.
- Avoid unnecessary background polling.
- Collect detailed audio statistics on demand.
- Release inactive resources.
- Keep COM 1 management functionality minimal.

Do not perform extended performance benchmarking during Phase 6.

## 39. Feature-first validation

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

## 40. Automated tests

Add relevant tests covering:

- Audio capability detection.
- Unsupported Windows configurations.
- Audio source selection.
- Audio source authorization.
- Source selection cancellation.
- Unauthorized capture prevention.
- Audio state transitions.
- Duplicate audio initialization prevention.
- Audio format conversion.
- Audio resampling.
- Bounded audio queues.
- Invalid quality configuration.
- Audio signaling validation.
- Audio playback volume.
- Mute and unmute.
- Audio and video lifecycle independence.
- Audio source closure.
- Audio device invalidation.
- Audio authorization revocation.
- Reconnection.
- Resource cleanup.

Preserve existing frontend and Rust tests.

Use deterministic mocks where actual audio hardware is unavailable.

## 41. Phase 6.12 — Actual functional validation

Use two authorized Windows computers connected to the same LAN where available.

Use self-generated test tones, locally owned media or other authorized test audio.

### Scenario A — System audio streaming

1. Launch COM 1.
2. Launch COM 2.
3. Establish the authenticated connection.
4. Select an available system playback endpoint on COM 1.
5. Approve audio sharing locally.
6. Play authorized test audio.
7. Verify actual audio playback on COM 2.
8. Change COM 2 playback volume.
9. Mute and unmute playback.
10. Stop audio sharing on COM 1.
11. Verify audio transmission stops.
12. Verify the authenticated connection remains available.

### Scenario B — Application-specific audio

1. Verify supported Windows build.
2. Select an authorized test application.
3. Approve application-specific audio sharing.
4. Play test audio from the selected application.
5. Verify COM 2 receives the selected application's audio.
6. Play separate test audio from an unrelated application.
7. Verify unrelated application audio is not transmitted.
8. Close the selected application.
9. Verify the affected audio stream stops safely.

Mark this scenario unavailable on unsupported Windows builds.

### Scenario C — Complete media session

1. Start authorized COM 1 screen sharing.
2. Start authorized COM 2 application window sharing.
3. Start authorized COM 1 audio sharing.
4. Verify both video streams remain operational.
5. Verify COM 2 receives COM 1 audio.
6. Verify basic audio and video synchronization.
7. Change audio playback volume.
8. Stop audio sharing.
9. Verify both video streams continue.
10. Restart audio with valid authorization.
11. Stop one video stream.
12. Verify authorized audio remains operational.
13. Disconnect.
14. Verify all media resources are released.

### Scenario D — Recovery

- Interrupt the network connection.
- Verify authorized reconnection.
- Disconnect the selected audio endpoint.
- Verify safe audio interruption.
- Revoke audio authorization.
- Verify immediate audio transmission stop.
- Verify healthy video streams remain operational.
- Exit either application during streaming.
- Verify resource cleanup.

Do not claim two-device LAN validation if only localhost testing was performed.

Document unavailable hardware or test environments.

## 42. Final quality checks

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

## 43. Documentation

Create or update only necessary documentation:

```text
docs/
├── PHASE_6_REPORT.md
├── PHASE_7_READINESS.md
├── AUDIO_CAPTURE_ARCHITECTURE.md
├── MEDIA_PIPELINE.md
├── WEBRTC_ARCHITECTURE.md
├── CONTROL_PROTOCOL.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Audio capture architecture.
- WASAPI integration.
- Windows compatibility.
- Audio source selection.
- Local audio authorization.
- Audio processing.
- Opus encoding.
- WebRTC audio transport.
- COM 2 playback.
- Audio and video synchronization.
- Independent audio lifecycle.
- Recovery behavior.
- Actual functional test results.
- Remaining limitations.

Target Phase 6 milestone version: `0.5.0`.

Preserve the existing project versioning strategy.

## 44. Acceptance criteria

- [ ] Existing Phase 5 functionality preserved.
- [ ] Native audio foundation implemented.
- [ ] Audio capability detection implemented.
- [ ] System audio source selection implemented.
- [ ] Application-specific audio selection implemented on supported Windows builds.
- [ ] Unsupported Windows configurations handled.
- [ ] Explicit local audio authorization implemented.
- [ ] WASAPI loopback capture implemented.
- [ ] Audio format conversion implemented.
- [ ] Audio resampling implemented.
- [ ] Opus encoding implemented.
- [ ] Encrypted WebRTC audio transport implemented.
- [ ] Actual COM 2 audio playback implemented.
- [ ] Audio playback volume implemented.
- [ ] Mute and unmute implemented.
- [ ] Actual audio activity indicator implemented.
- [ ] Audio and video synchronization implemented.
- [ ] Audio quality management implemented.
- [ ] Independent audio lifecycle implemented.
- [ ] Simultaneous audio and bidirectional video supported.
- [ ] COM 1 lightweight interface preserved.
- [ ] COM 2 audio management integrated.
- [ ] Visible audio-sharing indicators implemented.
- [ ] Local Stop Audio Sharing implemented.
- [ ] Audio authorization revocation implemented.
- [ ] Audio device interruption handling implemented.
- [ ] Network recovery implemented.
- [ ] Audio resource cleanup validated.
- [ ] Existing tests preserved.
- [ ] Relevant new tests passed.
- [ ] Actual two-device validation completed or explicitly marked pending.
- [ ] No microphone capture initialized.
- [ ] No recording engine initialized.
- [ ] Phase 7 readiness assessed.

## 45. Out of scope

Do not implement:

- COM 2 to COM 1 audio streaming.
- Microphone capture.
- Voice communication.
- Audio mixing from multiple unauthorized sources.
- Virtual audio drivers.
- Windows virtual desktop integration.
- Automatic recording.
- MP4 generation.
- Recording recovery.
- Actual centralized log synchronization.
- Actual remote performance collection.
- Remote keyboard or mouse control.
- Hidden audio capture.
- Application concealment.
- Screen-sharing exclusion.

These belong to subsequent approved project phases where applicable.

## 46. Final report

Provide a concise report containing:

- Features completed.
- Important files modified.
- Dependencies added.
- WASAPI implementation.
- Supported audio sources.
- Windows compatibility.
- Opus encoding implementation.
- WebRTC audio integration.
- COM 2 playback implementation.
- Audio and video synchronization.
- Native commands and events added.
- Actual frontend and Rust test results.
- Actual two-device audio test results.
- Git commit information.
- Security findings.
- Remaining blockers.
- Implementation decisions.
- Phase 7 prerequisites.

Select exactly one final status:

```text
READY FOR PHASE 7

PARTIALLY READY — ACTION REQUIRED

BLOCKED — PREREQUISITES REQUIRED
```

Do not fabricate implementation or test results.

## 47. Final instructions

- Continue from the existing DualConnect repository.
- Verify Phase 5 prerequisites.
- Implement actual authorized COM 1 audio capture.
- Implement actual encrypted audio transmission to COM 2.
- Implement actual COM 2 audio playback.
- Preserve simultaneous bidirectional video streaming.
- Synchronize COM 1 audio and video.
- Maintain independent audio and video lifecycle management.
- Reuse existing WebRTC infrastructure.
- Preserve the existing UI and role architecture.
- Keep COM 1 lightweight.
- Keep advanced audio management on COM 2.
- Prioritize feature completion.
- Avoid unnecessary benchmarking and documentation.
- Complete all Phase 6 steps sequentially.
- Stop before Phase 7.

**Start DualConnect Phase 6 development now.**
