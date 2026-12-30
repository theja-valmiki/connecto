# DualConnect limitations

## 1.0.0-rc.1

The original Phase 10 candidate is unsigned. Phase 12 development signing uses a private test identity. Windows trust and execution require separate validation. Two pairing dependency advisories remain unresolved. Two-PC media, setup and migration, Windows 10, GPU reporting, end-to-end latency and endurance need validation. Signed updates are disabled. The original whole-application memory target was exceeded in earlier profiles. Later phases supersede historical implementation status below.

## LAN and identity

Physical two-device multicast, adapter changes, sleep and wake, firewall prompts, and trusted reconnection across real Wi-Fi loss remain pending. Phase 12 stores up to 32 peers and supports one active session. Remember on each device. A changed identity requires local verification and explicit removal. Matching application versions are required. Independent security review remains pending.

## Phase 12 routing

A routed address must be provided manually after LAN pairing. Public discovery, real NAT traversal and TURN fallback are unverified. The control listener uses a native preamble before WebSocket, so an ordinary HTTPS tunnel is insufficient. Data, audio and video still use separate peer connections. See the [connection guide](CONNECTION_GUIDE.md).

## Phase 13 live media

The viewer and recorder share received tracks. One WebRTC connection across video, audio and data is still pending. A common jitter target is browser-dependent. Actual synchronization, media recovery, GPU fallback, hardware decoding and TURN playback require the [two-device media matrix](PHASE_13_MEDIA_REPORT.md). No change to Windows trust or Smart App Control is part of this phase.

## Screen sharing

Two-device playback, actual hardware selection, driver fallback, DPI and resize behavior, detached transitions and sleep or adapter changes require Windows device validation. A stalled native transform may delay worker exit. UDP filtering or unavailable H.264 Main support can prevent playback.

## Application windows

COM 2 preview refreshes on encoded keyframes during delivery. It requires WebCodecs and may lag the remote picture. The local list is limited to 128 windows and omits untitled or inaccessible applications. If the title changes before selection, refresh the list. Windows may suppress protected frames. Two-machine simultaneous bandwidth and hardware performance remain unverified.

## Audio

Process capture depends on Windows build and activation support. An application may render through an unrelated broker outside the selected process tree. Protected or inactive content can produce silence. Output selection depends on WebView2 permissions. Independent jitter buffers can introduce residual A/V skew.

## Windows integration

Desktop membership depends on documented COM support and window events. A lock or suspend ends the active session. Windows may suppress native notifications.

## Recording

The recording library reads native recording metadata. Browser H.264 and AAC availability depends on WebView2. Changes in format or interruption can create separate parts. An incomplete tail, including data still inside the codec at abrupt revocation, may be lost. A partial without a complete fragment cannot be played. Cloud directory detection covers common names and OneDrive environment paths, not every third-party sync tool. Verify the selected output folder.

## Management

Detailed telemetry requires an active console. GPU counters, complete device network rates and capture-to-display latency remain unverified or unavailable. Logs use logical UTC day buckets and a 10,000-row cap per profile. The console shows the latest 500 records. Unacknowledged history follows the primary profile across approved peers. Remote configuration currently covers only monitoring cadence. Signed updates are disabled. See [readiness](RELEASE_READINESS.md).

## Chat

Both endpoints need compatible chat builds. The primary retains only the latest 200 messages during a session. Retry state and drafts are in memory. An app restart preserves console history but does not resume pending sends. An interrupted write may leave a historical Pending or Sending status. Search uses SQLite lower-case matching, which folds ASCII by default. See [open tests](PHASE_15_READINESS.md).
