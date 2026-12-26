# DualConnect — Phase 8: Automatic Recording, Storage Management & Crash Recovery

## 1. Objective

- Act as a Senior Rust Developer, Windows Media Engineer, WebRTC Engineer, Database Architect and React TypeScript Developer.
- Continue development of the existing DualConnect application.
- Implement automatic recording on COM 2 after explicit session-specific recording authorization.
- Record the incoming COM 1 screen and authorized audio.
- Record the outgoing COM 2 application window.
- Generate separate MP4 files for both streams.
- Implement per-session recording management.
- Implement local storage management.
- Implement automatic recording recovery after unexpected interruptions.
- Replace Phase 2 mock recording services with actual native implementations.
- Keep all recording processing and storage on COM 2.
- Preserve the lightweight COM 1 architecture.
- Follow the feature-first development approach.
- Do not implement Phase 9 or subsequent phases.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branch strategy:

```text
main
develop
feature/phase-8-recording-storage
```

Requirements:

- Inspect existing repository status.
- Verify Phase 7 implementation.
- Continue from the verified Phase 7 integration commit.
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
docs/PHASE_7_REPORT.md
docs/PHASE_8_READINESS.md
docs/MEDIA_PIPELINE.md
docs/WEBRTC_ARCHITECTURE.md
docs/AUDIO_CAPTURE_ARCHITECTURE.md
docs/BIDIRECTIONAL_MEDIA_ARCHITECTURE.md
docs/SECURITY_DESIGN.md
docs/KNOWN_LIMITATIONS.md
```

Verify:

- Authenticated LAN connection.
- COM 1 screen streaming.
- COM 1 audio streaming.
- COM 2 application window streaming.
- Bidirectional WebRTC media transport.
- Existing video encoding.
- Existing Opus audio encoding.
- Audio and video synchronization.
- Independent media lifecycle management.
- Local media authorization.
- Viewer lifecycle.
- Windows desktop integration.
- Existing recording UI and mock services.
- Network interruption and recovery.

Reuse completed implementations.

Resolve essential prerequisites before implementing actual recording.

## 4. Technology stack

Preserve the existing stack.

| Layer                 | Technology                                                       |
| --------------------- | ---------------------------------------------------------------- |
| Desktop framework     | Tauri 2                                                          |
| Frontend              | React + TypeScript                                               |
| UI                    | Material UI                                                      |
| State management      | Zustand                                                          |
| Native backend        | Rust                                                             |
| Async runtime         | Tokio                                                            |
| Windows APIs          | windows-rs                                                       |
| Video codec           | H.264                                                            |
| Recording audio codec | AAC                                                              |
| Recording container   | MP4                                                              |
| Media transport       | Existing WebRTC implementation                                   |
| Media processing      | Windows Media Foundation or compatible maintained implementation |
| Recording metadata    | SQLite                                                           |
| Session metadata      | JSON                                                             |
| Storage               | COM 2 local filesystem                                           |
| Diagnostics           | Existing tracing infrastructure                                  |

Evaluate maintained libraries for MP4 multiplexing, fragmented MP4, audio transcoding and recovery.

Review dependency licenses before introducing additional media libraries.

Do not introduce cloud storage, external recording servers or unnecessary Node.js processes.

## 5. Phase 8 development roadmap

| Step | Feature                                   |
| ---- | ----------------------------------------- |
| 8.1  | Native recording foundation               |
| 8.2  | Recording authorization                   |
| 8.3  | Automatic recording coordinator           |
| 8.4  | COM 1 incoming video and audio recording  |
| 8.5  | COM 2 outgoing window recording           |
| 8.6  | MP4 multiplexing and finalization         |
| 8.7  | Session storage and SQLite metadata       |
| 8.8  | Storage management and disk protection    |
| 8.9  | Recording interruption and crash recovery |
| 8.10 | Recording library and playback            |
| 8.11 | UI integration and resource cleanup       |
| 8.12 | Functional validation and closure         |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Recording architecture

```text
COM 1
  |
  ├── Authorized Screen Capture
  |           |
  |       H.264 Encoder
  |           |
  └── Authorized Audio Capture
              |
          Opus Encoder
              |
       Encrypted WebRTC
              |
              v
COM 2
  |
  ├── Incoming COM 1 Media
  |           |
  |           ├── Live Video Viewer
  |           ├── Live Audio Playback
  |           └── Authorized Recording Pipeline
  |                       |
  |                  COM1_Screen.mp4
  |
  └── Authorized COM 2 Window Capture
              |
          H.264 Encoder
              |
              ├── WebRTC Transmission to COM 1
              └── Authorized Recording Pipeline
                          |
                     COM2_Window.mp4
```

Requirements:

- All recording processing occurs on COM 2.
- All recording files are stored on COM 2.
- COM 1 does not initialize a recording engine.
- COM 1 does not generate recording files.
- Reuse existing encoded video streams where compatible.
- Avoid duplicate screen capture.
- Avoid duplicate video encoding.
- Keep recording independent from viewer playback.
- Maintain separate recording pipelines for both video directions.
- Do not transmit recordings to external services.

## 7. Phase 8.1 — Native recording foundation

Implement the recording infrastructure inside the existing recording crate.

Requirements:

- Initialize recording modules only on COM 2.
- Initialize recording only when required.
- Support independent recording pipelines.
- Support asynchronous file writing.
- Support bounded media queues.
- Support cancellation.
- Support recording finalization.
- Support interrupted recording recovery.
- Preserve media timestamps.
- Implement structured recording errors.
- Avoid blocking the UI thread.
- Avoid transferring raw video or audio through JSON IPC.

Suggested recording states:

```typescript
type RecordingStatus =
  | "unavailable"
  | "not-authorized"
  | "waiting-for-stream"
  | "initializing"
  | "recording"
  | "interrupted"
  | "recovering"
  | "finalizing"
  | "completed"
  | "stopped"
  | "failed";
```

Rust must remain authoritative for actual recording state.

## 8. Phase 8.2 — Recording authorization

Recording authorization must remain independent from screen-sharing and audio-sharing authorization.

Supported permissions:

- Record COM 1 screen on COM 2.
- Include authorized COM 1 audio in the recording.
- Record COM 2 outgoing application window.

Requirements:

- Require explicit session-specific recording consent.
- Default recording authorization to denied.
- Clearly identify the recording destination as COM 2.
- Explain that recording files remain on COM 2.
- Allow COM 1 to approve or reject recording of its shared content.
- Require local COM 2 authorization for recording its outgoing window.
- Display visible recording indicators on both devices.
- Keep Stop Recording accessible.
- Support independent authorization revocation.
- Do not persist recording consent across sessions or restarts.
- Do not treat trusted-device status as recording consent.
- Do not treat media-sharing consent as recording consent.
- Do not allow COM 2 to override COM 1 recording permissions.

For meetings, conversations and third-party content, require appropriate participant permission and compliance with applicable organizational policies.

## 9. Recording authorization dialog

Suggested COM 1 dialog:

```text
Allow Session Recording?

Connected device: COMPANION-PC

COM 2 is requesting permission to save authorized
shared content locally.

[ ] Allow recording of my shared screen
[ ] Allow recording of my shared audio

Recording files will be stored on COM 2.
You can stop recording at any time.

[ Deny ]                  [ Allow Selected ]
```

Requirements:

- Permissions unchecked by default.
- Display the authenticated requesting device.
- Explain what will be recorded.
- Explain where recordings will be stored.
- Support separate screen and audio decisions.
- Allow rejection without disconnecting the session.
- Do not start recording until authorization is valid.

## 10. Phase 8.3 — Automatic recording coordinator

Implement automatic recording after valid authorization.

Recording start conditions:

```text
Authenticated Session
          +
Explicit Recording Authorization
          +
Authorized Media Stream Available
          +
Storage Validation Successful
          =
Automatic Recording Start
```

Requirements:

- Automatically start each authorized recording pipeline independently.
- Do not require repeated manual Start Recording actions after session consent.
- Start COM 1 recording when its authorized video becomes available.
- Include COM 1 audio only when separate audio-recording authorization is valid.
- Start COM 2 window recording when its authorized outgoing stream becomes available.
- Do not wait for both streams before starting either recording.
- Prevent duplicate recording initialization.
- Prevent duplicate files for the same recording pipeline.
- Display actual recording status.
- Allow recording to be stopped independently.
- Require fresh authorization after explicit recording revocation.

Persist the automatic-recording preference, but never persist session consent.

## 11. Independent recording states

Maintain separate recording states.

```typescript
interface SessionRecordingState {
  sessionId: string;
  com1Recording: {
    status: RecordingStatus;
    videoAuthorized: boolean;
    audioAuthorized: boolean;
    durationMs: number;
    bytesWritten: number;
  };
  com2Recording: {
    status: RecordingStatus;
    videoAuthorized: boolean;
    durationMs: number;
    bytesWritten: number;
  };
}
```

Requirements:

- COM 1 recording can start independently.
- COM 2 recording can start independently.
- COM 1 audio can be added only when authorized.
- One recording failure must not terminate the other.
- Recording failure must not terminate healthy live media streams.
- Stopping recording must not automatically stop screen sharing.
- Stopping screen sharing must stop recording of that source.
- Disconnecting the session must finalize both active recordings.

## 12. Phase 8.4 — COM 1 incoming media recording

Implement recording of incoming authorized COM 1 media on COM 2.

Preferred pipeline:

```text
Incoming WebRTC Video
          |
          v
Depacketized Encoded Video
          |
          v
H.264 Recording Track
          |
          ├───────────────┐
          |               |
Incoming WebRTC Audio     |
          |               |
      Opus Decode         |
          |               |
       AAC Encode         |
          |               |
          v               v
          MP4 Multiplexer
                 |
          COM1_Screen.mp4
```

Requirements:

- Reuse incoming encoded H.264 video where compatible.
- Avoid decoding and re-encoding video unnecessarily.
- Preserve video presentation timestamps.
- Preserve authorized audio timestamps.
- Convert Opus to AAC where necessary for MP4 compatibility.
- Maintain audio and video synchronization.
- Support video-only recording when audio is unavailable or unauthorized.
- Handle audio starting after video recording starts.
- Handle audio stopping before video recording stops.
- Handle video keyframes.
- Handle packet loss.
- Handle media interruptions.
- Preserve valid recording segments.

Do not capture COM 2's global system audio as a substitute for incoming COM 1 audio.

## 13. Phase 8.5 — COM 2 outgoing window recording

Implement recording of the authorized outgoing COM 2 application window.

Preferred pipeline:

```text
Existing COM 2 Window Capture
              |
        Existing Encoder
              |
              ├── WebRTC Transmission
              |
              └── Recording Multiplexer
                          |
                   COM2_Window.mp4
```

Requirements:

- Reuse the existing authorized capture pipeline.
- Reuse the existing encoded video where compatible.
- Avoid creating a second capture session.
- Avoid creating a second encoder unnecessarily.
- Record only the selected authorized application window.
- Preserve source aspect ratio.
- Preserve timestamps.
- Handle window resizing.
- Handle source closure.
- Handle stream interruptions.
- Support independent recording finalization.

Do not capture the entire COM 2 desktop.

Do not add COM 2 audio or microphone capture.

## 14. Default recording configuration

| Setting                 | Default                       |
| ----------------------- | ----------------------------- |
| Container               | MP4                           |
| Video codec             | H.264                         |
| Audio codec             | AAC                           |
| Audio sample rate       | 48 kHz where supported        |
| Audio bitrate           | 128 kbps initial target       |
| Video resolution        | Effective stream resolution   |
| Frame rate              | Effective stream frame rate   |
| Quality profile         | Balanced                      |
| Recording mode          | Automatic after authorization |
| Segmentation            | Per session                   |
| Recording location      | COM 2                         |
| Retention               | Until manually deleted        |
| Playback                | External Windows media player |
| Minimum free disk space | 2 GB                          |

Do not unnecessarily upscale or re-encode incoming video.

Treat codec settings as compatible engineering defaults rather than verified hardware capabilities.

## 15. Phase 8.6 — MP4 multiplexing

Implement standards-compatible MP4 file generation.

Requirements:

- Generate valid H.264 video tracks.
- Generate compatible AAC audio tracks where authorized.
- Preserve presentation and decoding timestamps.
- Handle codec initialization data.
- Handle keyframe boundaries.
- Handle video resolution changes.
- Handle audio format changes.
- Maintain audio and video synchronization.
- Support recording interruption boundaries.
- Finalize valid playable files.
- Handle incomplete file writes.
- Avoid loading entire recordings into memory.

Prefer fragmented MP4 or recoverable internal recording segments during active recording.

Produce finalized MP4 files for normal external playback.

If format changes require segment boundaries or controlled transcoding, document and implement the compatible approach.

Do not concatenate incompatible MP4 files blindly.

## 16. Per-session recording segmentation

The final recording output must contain separate files for each session.

```text
Documents/
└── DualConnect/
    └── Recordings/
        └── YYYY-MM-DD/
            └── Session_0001/
                ├── COM1_Screen.mp4
                ├── COM2_Window.mp4
                └── session.json
```

Requirements:

- Create a unique session directory.
- Prevent directory-name collisions.
- Create recording files only for authorized available streams.
- Do not create empty placeholder MP4 files.
- Keep separate final files for both video directions.
- Support internal recoverable segments during recording.
- Preserve interruption information.
- Finalize available recordings independently.
- Clean up temporary segments only after successful finalization.
- Preserve recoverable data when finalization fails.

Use unique session identifiers internally rather than relying solely on sequential folder names.

## 17. Internal recovery storage

Suggested temporary structure:

```text
Session_0001/
├── .recovery/
│   ├── manifest.json
│   ├── com1/
│   │   ├── segment_000001
│   │   └── segment_000002
│   └── com2/
│       ├── segment_000001
│       └── segment_000002
├── COM1_Screen.mp4
├── COM2_Window.mp4
└── session.json
```

Adapt file extensions and segment structure to the selected recording implementation.

Requirements:

- Use recoverable media fragments.
- Persist recovery metadata safely.
- Maintain segment ordering.
- Preserve timestamps.
- Track completed segments.
- Track incomplete segments.
- Use atomic metadata updates where practical.
- Prevent accidental overwrites.
- Do not delete the only recoverable recording data.
- Remove temporary files only after successful validation and finalization.

Internal recovery segments are not separate user-facing recordings.

## 18. Phase 8.7 — SQLite recording metadata

Implement local recording metadata storage on COM 2 using SQLite.

Suggested tables:

```text
recording_sessions
recording_files
recording_segments
recording_interruptions
recording_authorizations
```

### recording_sessions

- Session ID.
- COM 1 device ID.
- COM 2 device ID.
- Device display names.
- Session start time.
- Session end time.
- Recording status.
- Session directory.
- Total recording size.
- Recovery status.

### recording_files

- Recording ID.
- Session ID.
- Stream direction.
- File path.
- File size.
- Duration.
- Video codec.
- Audio codec where applicable.
- Resolution.
- Frame rate.
- Recording status.
- Creation timestamp.
- Finalization timestamp.

### recording_segments

- Segment ID.
- Recording ID.
- Sequence number.
- Segment path.
- Start timestamp.
- End timestamp.
- Completion status.

### recording_interruptions

- Interruption ID.
- Recording ID.
- Start timestamp.
- End timestamp.
- Interruption reason.

### recording_authorizations

- Session ID.
- Authorized recording scope.
- Authorizing device.
- Authorization timestamp.
- Revocation timestamp where applicable.

Authorization records are historical audit metadata only.

Never restore active recording permission from these records.

Requirements:

- Use versioned database migrations.
- Use parameterized queries.
- Use transactions.
- Maintain referential integrity.
- Handle database initialization failures.
- Handle corrupted metadata safely.
- Avoid storing raw media in SQLite.
- Avoid storing pairing credentials.
- Keep SQLite recording initialization exclusive to COM 2.

## 19. Session metadata

Generate a `session.json` file for each recording session.

Suggested structure:

```json
{
  "schemaVersion": 1,
  "sessionId": "unique-session-id",
  "startedAt": "ISO-8601",
  "endedAt": "ISO-8601",
  "devices": {
    "com1": {
      "deviceId": "device-id",
      "deviceName": "PRIMARY-PC"
    },
    "com2": {
      "deviceId": "device-id",
      "deviceName": "COMPANION-PC"
    }
  },
  "recordings": [
    {
      "direction": "COM1_TO_COM2",
      "fileName": "COM1_Screen.mp4",
      "durationMs": 0,
      "sizeBytes": 0,
      "videoCodec": "H264",
      "audioCodec": "AAC",
      "status": "completed"
    },
    {
      "direction": "COM2_TO_COM1",
      "fileName": "COM2_Window.mp4",
      "durationMs": 0,
      "sizeBytes": 0,
      "videoCodec": "H264",
      "audioCodec": null,
      "status": "completed"
    }
  ],
  "interruptions": [],
  "recoveryStatus": "not-required"
}
```

Populate metadata using actual recording results.

Do not create metadata entries for nonexistent files.

Do not include credentials, pairing codes or captured content.

## 20. Phase 8.8 — Storage location management

Default recording location:

```text
Documents/DualConnect/Recordings
```

Resolve the actual Windows Documents known-folder location instead of hardcoding a username or drive.

Requirements:

- Support the default recording directory.
- Support a custom recording directory.
- Use a native folder picker.
- Validate directory existence.
- Validate write permissions.
- Validate available disk space.
- Handle unavailable drives.
- Handle disconnected external storage.
- Handle invalid paths.
- Display the current recording location.
- Persist the approved storage location.

Storage location changes apply to the next recording session.

Do not move an active recording automatically.

Do not enable cloud-synchronized storage automatically.

## 21. Disk space protection

Minimum free disk space: 2 GB.

Requirements:

- Check available disk space before recording starts.
- Check disk space during active recording at a reasonable interval.
- Prevent new recording initialization when insufficient space is available.
- Reserve enough space for safe finalization.
- Account for temporary recovery segments.
- Account for both simultaneous recording pipelines.
- Display low-storage warnings.
- Stop and finalize affected recordings safely before storage is exhausted.
- Preserve healthy live streaming when recording stops.
- Do not automatically delete previous recordings.
- Do not automatically delete unrelated files.

Treat 2 GB as a minimum safety threshold, not a guarantee that every recording can be finalized.

## 22. Storage usage information

Display actual storage information on COM 2.

- Total drive capacity.
- Available disk space.
- Recording storage usage.
- Current session size.
- COM 1 recording size.
- COM 2 recording size.
- Estimated remaining recording time.

Calculate estimated recording time using available storage and actual or configured aggregate recording bitrate.

Example:

| Recording configuration | Approximate size per hour |
| ----------------------- | ------------------------: |
| One video at 3 Mbps     |                   1.35 GB |
| Audio at 128 kbps       |                   57.6 MB |
| Two videos plus audio   |                   2.76 GB |

These are approximate decimal storage estimates excluding container overhead, temporary files and bitrate variation.

Do not display estimates as guaranteed final file sizes.

## 23. Recording and viewer independence

Recording must remain independent from viewer playback.

| Action                      | Expected behavior                                                                 |
| --------------------------- | --------------------------------------------------------------------------------- |
| Pause COM 2 viewer          | Authorized recording continues                                                    |
| Mute COM 2 playback         | Authorized audio recording continues                                              |
| Close COM 2 viewer          | Authorized recording continues                                                    |
| Minimize COM 2              | Authorized recording continues                                                    |
| Close COM 1 incoming viewer | Authorized COM 2 recording continues where its outgoing stream remains authorized |
| Stop COM 1 screen sharing   | Stop recording COM 1 video                                                        |
| Stop COM 1 audio sharing    | Stop recording COM 1 audio                                                        |
| Stop COM 2 window sharing   | Stop recording COM 2 window                                                       |
| Revoke recording permission | Stop affected recording                                                           |
| Disconnect                  | Finalize active recordings                                                        |
| Exit application            | Finalize active recordings                                                        |

Requirements:

- Maintain recording as an independent authorized media consumer.
- Do not stop media delivery solely because the viewer closes when an authorized recording consumer remains.
- Preserve visible recording indicators.
- Keep local recording stop controls accessible.
- Never continue recording after authorization revocation.

## 24. Phase 8.9 — Recording interruption handling

Handle:

- Temporary network interruption.
- Media transport interruption.
- Encoder failure.
- Capture source closure.
- Audio endpoint disconnection.
- Graphics device loss.
- Computer sleep.
- Windows session lock.
- Storage interruption.
- Unexpected application termination.

Requirements:

- Preserve completed recording segments.
- Mark interruption timestamps.
- Finalize the current recoverable segment where possible.
- Display interrupted recording status.
- Preserve valid recording metadata.
- Attempt recovery after authorized media resumes.
- Preserve the existing 60-second reconnection policy.
- Revalidate recording and media authorization.
- Resume only authorized recording.
- Require fresh authorization when necessary.
- Do not record content during unauthorized periods.
- Do not fabricate missing video or audio.
- Document gaps in session metadata.

## 25. Automatic crash recovery

Implement automatic recovery attempts on COM 2 application startup.

Recovery workflow:

```text
COM 2 Application Launch
           |
           v
Detect Incomplete Recording Sessions
           |
           v
Validate Recovery Metadata
           |
           v
Inspect Available Media Segments
           |
           v
Recover Valid Recording Data
           |
           v
Finalize Playable MP4 Where Possible
           |
           v
Update SQLite and Session Metadata
           |
           v
Display Recovery Result
```

Requirements:

- Detect unfinished recording sessions.
- Detect incomplete recording files.
- Detect recoverable media segments.
- Validate segment ordering and compatibility.
- Recover valid available media.
- Attempt finalization automatically.
- Preserve original recoverable data until success is verified.
- Mark partially recovered recordings accurately.
- Report unrecoverable recording failures.
- Avoid overwriting completed recordings.
- Avoid repeated recovery loops.
- Support retry where appropriate.

Crash recovery must recover previously authorized recorded data only.

Do not restart live capture or recording automatically after application restart.

Fresh session authorization is required for new recording activity.

## 26. Recording finalization

Implement safe recording finalization.

Triggers:

- User stops recording.
- Recording authorization revoked.
- Media authorization revoked.
- Shared source closes.
- Session disconnects.
- Application exits.
- Disk-space threshold reached.
- Unrecoverable media error.

Requirements:

- Stop accepting new media samples.
- Drain valid queued samples.
- Finalize remaining valid fragments.
- Finalize MP4 metadata.
- Validate resulting file structure.
- Update recording duration.
- Update recording size.
- Update SQLite metadata.
- Update `session.json`.
- Mark recording completed or partially recovered.
- Release recording resources.
- Preserve recoverable segments if finalization fails.

Do not present a recording as completed before successful finalization.

## 27. Phase 8.10 — Recording library

Implement the actual recording library on COM 2.

Supported views:

- Grid view.
- List view.

Display:

- Session date.
- Session start time.
- Connected device names.
- Available recording files.
- Recording duration.
- Recording size.
- Recording status.
- Recovery status.
- Video resolution where available.
- Audio availability.

Suggested interface:

```text
┌──────────────────────────────────────────────────────────┐
│ Recordings                       Search      Grid | List │
├──────────────────────────────────────────────────────────┤
│ Session 0001                                             │
│ 26 December 2026                                         │
│                                                          │
│ COM1_Screen.mp4     01:24:18     1.95 GB                 │
│ COM2_Window.mp4     01:20:45     1.72 GB                 │
│                                                          │
│ [ Play ] [ Details ] [ Open Folder ] [ Delete ]         │
├──────────────────────────────────────────────────────────┤
│ Session 0002                                             │
│ 26 December 2026                                         │
│                                                          │
│ COM1_Screen.mp4     00:45:12     1.02 GB                 │
│ Status: Partially Recovered                              │
│                                                          │
│ [ Play ] [ Details ] [ Open Folder ] [ Delete ]         │
└──────────────────────────────────────────────────────────┘
```

Use actual recording metadata.

Do not display mock recordings as real files.

## 28. Recording library operations

Implement:

- Search recordings.
- Filter by date.
- Filter by device.
- Filter by recording status.
- Filter by stream direction.
- Sort by date.
- Sort by duration.
- Sort by file size.
- View recording details.
- Rename session display label.
- Open recording folder.
- Play recording.
- Export selected recording.
- Delete recording.
- Delete session.

Requirements:

- Validate file existence.
- Handle missing recording files.
- Handle externally modified files.
- Prevent operations on active recording files.
- Prevent accidental deletion.
- Require confirmation before deletion.
- Restrict filesystem operations to managed recording files and explicitly selected export destinations.
- Update metadata after successful file operations.
- Preserve remaining recordings when deleting one file.

## 29. External recording playback

Use the default Windows media player.

Requirements:

- Open finalized MP4 files using supported operating-system APIs.
- Validate file existence.
- Validate recording status.
- Allow playback of valid recovered files.
- Display actionable errors when playback fails.
- Handle unavailable default media players.
- Do not implement an internal video player.
- Do not launch arbitrary executable files.
- Do not use unrestricted shell commands.

Playback must work locally without requiring an internet connection.

## 30. Recording export

Implement local recording export.

Requirements:

- Allow the user to select a finalized recording.
- Allow the user to select an export destination.
- Copy the selected MP4 file.
- Support exporting both session recordings.
- Support exporting session metadata where requested.
- Validate destination write permissions.
- Validate available disk space.
- Display export progress for large files.
- Support cancellation where practical.
- Prevent accidental overwrites.
- Preserve the original recording.

Do not upload recordings to external services.

Do not automatically share recordings with other devices.

## 31. Recording deletion and retention

Retention policy: Keep recordings until manually deleted.

Requirements:

- No automatic recording deletion.
- No automatic deletion based on recording age.
- No automatic deletion when storage becomes low.
- Require confirmation before deletion.
- Display selected recording names.
- Display total selected storage size.
- Prevent deletion of active recordings.
- Handle deletion failures safely.
- Update SQLite metadata after successful deletion.
- Remove empty session directories only when safe.
- Do not delete unrelated files.
- Do not follow unsafe filesystem links outside the managed recording scope.

Diagnostic log retention remains separate from recording retention.

## 32. Phase 8.11 — COM 1 interface integration

Preserve the lightweight COM 1 interface.

```text
┌──────────────────────────────────────────────────────┐
│ DualConnect      COM 1       Connected              │
├──────────────────────────────────────────────────────┤
│                                                      │
│                Connected to COM 2                    │
│                                                      │
│ Screen Sharing       Active             [ Stop ]    │
│ Audio Sharing        Active             [ Stop ]    │
│ Recording on COM 2   ● REC  00:42:18                 │
│ Incoming Window      Available                       │
│                                                      │
│              [ Stop My Recording ]                   │
│              [ Open COM 2 Viewer ]                   │
│              [ Stop All Sharing ]                    │
│                   [ Disconnect ]                     │
│                                                      │
└──────────────────────────────────────────────────────┘
```

Implement:

- Recording authorization dialog.
- Actual recording status received from COM 2.
- Visible recording indicator.
- Recording duration.
- Stop My Recording.
- Recording authorization revocation.
- Recording interruption status.
- Recording failure status.

Requirements:

- Do not add a recording library on COM 1.
- Do not add advanced recording settings on COM 1.
- Do not initialize a recording database on COM 1.
- Do not initialize a recording engine on COM 1.
- Do not generate recording files on COM 1.
- Keep local recording revocation accessible.
- Do not allow COM 2 to override local recording revocation.

## 33. COM 2 dashboard integration

Replace mock recording information with actual recording information.

Display:

- Session recording status.
- COM 1 recording status.
- COM 2 recording status.
- Recording duration.
- Current file size.
- Available storage.
- Recording authorization status.
- Recording interruption status.
- Recording recovery status.
- Stop Recording action.
- Open Recording Library action.

Suggested dashboard:

```text
┌──────────────────────────────────────────────────────────┐
│ Recording Session                                        │
├───────────────────────────┬──────────────────────────────┤
│ COM 1 Screen + Audio      │ COM 2 Application Window    │
│ ● Recording               │ ● Recording                  │
│ Duration: 00:42:18        │ Duration: 00:40:05           │
│ Size: 980 MB              │ Size: 920 MB                 │
│ [ Stop Recording ]        │ [ Stop Recording ]          │
├───────────────────────────┴──────────────────────────────┤
│ Total Size: 1.90 GB                                      │
│ Available Storage: 128 GB                                │
│                                                          │
│ [ Stop All Recording ]       [ Recording Library ]      │
└──────────────────────────────────────────────────────────┘
```

Use actual recording state and file statistics.

## 34. Recording settings

Implement actual COM 2 recording settings.

Settings:

- Automatic recording after authorization.
- Default recording directory.
- Custom recording directory.
- Recording format.
- Recording quality information.
- Minimum free disk space.
- Automatic crash recovery.
- Recording retention information.
- External playback information.

Approved defaults:

```json
{
  "recording": {
    "enabled": true,
    "mode": "automatic-after-authorization",
    "format": "mp4",
    "separateStreams": true,
    "segmentation": "per-session",
    "storagePath": null,
    "minimumFreeSpaceGB": 2,
    "automaticRecovery": true,
    "retention": "manual-delete",
    "playback": "external"
  }
}
```

Adapt the existing preference schema.

Requirements:

- Preserve Save and Cancel behavior.
- Validate settings before saving.
- Preserve existing preferences.
- Use safe schema migrations.
- Apply storage changes to the next session.
- Never persist active recording consent.
- Do not allow automatic recording settings to bypass authorization.

## 35. Recording control protocol

Extend the existing authenticated control protocol.

Suggested message categories:

```text
RecordingAuthorizationRequest
RecordingAuthorizationResponse
RecordingAuthorizationRevoked
RecordingStarted
RecordingStatusChanged
RecordingInterrupted
RecordingResumed
RecordingStopped
RecordingFinalizing
RecordingCompleted
RecordingFailed
RecordingStopRequest
RecordingStorageWarning
```

Requirements:

- Include session identifiers.
- Include recording identifiers.
- Include recording scope.
- Validate authenticated peer identity.
- Validate sender role.
- Validate authorization.
- Validate payloads.
- Reject expired sessions.
- Reject unauthorized recording requests.
- Prevent duplicate recording initialization.
- Deliver recording revocation promptly.
- Preserve existing protocol compatibility handling.

COM 1 must receive accurate recording status.

If recording authorization or status cannot be verified, suspend the affected recording and stop supplying its recording-specific media consumer until the state is resolved.

## 36. Native IPC integration

Suggested commands:

```text
get_recording_capabilities
get_recording_status
request_recording_authorization
respond_recording_authorization
revoke_recording_authorization
stop_recording
stop_all_recordings
get_recording_sessions
get_recording_details
get_recording_files
get_recording_storage_info
select_recording_directory
save_recording_preferences
open_recording_file
open_recording_folder
export_recording
delete_recording
delete_recording_session
get_recoverable_recordings
retry_recording_recovery
```

Suggested native events:

```text
recording-authorization-requested
recording-authorization-changed
recording-started
recording-status-changed
recording-interrupted
recording-resumed
recording-finalizing
recording-completed
recording-failed
recording-stopped
recording-storage-warning
recording-recovery-started
recording-recovery-completed
recording-recovery-failed
recording-library-updated
```

Requirements:

- Implement only necessary commands and events.
- Validate all IPC inputs.
- Keep Rust authoritative.
- Use structured errors.
- Use event-driven updates.
- Clean up frontend event subscriptions.
- Preserve least-privilege Tauri capabilities.
- Restrict filesystem operations.
- Do not expose unrestricted file access.
- Do not transfer raw recording data through JSON IPC.

## 37. Mock service replacement

Replace relevant mock implementations.

```text
ConnectionService       → Existing Native Implementation
ScreenCaptureService    → Existing Native Implementation
WindowCaptureService    → Existing Native Implementation
AudioCaptureService     → Existing Native Implementation
BidirectionalMedia      → Existing Native Implementation
WindowService           → Existing Native Implementation

RecordingService        → Actual Native Implementation
RecordingStorageService → Actual Local Storage
RecordingLibraryService → Actual SQLite Metadata
RecordingRecoveryService → Actual Recovery Implementation

RemoteMetricsService    → Mock / Unavailable
RemoteLogService        → Mock / Unavailable
```

Preserve deterministic mocks for automated tests.

Do not silently substitute simulated recordings when actual recording fails.

## 38. Recording notifications

Implement in-app and Windows notifications for:

- Recording authorization requested.
- Recording started.
- Recording stopped.
- Recording interrupted.
- Recording resumed.
- Recording completed.
- Recording failed.
- Low storage.
- Recording recovery started.
- Recording recovery completed.
- Recording recovery failed.

Requirements:

- Avoid duplicate notifications.
- Avoid notification flooding.
- Preserve visible recording indicators.
- Display actionable errors.
- Do not include captured media content.
- Do not expose sensitive credentials.

Notifications must not replace persistent recording indicators.

## 39. Resource management

Release:

- Recording consumers.
- Encoded video buffers.
- Audio transcoding resources.
- MP4 multiplexers.
- File handles.
- Temporary segment writers.
- Database transactions.
- Recording queues.
- Cancellation tokens.
- Recovery tasks.
- Storage-monitoring tasks.
- Event subscriptions.

Requirements:

- Release recording resources after recording stops.
- Release resources after authorization revocation.
- Release resources after session disconnect.
- Finalize recordings during graceful application exit.
- Preserve healthy live media when only recording stops.
- Avoid orphaned recording tasks.
- Avoid unbounded media buffering.
- Avoid unnecessary background storage monitoring.
- Avoid duplicate video encoders.
- Keep recording processing exclusive to COM 2.

## 40. Security and privacy requirements

Mandatory:

- Authenticated device sessions.
- Encrypted media transport.
- Explicit recording authorization.
- Session-specific recording consent.
- Separate screen and audio recording permissions.
- Visible recording indicators on both devices.
- Accessible local recording stop controls.
- Appropriate participant permission for third-party content.
- Independent recording authorization revocation.
- Local COM 2 storage.
- Restricted filesystem operations.
- No hidden recording.
- No unauthorized recording.
- No recording after authorization revocation.
- No recording of protected content.
- No microphone capture.
- No meeting-platform restriction bypass.
- No application concealment.
- No cloud uploads.
- No automatic recording-file transmission.
- No captured media content in diagnostic logs.

Protect recording files using appropriate Windows filesystem permissions.

Do not claim recordings are encrypted at rest unless encryption is actually implemented and verified.

## 41. Error handling

| Error                           | Expected behavior                                     |
| ------------------------------- | ----------------------------------------------------- |
| Recording authorization denied  | Do not initialize recording                           |
| Recording source unavailable    | Wait for authorized stream or stop affected recording |
| Storage directory invalid       | Request valid directory                               |
| Storage permission denied       | Display actionable error                              |
| Insufficient disk space         | Prevent recording or finalize safely                  |
| Storage disconnected            | Stop affected recording and preserve recoverable data |
| MP4 initialization failed       | Release recording resources                           |
| Video format incompatible       | Use supported recording conversion or report error    |
| Audio conversion failed         | Preserve valid video recording where possible         |
| Recording queue overloaded      | Preserve valid segments and report interruption       |
| Recording finalization failed   | Preserve recovery segments                            |
| Database operation failed       | Preserve media files and report metadata error        |
| Network interrupted             | Preserve completed segments                           |
| Recording authorization revoked | Immediately stop affected recording                   |
| Application crashed             | Attempt recovery on next COM 2 launch                 |
| Recording file missing          | Mark file unavailable                                 |
| Export failed                   | Preserve original recording                           |
| Deletion failed                 | Preserve accurate metadata                            |

Use structured errors and actionable messages.

Do not expose sensitive information or captured content.

## 42. Suggested project organization

Adapt the existing Cargo workspace.

```text
crates/
├── recording/
│   └── src/
│       ├── coordinator/
│       ├── authorization/
│       ├── consumers/
│       ├── muxing/
│       ├── audio_conversion/
│       ├── segments/
│       ├── finalization/
│       ├── recovery/
│       └── lifecycle/
├── storage/
│   └── src/
│       ├── database/
│       ├── migrations/
│       ├── recording_repository/
│       ├── filesystem/
│       ├── disk_space/
│       └── export/
├── media/
├── audio/
├── screen/
├── connection/
├── security/
├── diagnostics/
├── windows-native/
└── core/
```

Frontend:

```text
src/
├── features/
│   ├── primary-client/
│   ├── management-console/
│   ├── recording/
│   │   ├── RecordingDashboard.tsx
│   │   ├── RecordingAuthorizationDialog.tsx
│   │   ├── RecordingIndicator.tsx
│   │   ├── RecordingLibrary.tsx
│   │   ├── RecordingGrid.tsx
│   │   ├── RecordingList.tsx
│   │   ├── RecordingDetails.tsx
│   │   ├── RecordingStorage.tsx
│   │   ├── RecordingSettings.tsx
│   │   └── RecordingRecovery.tsx
│   └── settings/
├── services/
│   ├── contracts/
│   ├── ipc/
│   └── mocks/
├── stores/
└── types/
```

Reuse existing files and naming conventions.

Do not unnecessarily restructure the project.

## 43. Lightweight implementation requirements

- Initialize recording only on COM 2.
- Initialize recording only when authorized.
- Reuse existing encoded media.
- Avoid duplicate capture pipelines.
- Avoid duplicate video encoding.
- Avoid unnecessary video transcoding.
- Use asynchronous disk writing.
- Use bounded media queues.
- Avoid loading entire recordings into memory.
- Use paginated recording library queries.
- Avoid unnecessary database polling.
- Avoid unnecessary storage scans.
- Avoid generating thumbnails continuously.
- Preserve role-based lazy loading.
- Keep COM 1 management functionality minimal.
- Release inactive resources.

Do not perform extended performance benchmarking during Phase 8.

## 44. Feature-first validation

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

## 45. Automated tests

Add relevant tests covering:

- Recording authorization validation.
- Automatic recording start conditions.
- Unauthorized recording prevention.
- Independent recording pipelines.
- Duplicate recording prevention.
- Recording state transitions.
- Recording cancellation.
- Audio recording permission.
- Recording authorization revocation.
- Media timestamp handling.
- MP4 multiplexing.
- Recording segment ordering.
- Recording finalization.
- Session directory creation.
- Unique session identifiers.
- SQLite migrations.
- Recording metadata persistence.
- Storage path validation.
- Disk-space threshold handling.
- Recovery metadata validation.
- Interrupted recording recovery.
- Recording library queries.
- File existence validation.
- Recording export.
- Recording deletion.
- Viewer and recording independence.
- Resource cleanup.

Preserve existing frontend and Rust tests.

Use deterministic test media and temporary directories where appropriate.

## 46. Phase 8.12 — Actual functional validation

Use two authorized Windows computers connected to the same LAN where available.

Use self-generated or otherwise authorized test media.

### Scenario A — Automatic COM 1 recording

1. Launch COM 1 and COM 2.
2. Establish the authenticated connection.
3. Authorize COM 1 screen sharing.
4. Authorize COM 1 audio sharing.
5. Approve separate recording permissions.
6. Verify recording starts automatically on COM 2.
7. Verify visible recording indicators on both devices.
8. Verify actual recording duration.
9. Stop recording from COM 1.
10. Verify recording stops.
11. Verify healthy live streaming remains operational.
12. Verify `COM1_Screen.mp4` is finalized.
13. Open the recording using the default Windows media player.
14. Verify authorized video and audio playback.

### Scenario B — Simultaneous recording

1. Start authorized COM 1 screen and audio sharing.
2. Start authorized COM 2 application window sharing.
3. Approve the required recording permissions.
4. Verify both recording pipelines start independently.
5. Verify separate recording durations.
6. Verify separate recording file sizes.
7. Stop COM 2 recording.
8. Verify COM 1 recording continues.
9. Disconnect the session.
10. Verify both available MP4 files are finalized.
11. Verify session metadata.

### Scenario C — Viewer independence

1. Start authorized recording.
2. Pause the COM 2 viewer.
3. Verify recording continues.
4. Mute local audio playback.
5. Verify authorized audio recording continues.
6. Close the viewer.
7. Verify recording continues.
8. Reopen the viewer.
9. Verify live playback resumes.
10. Stop recording.
11. Verify finalized media.

### Scenario D — Storage management

1. Select a temporary authorized recording directory.
2. Start an authorized recording.
3. Verify actual file creation.
4. Verify storage information.
5. Simulate insufficient storage using a controlled test.
6. Verify safe recording finalization.
7. Verify live media remains operational.
8. Verify previous recordings are not deleted.

Do not deliberately exhaust the user's actual system drive.

### Scenario E — Crash recovery

1. Start a recording using authorized test media.
2. Verify recoverable recording segments exist.
3. Simulate an unexpected recording-process interruption in a controlled test environment.
4. Relaunch COM 2.
5. Verify incomplete recording detection.
6. Verify automatic recovery attempt.
7. Verify recovered MP4 playback where recovery succeeds.
8. Verify accurate recovery metadata.
9. Verify no new live recording starts without authorization.

### Scenario F — Recording library

- Verify grid and list views.
- Verify search and filtering.
- Verify sorting.
- Verify recording details.
- Verify external playback.
- Verify Open Folder.
- Verify export.
- Verify deletion confirmation.
- Verify metadata consistency.
- Verify missing-file handling.

Do not claim tests were completed when the required environment was unavailable.

## 47. Final quality checks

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

Validate actual generated MP4 files.

Do not repeatedly generate installers.

Record actual test results and unresolved failures.

## 48. Documentation

Create or update only necessary documentation:

```text
docs/
├── PHASE_8_REPORT.md
├── PHASE_9_READINESS.md
├── RECORDING_ARCHITECTURE.md
├── RECORDING_STORAGE.md
├── RECORDING_RECOVERY.md
├── DATABASE_SCHEMA.md
├── MEDIA_PIPELINE.md
├── CONTROL_PROTOCOL.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Recording architecture.
- Automatic recording conditions.
- Recording authorization.
- COM 1 media recording.
- COM 2 window recording.
- Encoded media reuse.
- MP4 generation.
- Audio conversion.
- Session storage.
- SQLite schema.
- Disk-space protection.
- Recording interruption handling.
- Crash recovery.
- Recording library.
- External playback.
- Actual functional test results.
- Remaining limitations.

Target Phase 8 milestone version: `0.7.0`.

Preserve the existing project versioning strategy.

## 49. Acceptance criteria

- [ ] Existing Phase 7 functionality preserved.
- [ ] Native recording foundation implemented.
- [ ] Recording engine exclusive to COM 2.
- [ ] Explicit session-specific recording authorization implemented.
- [ ] Automatic recording after authorization implemented.
- [ ] Independent recording initialization implemented.
- [ ] Actual COM 1 screen recording implemented.
- [ ] Authorized COM 1 audio recording implemented.
- [ ] Actual COM 2 application window recording implemented.
- [ ] Existing encoded media reused where compatible.
- [ ] Valid MP4 generation implemented.
- [ ] Audio and video synchronization preserved.
- [ ] Separate session recording files implemented.
- [ ] Per-session directory management implemented.
- [ ] Session JSON metadata implemented.
- [ ] SQLite recording metadata implemented.
- [ ] Custom recording location implemented.
- [ ] Minimum 2 GB storage protection implemented.
- [ ] Recording storage information implemented.
- [ ] Viewer and recording independence implemented.
- [ ] Recording interruption handling implemented.
- [ ] Recoverable recording segments implemented.
- [ ] Automatic crash recovery implemented.
- [ ] Safe recording finalization implemented.
- [ ] Recording library grid view implemented.
- [ ] Recording library list view implemented.
- [ ] Recording search and filtering implemented.
- [ ] External recording playback implemented.
- [ ] Recording export implemented.
- [ ] Recording deletion implemented.
- [ ] Manual recording retention preserved.
- [ ] Visible recording indicators implemented.
- [ ] COM 1 recording revocation implemented.
- [ ] COM 2 recording management implemented.
- [ ] COM 1 lightweight architecture preserved.
- [ ] No recording files generated on COM 1.
- [ ] Resource cleanup validated.
- [ ] Existing tests preserved.
- [ ] Relevant new tests passed.
- [ ] Actual MP4 playback validated or explicitly marked pending.
- [ ] Actual two-device validation completed or marked pending.
- [ ] Phase 9 readiness assessed.

## 50. Out of scope

Do not implement:

- Cloud recording storage.
- Automatic recording uploads.
- Remote recording-file synchronization.
- Internal video player.
- Video editing.
- AI transcription.
- AI recording summaries.
- Automatic recording deletion.
- Microphone recording.
- COM 2 system audio recording.
- Hidden recording.
- Unauthorized recording.
- Application concealment.
- Remote keyboard or mouse control.
- Actual centralized remote log synchronization.
- Actual remote performance collection.
- Comprehensive application performance optimization.
- Final production release.

Centralized management, security hardening and performance optimization belong to Phase 9.

Final testing and production release belong to Phase 10.

## 51. Final report

Provide a concise report containing:

- Features completed.
- Important files modified.
- Dependencies added.
- Recording architecture.
- Automatic recording implementation.
- Media pipeline reuse.
- MP4 generation implementation.
- Audio conversion implementation.
- SQLite implementation.
- Storage management.
- Recording recovery implementation.
- Recording library implementation.
- Native commands and events added.
- Actual frontend and Rust test results.
- Actual MP4 playback results.
- Actual two-device recording results.
- Git commit information.
- Security findings.
- Remaining blockers.
- Implementation decisions.
- Phase 9 prerequisites.

Select exactly one final status:

```text
READY FOR PHASE 9

PARTIALLY READY — ACTION REQUIRED

BLOCKED — PREREQUISITES REQUIRED
```

Do not fabricate implementation or test results.

## 52. Final instructions

- Continue from the existing DualConnect repository.
- Verify Phase 7 prerequisites.
- Implement actual automatic recording after explicit authorization.
- Record COM 1 screen and authorized audio on COM 2.
- Record COM 2 outgoing application window on COM 2.
- Generate separate MP4 files.
- Maintain per-session recording organization.
- Reuse existing encoded media wherever compatible.
- Implement SQLite recording metadata.
- Implement local storage management.
- Preserve the minimum 2 GB free-space threshold.
- Implement automatic recovery attempts.
- Implement the actual recording library.
- Support external Windows media playback.
- Preserve recording independence from viewer playback.
- Keep all recording processing and storage on COM 2.
- Keep COM 1 lightweight.
- Preserve visible recording indicators and local authorization controls.
- Prioritize feature completion.
- Avoid unnecessary benchmarking and documentation.
- Complete all Phase 8 steps sequentially.
- Stop before Phase 9.

**Start DualConnect Phase 8 development now.**
