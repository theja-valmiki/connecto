# Phase 8 | Automatic recording and local storage | 0.7.0

**PARTIALLY READY — ACTION REQUIRED**

## Scope

Phase 7 PR #4 was merged into develop at 2901d0d. The Phase 8 feature branch starts at that integration. Commits adc4457 and 5c32955 introduced the recording crate, MP4 pipeline, scope checks and signaling. Commits 92b3da0 and 04f1340 added independent capture consumers, native enforcement and storage tests. The remaining commits integrate the console, replace the simulation and document validation.

- COM 1 approves screen recording and audio inclusion separately. COM 2 approves recording of its selected application. Sharing and trusted-device status confer no recording permission. Permissions expire at session end. Both devices receive recording status.
- The console keeps its coordinator in src/services/coordinator.ts across routes. The incoming receiver uses WebView2 MediaRecorder to produce H.264/AAC MP4 from authenticated remote tracks. The selected window uses the existing H.264 encoder and a bounded local consumer in crates/media/src/worker.rs. No microphone or system audio substitute is used.
- src-tauri/src/commands/recording.rs implements begin_recording, recording_chunk, end_recording and recording_library. Rust gates binary input by window, role and current authorization. The recording-state event drives library updates. COM 1 does not open the recording catalog.
- crates/recording/src stores separate MP4 files, SQLite history and session.json on COM 2. The library supports filtering, grid and list layouts, external playback, folder access, export, labels and confirmed deletion. The minimum free space is 2 GiB. Interrupted files are checked for complete fragments at startup.
- Added muxide 0.5 (MIT or Apache-2.0), rusqlite 0.37 (MIT, bundled SQLite), chrono and fs2. The old recording simulation is confined to test fixtures.

## Final automated checks

All 67 frontend tests across 16 files and all 50 Rust tests passed. TypeScript, ESLint, the production frontend build, Rust formatting, workspace check and Clippy with warnings denied passed. New tests cover grant separation, manual mode, duplicate prevention, revocation, inactivity, bounded input, mixed Annex B delimiters, catalog persistence, low storage, interrupted fragments and library safeguards. The earlier simulation tests now import a dedicated test fixture.

## Windows evidence

Two isolated local application profiles paired over authenticated loopback on a single Windows computer. A recording request denied on COM 1 produced no library entry. COM 2 shared only a synthetic clock window.

The initial attempt did not receive a keyframe. It left an empty partial and session metadata under redirected Documents. The writer now requests a fresh encoder start when attaching. Recognized synced Documents paths default to the app-local directory. On the subsequent run, COM 2 recorded while the COM 1 viewer closed and reopened. Revocation stopped recording while live video continued. WebView2 decoded the saved 31,924-byte COM2_Window.mp4 at 356 × 366, with a reported duration of 12.99 seconds and advancing video frames.

A separate synthetic canvas and in-memory audio track produced an 83,033-byte fragmented H.264/AAC MP4 in WebView2. Playback advanced and both codec boxes were present. This was a codec test. It did not exercise the full COM 1 capture and binary IPC path. No user desktop or microphone was recorded.

The native recovery test reopened a temporary SQLite catalog containing an unfinished recording, recovered a structurally complete prefix and preserved the incomplete tail. It used synthetic box boundaries. A forced process crash during actual media capture remains untested.

## Remaining validation

No two-PC recording was performed. Pending items include actual COM 1 screen and audio recording through the full transport, simultaneous recording of both directions, sustained A/V timing, external Windows player launch, live disk exhaustion, physical device loss, custom destination selection and crash recovery with playable media. The playback run preceded final refinements to periodic fragment flushing, indicators and export. See [Phase 9 prerequisites](PHASE_9_READINESS.md).

[Architecture](RECORDING_ARCHITECTURE.md) · [Storage](RECORDING_STORAGE.md) · [Recovery](RECORDING_RECOVERY.md) · [Database](DATABASE_SCHEMA.md)
