# DualConnect — Phase 2 Master Implementation Prompt

## 1. Objective

Act as a Senior Software Architect, React TypeScript Developer, Rust Developer, Tauri Desktop Engineer and UI/UX Engineer.

Continue development of the existing DualConnect application according to the approved Blueprint v3.0.

Complete all remaining Phase 2 features using a feature-first development approach.

Primary objectives:

- Build a professional Windows desktop application.
- Maintain a single codebase and single installer.
- Implement a lightweight COM 1 primary client.
- Implement a centralized COM 2 management console.
- Implement complete connection and session management UI.
- Implement viewer and media management UI.
- Implement automatic authorized recording workflows.
- Implement centralized logs and performance monitoring UI.
- Implement application settings and recovery workflows.
- Maintain reusable, scalable and maintainable architecture.
- Use replaceable mock services for functionality scheduled for future phases.

Do not recreate the project.

Do not implement Phase 3 or subsequent project phases.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branching strategy:

```text
main
develop
feature/phase-2-ui-ux
```

Requirements:

- Inspect the existing repository and branch status.
- Continue from the existing feature branch.
- Preserve existing Git history.
- Preserve the existing MIT license.
- Preserve unrelated user changes.
- Do not recreate existing branches unnecessarily.
- Commit each completed development step separately.
- Perform secret scanning before pushing.
- Do not force-push.
- Do not publish unsigned installers.
- Do not create public releases without approval.

## 3. Feature-first development strategy

This instruction supersedes previous requirements for repeated performance benchmarking during intermediate Phase 2 steps.

For Phase 2.3 through Phase 2.10:

- Focus on implementing features.
- Reuse existing working components.
- Run TypeScript validation.
- Run ESLint validation.
- Run relevant automated tests.
- Run Rust compilation and relevant tests when native code changes.
- Perform a basic desktop functionality check.
- Fix implementation errors.
- Commit completed changes.
- Maintain a concise progress report.

Do not perform during intermediate steps:

- Idle resource sampling.
- Extended soak testing.
- Repeated startup benchmarking.
- Detailed CPU, RAM or GPU benchmarking.
- Repeated memory stress testing.
- Repeated release installer generation.
- Extensive performance reports.
- Unnecessary screenshot generation.
- Repeated full-project audits.
- Unnecessary documentation.

Defer comprehensive testing and performance optimization to Phase 2.11.

Defer final installer generation and comprehensive documentation to Phase 2.12.

Do not report deferred validations as passed.

## 4. Inspect existing implementation

Before making changes, inspect:

- Existing source code.
- Current Git branch.
- Existing frontend architecture.
- Existing Rust workspace.
- Tauri configuration.
- Native IPC commands.
- Existing preferences.
- Existing role-based implementation.
- Existing automated tests.
- Existing documentation.
- Existing mock services.

Read available reports:

```text
docs/PHASE_1_REPORT.md
docs/PHASE_2_1_REPORT.md
docs/PHASE_2_BASELINE_REPORT.md
docs/PHASE_2_2_REPORT.md
docs/PHASE_2_2_PERFORMANCE_REPORT.md
docs/PHASE_2_3_REPORT.md
docs/PHASE_2_4_REPORT.md
docs/PHASE_2_PROGRESS.md
docs/PROJECT_BLUEPRINT.md
docs/ARCHITECTURE.md
docs/KNOWN_LIMITATIONS.md
```

Identify which Phase 2 steps are already implemented.

Do not repeat completed implementation.

Continue from the first incomplete step.

If existing implementation partially satisfies a requirement, complete only the missing functionality.

## 5. Technology stack

Preserve the existing stack:

| Layer                        | Technology                     |
| ---------------------------- | ------------------------------ |
| Desktop framework            | Tauri 2                        |
| Frontend                     | React + TypeScript             |
| Build tool                   | Vite                           |
| UI framework                 | Material UI                    |
| State management             | Zustand                        |
| Routing                      | React Router                   |
| Native backend               | Rust                           |
| Native architecture          | Cargo Workspace                |
| Async runtime                | Tokio                          |
| Windows integration          | windows-rs                     |
| Preferences                  | Local versioned preferences    |
| Future structured storage    | SQLite                         |
| Future credential protection | Windows DPAPI                  |
| Frontend testing             | Vitest + React Testing Library |
| Native testing               | Cargo Test                     |
| CI/CD                        | GitHub Actions                 |
| Distribution                 | NSIS EXE + MSI                 |

Future technologies:

- Windows Graphics Capture.
- WASAPI.
- WebRTC.
- D3D11.
- Hardware-accelerated encoding.
- mDNS.
- Native recording and recovery.

Do not implement these future media and networking engines during Phase 2.

Do not introduce Electron, unnecessary Node.js servers, additional UI frameworks or cloud dependencies.

## 6. Overall architecture

```text
                 DualConnect
           Single Windows Application
                       |
               Application Root
                       |
        ┌──────────────┴──────────────┐
        │                             │
   COM 1 Client                COM 2 Console
   Lightweight                 Management
        │                             │
        └──────────────┬──────────────┘
                       │
             Shared Service Contracts
                       │
        ┌──────────────┴──────────────┐
        │                             │
   Mock Services                Native IPC
   Phase 2                      Tauri + Rust
        │                             │
        │                      Existing Workspace
        │                             │
        └──── Future Native Services ─┘
```

Requirements:

- Single executable.
- Single installer.
- Role-based initialization.
- Role-specific lazy loading.
- Shared design system.
- Shared typed service contracts.
- Native Rust foundation.
- No unnecessary background services.
- No cloud dependency.
- Manual application launch.
- One main WebView window.
- Additional viewer windows only when explicitly required.
- View-only collaboration.
- No remote keyboard or mouse control.

## 7. Phase 2 implementation roadmap

| Step | Development area                            |
| ---- | ------------------------------------------- |
| 2.1  | Existing project validation                 |
| 2.2  | Design system and application shell         |
| 2.3  | Onboarding and role-based initialization    |
| 2.4  | COM 1 lightweight client                    |
| 2.5  | COM 2 centralized management console        |
| 2.6  | Connection and session management           |
| 2.7  | Viewer and media management                 |
| 2.8  | Automatic recording and storage management  |
| 2.9  | Performance monitoring and centralized logs |
| 2.10 | Settings, notifications and recovery        |
| 2.11 | Comprehensive testing and optimization      |
| 2.12 | Release build and documentation             |

Implement remaining steps sequentially.

Do not stop after every intermediate step merely to request approval.

Continue automatically unless a material architectural decision, security issue, destructive operation or explicit user approval is required.

---

# PHASE 2.1 — Existing Project Validation

## 8. Foundation verification

Reuse existing Phase 2.1 validation results.

Verify that the current project retains:

- Existing Cargo workspace.
- Existing React application.
- Existing native IPC integration.
- Existing diagnostic functionality.
- Existing test infrastructure.
- Existing build configuration.
- Existing Git configuration.
- Existing MIT license.

Preserve existing native commands:

```text
get_app_info
get_system_info
get_backend_status
ping_backend
```

Do not repeat previous detailed benchmarking.

Carry forward unresolved performance findings to Phase 2.11.

---

# PHASE 2.2 — Design System and Application Shell

## 9. Design system

Preserve and complete the existing centralized Material UI design system.

### Dark theme

| Token          | Value   |
| -------------- | ------- |
| Background     | #0F172A |
| Surface        | #182233 |
| Primary        | #3B82F6 |
| Primary text   | #F1F5F9 |
| Secondary text | #94A3B8 |
| Border         | #334155 |
| Success        | #22C55E |
| Warning        | #F59E0B |
| Error          | #EF4444 |

### Light theme

| Token          | Value   |
| -------------- | ------- |
| Background     | #F5F7FA |
| Surface        | #FFFFFF |
| Primary        | #2563EB |
| Primary text   | #172033 |
| Secondary text | #64748B |
| Border         | #DCE3EB |
| Success        | #15803D |
| Warning        | #B45309 |
| Error          | #DC2626 |

Design requirements:

- Segoe UI typography.
- 8px primary spacing.
- 4px secondary spacing.
- 8px default border radius.
- Minimal shadows.
- Consistent icons.
- 120–180ms transitions.
- Accessible contrast.
- Visible keyboard focus.
- Reduced-motion support.
- Responsive desktop layouts.

## 10. Application shell

Preserve existing native window functionality.

Window configuration:

- Default size: 1100 × 720 logical pixels.
- Minimum size: 800 × 500 logical pixels.
- Custom title bar: approximately 40px.
- Resizable.
- Minimizable.
- Maximizable.
- Fullscreen support.

Title bar:

- Application icon.
- Application name.
- Device role indicator.
- Optional connection indicator.
- Minimize.
- Maximize.
- Restore.
- Close.
- Window dragging.
- Double-click maximize and restore.

Preserve normal Windows window behavior.

Do not implement application concealment or screen-sharing exclusion.

## 11. Shared layouts and components

Preserve and reuse:

```text
AppLayout
ClientLayout
ConsoleLayout
OnboardingLayout
ViewerLayout
TitleBar
Sidebar
StatusBar
PageHeader
StatusBadge
AppCard
EmptyState
LoadingState
ErrorState
ConfirmationDialog
NotificationContainer
```

Sidebar:

- Expanded width: 220px.
- Collapsed width: 64px.
- Remember collapsed state.
- Active navigation indication.
- Accessible labels.
- Tooltips.
- Keyboard navigation.

COM 1 must not display the management sidebar.

---

# PHASE 2.3 — Onboarding and Role-Based Initialization

## 12. First-launch onboarding

Implement or complete first-launch role selection.

Display:

- Application logo.
- Welcome heading.
- COM 1 role card.
- COM 2 role card.
- Automatically detected Windows hostname.
- Continue button.
- Application version.

Requirements:

- No default selected role.
- Require explicit role selection.
- Disable Continue until a role is selected.
- Save the selected role.
- Navigate to the selected role's home page.
- Skip onboarding on subsequent launches.
- Preserve existing theme preferences.
- Handle preference failures gracefully.

Do not introduce login, registration or cloud accounts.

## 13. Device roles

### COM 1 — Primary client

- Minimal interface.
- Connection creation.
- Pairing approval.
- Local permissions.
- Sharing and recording status.
- Incoming viewer access.
- Stop and disconnect controls.

### COM 2 — Management console

- Connection management.
- Media management.
- Recording management.
- Storage management.
- Performance monitoring.
- Centralized logs.
- Advanced settings.

Initialize only the selected role.

Do not load both role bundles during startup.

## 14. Local preferences

Implement or preserve a centralized versioned preferences system.

Suggested schema:

```json
{
  "schemaVersion": 1,
  "general": {
    "role": null,
    "deviceName": "",
    "onboardingCompleted": false,
    "autoLaunch": false
  },
  "appearance": {
    "theme": "system",
    "sidebarCollapsed": false
  },
  "connection": {
    "autoDiscovery": true,
    "autoReconnect": true,
    "reconnectTimeoutSeconds": 60
  },
  "viewer": {
    "adaptiveQuality": true,
    "resolution": "1080p",
    "fps": 30,
    "autoHideToolbar": true
  },
  "media": {
    "profile": "balanced",
    "audioSource": "disabled",
    "playbackVolume": 100
  },
  "recording": {
    "format": "mp4",
    "mode": "automatic-after-authorization",
    "separateStreams": true,
    "segmentation": "per-session",
    "storagePath": null,
    "minimumFreeSpaceGB": 2
  },
  "diagnostics": {
    "refreshIntervalMs": 3000,
    "logRetentionDays": 30,
    "logBatchIntervalSeconds": 30
  },
  "updates": {
    "checkOnLaunch": true
  }
}
```

Adapt this schema to the existing implementation.

Requirements:

- Native durable preference storage.
- Atomic writes.
- Schema validation.
- Safe migrations.
- Missing-file recovery.
- Corrupted-file recovery.
- Unsupported-schema handling.
- Safe storage error handling.
- No conflicting preference sources.

Do not store:

- Session authorization.
- Recording consent.
- Pairing secrets.
- Passwords.
- Encryption keys.
- Active connection state.

## 15. Role-based routing

Suggested routes:

```text
/onboarding

/client
/client/settings
/client/viewer

/console
/console/connection
/console/media
/console/recordings
/console/performance
/console/logs
/console/settings
```

Requirements:

- Route according to saved role.
- Prevent cross-role navigation.
- Prevent incorrect layout flashing.
- Handle invalid routes.
- Preserve lazy loading.
- Keep existing diagnostics accessible.

## 16. Role change

Allow role changes through Settings.

Requirements:

- Display confirmation.
- Preserve existing preferences.
- End any active simulated session after confirmation.
- Clear transient session state.
- Dispose role-specific subscriptions.
- Persist the new role.
- Initialize the new role.
- Navigate to its home page.
- Preserve existing recordings and logs.
- Handle failed preference saves.

---

# PHASE 2.4 — COM 1 Lightweight Client

## 17. COM 1 interface

Build a minimal production-quality client.

```text
┌──────────────────────────────────────────────────────┐
│ DualConnect     COM 1      Settings      ─   □   × │
├──────────────────────────────────────────────────────┤
│                                                      │
│                   Primary Client                     │
│                                                      │
│               Device: WINDOWS-PC                     │
│                                                      │
│                 ● Disconnected                       │
│                                                      │
│                 [ Create Session ]                   │
│                                                      │
│           Connect your companion device              │
│                                                      │
├──────────────────────────────────────────────────────┤
│ Local device ready                  Simulation mode  │
└──────────────────────────────────────────────────────┘
```

Implement:

- Device name.
- Role indicator.
- Connection status.
- Create Session.
- Pairing code presentation.
- Pairing approval dialog.
- Connected session interface.
- Session duration.
- Local authorization controls.
- Screen-sharing status.
- Audio-sharing status.
- Recording status.
- Incoming viewer action.
- Stop Sharing.
- Stop Recording.
- Disconnect.
- Reconnection status.
- Essential Settings.

Do not display:

- Management sidebar.
- Recording library.
- Storage management.
- Advanced performance dashboard.
- Centralized logs.
- Advanced encoding controls.
- Local recording engine.

## 18. COM 1 connected interface

```text
┌──────────────────────────────────────────────────────┐
│ DualConnect     COM 1    ● Connected     ─   □   × │
├──────────────────────────────────────────────────────┤
│                                                      │
│                Connected to COM 2                    │
│                   COMPANION-PC                       │
│                                                      │
│  Screen sharing             Active        [ Stop ] │
│  Audio sharing              Active        [ Stop ] │
│  Recording on COM 2         Recording     [ Stop ] │
│                                                      │
│                [ Open COM 2 Viewer ]                 │
│                                                      │
│                [ Stop All Sharing ]                  │
│                   [ Disconnect ]                     │
│                                                      │
├──────────────────────────────────────────────────────┤
│ Session authorized                  Simulation mode  │
└──────────────────────────────────────────────────────┘
```

Requirements:

- Keep sharing and recording indicators visible.
- Keep local stop controls accessible.
- Maintain independent screen, audio and recording states.
- Do not automatically authorize sharing after pairing.
- Do not allow COM 2 to override local permissions.

## 19. Local authorization

Implement explicit session authorization for:

- COM 1 screen sharing.
- COM 1 audio sharing.
- Recording authorized content on COM 2.

Requirements:

- Permissions unchecked by default.
- Clearly explain each permission.
- Identify recording destination.
- Explain recording may continue when the viewer closes.
- Allow independent authorization and revocation.
- Do not capture microphone audio.
- Do not persist session consent.
- Require fresh authorization when changing sources.
- Stop the corresponding simulated stream when authorization is revoked.

All media and recording behavior remains simulated.

---

# PHASE 2.5 — COM 2 Centralized Management Console

## 20. Console layout

Build the complete COM 2 management console.

Sidebar navigation:

```text
Dashboard
Connection
Media
Recordings
Performance
Logs
Settings
```

Use the existing `ConsoleLayout`.

Requirements:

- Collapsible sidebar.
- Persistent sidebar preference.
- Custom title bar.
- Device role indicator.
- Connection status.
- Responsive content area.
- Page-specific headers.
- Consistent design system.

## 21. COM 2 dashboard

```text
┌──────────────────────────────────────────────────────────────┐
│ DualConnect        COM 2        ● Connected       ─   □   × │
├──────────────┬───────────────────────────────────────────────┤
│ Dashboard    │ Session Overview                              │
│ Connection   │                                               │
│ Media        │ ┌───────────────────────────────────────────┐ │
│ Recordings   │ │                                           │ │
│ Performance  │ │          COM 1 Screen Preview             │ │
│ Logs         │ │                                           │ │
│ Settings     │ └───────────────────────────────────────────┘ │
│              │                                               │
│              │ Audio       Recording       Quality           │
│              │ ▂▄▆▃▅       ● Active        1080p / 30 FPS   │
│              │                                               │
│              │ Outgoing Window        Storage                │
│              │ [ Preview ]            [ Available Space ]    │
│              │                                               │
│              │ [ Open Viewer ] [ Stop Recording ]            │
├──────────────┴───────────────────────────────────────────────┤
│ Session status                              Simulation mode  │
└──────────────────────────────────────────────────────────────┘
```

Dashboard components:

- Connected device information.
- Session duration.
- Incoming COM 1 screen preview.
- Incoming audio indicator.
- Outgoing COM 2 window preview.
- Recording status.
- Recording duration.
- Current quality profile.
- Storage status.
- Connection health.
- Viewer action.
- Media management action.
- Recording management action.
- Disconnect action.

Requirements:

- Use clearly labeled simulated previews.
- Do not display fabricated live data as actual measurements.
- Display meaningful disconnected and empty states.
- Avoid excessive dashboard cards.
- Load detailed modules only when requested.

## 22. Centralized controls

COM 2 manages:

- Connection requests.
- Incoming stream presentation.
- Outgoing window selection.
- Media quality settings.
- Audio playback volume.
- Authorized recording.
- Recording library.
- Storage configuration.
- Device performance monitoring.
- Centralized logs.
- Approved device configuration.

COM 2 cannot override COM 1 local permissions.

---

# PHASE 2.6 — Connection and Session Management

## 23. Connection workflow

COM 1 creates the session.

COM 2 joins the session.

```text
COM 1 Creates Session
          |
Generate Pairing Code
          |
COM 2 Discovers Device
          |
Enter Pairing Code
          |
COM 1 Approves Request
          |
Simulated Connection Established
          |
Separate Media Authorization
          |
Authorized Session
```

Implement complete mock connection orchestration.

## 24. Device discovery

Implement simulated:

- Automatic LAN discovery.
- Available device list.
- Device refresh.
- Manual IP address entry.
- Device unavailable state.
- Discovery failure state.

Do not perform actual network scanning or socket communication.

## 25. Pairing

Requirements:

- Six-digit pairing code.
- Five-minute expiration.
- Maximum five failed attempts per mock code.
- Regenerate expired code.
- Explicit COM 1 approval.
- Reject pairing requests.
- Cancel pairing.
- Handle incorrect codes.
- Handle expired requests.
- Remember trusted-device preference in the simulated workflow.

Mock trusted-device entries must not be treated as actual authentication credentials.

Actual encrypted pairing belongs to Phase 3.

## 26. Connection state machine

Suggested states:

```typescript
type ConnectionStatus =
  | "disconnected"
  | "discovering"
  | "creating"
  | "waiting-for-companion"
  | "pairing"
  | "awaiting-approval"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnecting"
  | "failed";
```

Requirements:

- Centralized state transitions.
- Prevent invalid transitions.
- Prevent duplicate requests.
- Support cancellation.
- Clear transient state on disconnect.
- Maintain independent media and recording states.

## 27. Trusted devices

Implement mock trusted-device management:

- Device name.
- Device role.
- Last connected information.
- Remember device.
- Forget device.
- Revoke simulated trust.
- Confirmation before removal.

Do not store actual authentication secrets.

## 28. Reconnection

Implement:

- Automatic simulated reconnect.
- Maximum timeout: 60 seconds.
- Remaining-time display.
- Cancel reconnect.
- Retry status.
- Successful reconnection.
- Reconnection failure.
- Intentional disconnect handling.

Suggested retry schedule:

```text
1 second
3 seconds
7 seconds
15 seconds
30 seconds
Until the 60-second deadline
```

Requirements:

- Do not reconnect after intentional disconnection.
- Do not reconnect after trust revocation.
- Restore only valid authorized session states.
- Require fresh authorization when previous consent is invalid.
- Clean up timers and subscriptions.

---

# PHASE 2.7 — Viewer and Media Management

## 29. Bidirectional viewer architecture

```text
COM 1 Screen + Authorized Audio
              |
              v
          COM 2 Viewer

COM 2 Selected Application Window
              |
              v
          COM 1 Viewer
```

Implement the viewer UI using simulated media.

No actual screen capture, audio streaming or WebRTC.

## 30. Viewer modes

Implement:

- Embedded viewer.
- Detached viewer window.
- Fullscreen viewer.

Defaults:

- COM 1: fullscreen viewer.
- COM 2: embedded viewer.

Requirements:

- Create detached windows only on demand.
- Prevent duplicate detached viewer windows.
- Preserve the active session when the viewer closes.
- Dispose viewer-specific resources.
- Do not initialize actual media decoders.
- Keep recording state independent from viewer state.

## 31. Viewer toolbar

Implement:

- Fullscreen.
- Exit fullscreen.
- Fit to window.
- Actual size.
- Zoom in.
- Zoom out.
- Reset zoom.
- Pause local playback.
- Resume local playback.
- Detach viewer.
- Return to main window.
- Close viewer.
- Quality indicator.
- Audio playback control where applicable.

Zoom range:

- 50% to 200%.

Toolbar behavior:

- Auto-hide in fullscreen.
- Reappear on pointer movement or keyboard interaction.
- Preserve visible sharing and recording status.
- Support keyboard accessibility.

## 32. Keyboard shortcuts

Implement application-scoped shortcuts:

| Shortcut         | Action                         |
| ---------------- | ------------------------------ |
| F11              | Toggle fullscreen              |
| Esc              | Exit fullscreen                |
| Ctrl + Plus      | Zoom in                        |
| Ctrl + Minus     | Zoom out                       |
| Ctrl + 0         | Reset zoom                     |
| Ctrl + Shift + V | Open viewer                    |
| Space            | Pause or resume local playback |
| Alt + F4         | Standard window close          |

Requirements:

- Avoid unnecessary global keyboard hooks.
- Do not interfere with text inputs.
- Do not intercept unrelated application shortcuts.
- Preserve normal Windows behavior.

## 33. Media management page

Implement:

- Incoming stream preview.
- Outgoing stream preview.
- Screen source selection.
- Audio source selection.
- Quality profile.
- Resolution.
- Frame rate.
- Adaptive quality.
- Playback volume.
- Requested versus effective quality.
- Stream availability.
- Stream errors.

### Quality profiles

| Profile      | Suggested resolution | FPS |
| ------------ | -------------------- | --: |
| Performance  | 720p                 |  30 |
| Balanced     | 1080p                |  30 |
| High quality | 1080p                |  60 |

Default: Balanced.

Manual resolution options:

- 720p.
- 1080p.
- 1440p.
- Original.

Frame-rate options:

- 15 FPS.
- 30 FPS.
- 60 FPS.

Requirements:

- Automatic quality reduction during simulated network degradation.
- Automatic quality restoration when conditions improve.
- Manual override.
- Automatic supported encoding fallback simulation.
- Display effective quality separately from requested quality.

## 34. Audio management

COM 1 source options:

- Selected application audio.
- System audio.
- Disabled.

COM 2 playback:

- Volume.
- Mute.
- Unmute.
- Audio availability indicator.

Requirements:

- No microphone capture.
- Explicit local authorization.
- No silent fallback to broader system audio.
- Audio failure must not stop an otherwise healthy screen stream.
- Document Windows 10 application-specific audio limitations.

## 35. Media state architecture

Maintain independent state machines for:

- Incoming screen.
- Outgoing screen.
- Audio.
- Viewer.
- Recording.
- Connection.

Suggested media states:

```typescript
type MediaStatus =
  | "unavailable"
  | "not-authorized"
  | "authorized"
  | "starting"
  | "active"
  | "paused"
  | "interrupted"
  | "stopping"
  | "failed";
```

Do not represent authorization alone as active transmission.

---

# PHASE 2.8 — Automatic Recording and Storage Management

## 36. Recording architecture

Recording must be centralized on COM 2.

```text
Authorized COM 1 Screen + Audio
                  |
                  v
            COM 2 Recorder
                  |
                  v
           COM1_Screen.mp4


Authorized COM 2 Window
                  |
                  v
            COM 2 Recorder
                  |
                  v
           COM2_Window.mp4
```

Implement simulated recording workflows only.

Do not implement actual MP4 generation or media recording engines.

## 37. Automatic recording

Requirements:

- Start recording automatically after explicit authorization and stream availability.
- Start each authorized stream independently.
- Record both authorized shared streams as separate files.
- Keep recording active when the viewer is paused or closed.
- Display visible recording indicators on both devices.
- Allow COM 1 to stop recording its shared content.
- Allow COM 2 to stop recording.
- Stop recording when relevant authorization is revoked.
- Finalize simulated recordings when the session ends.
- Do not create recording files on COM 1.
- Do not upload recordings to cloud storage.

Pairing approval must not automatically grant recording consent.

## 38. Recording state machine

Suggested states:

```typescript
type RecordingStatus =
  | "unavailable"
  | "awaiting-authorization"
  | "ready"
  | "starting"
  | "recording"
  | "interrupted"
  | "finalizing"
  | "completed"
  | "recovery-required"
  | "failed";
```

Maintain separate recording states for COM 1 and COM 2 streams.

Recording failure must not automatically terminate a healthy live session.

## 39. Recording organization

Final recording design:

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

- One session directory.
- Separate final MP4 files.
- Per-session recording segmentation.
- Independent stream availability.
- Session metadata.
- Recording duration.
- Device information.
- Stream information.
- Recording interruptions and gaps.

Future internal recoverable segments may be used for crash recovery.

Do not generate fake playable MP4 files during Phase 2.

## 40. Recording storage

Implement:

- Default recording directory presentation.
- Custom directory selection.
- Native directory picker where required.
- Storage path validation.
- Available disk space display.
- Minimum free-space setting.
- Storage warning.
- Recording storage preferences.

Default minimum free space: 2 GB.

Requirements:

- Prevent simulated recording start when storage is insufficient.
- Simulate safe finalization when the storage threshold is reached.
- Preserve existing recordings.
- Do not automatically delete recordings.
- Apply storage path changes to subsequent recording sessions.
- Clearly distinguish actual local disk information from simulated recording data.

## 41. Recording library

Implement COM 2 recording library.

Features:

- Grid view.
- List view.
- Search.
- Date filtering.
- Session filtering.
- Sorting.
- Recording details.
- Session details.
- Duration.
- File size.
- Stream availability.
- Rename.
- Delete confirmation.
- Open file location.
- External player action.
- Export action.

Requirements:

- Use Windows external media player for actual supported files.
- Do not build an internal media player.
- Clearly label mock recording entries.
- Do not attempt to open nonexistent mock files.
- Restrict real file operations to authorized paths.
- Do not delete actual user files without confirmation.
- Preserve recordings until manually deleted.

## 42. Recording recovery

Implement simulated recovery scenarios:

- Network interruption.
- Recording interruption.
- Storage exhaustion.
- Application crash recovery.
- Missing stream.
- Failed finalization.

Requirements:

- Automatic recovery attempt.
- Preserve recoverable recording metadata.
- Display recovery-required status.
- Resume only authorized recording.
- Show interruption gaps.
- Do not report unsuccessful recovery as completed.

Actual crash-safe MP4 recovery belongs to Phase 8.

---

# PHASE 2.9 — Performance Monitoring and Centralized Logs

## 43. Performance monitoring

Implement COM 2 performance dashboard.

Display separate device sections:

- COM 1.
- COM 2.

### Application metrics

- Application CPU.
- Native memory.
- Total application memory.
- Private bytes.
- GPU usage where available.
- Application uptime.

### Aggregate device metrics

- Total CPU usage.
- Total RAM usage.
- GPU usage where available.
- Disk usage.
- Available storage.

### Future media metrics

- Bitrate.
- Frame rate.
- Resolution.
- Latency.
- Packet loss.
- Dropped frames.
- Network throughput.

Requirements:

- Use actual local native metrics where supported.
- Use clearly labeled mock remote metrics.
- Display unavailable metrics as unavailable.
- Do not substitute fabricated values for unavailable measurements.
- Collect metrics only when the Performance page is active.
- Suggested refresh interval: three seconds.
- Stop polling when leaving the page or minimizing the application.
- Avoid background monitoring when not required.

Implementing the performance dashboard is a feature requirement, not a requirement to execute extended performance benchmarks.

## 44. Centralized logging

Both devices retain local diagnostic logs.

COM 2 provides centralized access.

```text
COM 1 Local Logs
        |
        | Simulated synchronization
        v
COM 2 Centralized Log Interface
        ^
        |
COM 2 Local Logs
```

Requirements:

- Both devices retain logs.
- Centralized COM 2 access.
- Batch synchronization every 30 seconds in the simulated workflow.
- Immediate simulated critical-error notifications.
- Local retention when disconnected.
- Deduplication.
- Bounded queues.
- Thirty-day log retention.
- No unnecessary background log polling.

Actual authenticated log synchronization belongs to a later project phase.

## 45. Log structure

Suggested log model:

```typescript
interface DiagnosticLog {
  id: string;
  timestamp: string;
  deviceRole: "COM1" | "COM2";
  sessionId?: string;
  severity: "debug" | "info" | "warning" | "error" | "critical";
  module: string;
  code?: string;
  message: string;
  metadata?: Record<string, unknown>;
}
```

Requirements:

- Structured events.
- Sanitized metadata.
- Consistent timestamps.
- Device identification.
- Session correlation.
- Severity classification.

Never log:

- Pairing codes.
- Passwords.
- Authentication tokens.
- Encryption keys.
- Captured screen content.
- Captured audio content.
- Unnecessary private information.

## 46. Logs interface

Implement:

- All devices filter.
- COM 1 filter.
- COM 2 filter.
- Severity filter.
- Module filter.
- Date filter.
- Search.
- Sort.
- Log details.
- Copy selected log.
- Export logs.
- Refresh.
- Empty state.
- Error state.

Use bounded or paginated rendering for large log collections.

Do not delete recording files during log cleanup.

---

# PHASE 2.10 — Settings, Notifications and Recovery

## 47. Settings architecture

COM 2 contains advanced settings.

COM 1 contains essential local settings.

### COM 2 settings categories

```text
General
Appearance
Connection
Display and Media
Audio
Recording and Storage
Device Configuration
Privacy and Security
Notifications
Keyboard Shortcuts
Developer Diagnostics
About
```

## 48. General settings

Implement:

- Device name.
- Current role.
- Change role.
- Application version.
- Manual launch preference information.

Keep automatic startup disabled.

## 49. Appearance settings

Implement:

- System theme.
- Light theme.
- Dark theme.
- Sidebar preference.
- Consistent theme preview.

## 50. Connection settings

Implement:

- Automatic discovery preference.
- Automatic reconnect preference.
- Manual IP fallback.
- Trusted-device management.
- Reconnect timeout information.

Actual discovery and authentication remain simulated.

## 51. Display and media settings

Implement:

- Default viewer mode.
- Resolution.
- Frame rate.
- Quality profile.
- Adaptive quality.
- Toolbar auto-hide.
- Encoding fallback preference.

Apply changes through typed service contracts.

## 52. Recording and storage settings

COM 2 only:

- Recording destination.
- Automatic authorized recording.
- Separate-stream recording information.
- MP4 format information.
- Per-session organization.
- Minimum free disk space.
- External playback.
- Manual retention policy.

Automatic recording preference does not replace per-session consent.

## 53. Device configuration

COM 2 may manage approved device settings.

Requirements:

- Display COM 1 and COM 2 configuration separately.
- Simulate remote configuration requests.
- Display pending, accepted and rejected states.
- Persist approved device preferences.
- Do not allow COM 2 to override COM 1 permissions.
- Do not allow remote configuration to enable unauthorized capture.
- Require local approval for sensitive configuration changes.

Actual remote configuration transport belongs to a future phase.

## 54. Privacy and security

Implement:

- Trusted-device management.
- Forget device.
- Local permission information.
- Sharing authorization information.
- Recording authorization information.
- Session consent information.
- View-only access information.
- Local storage information.

Do not claim actual encryption or secure authentication has been implemented when only mock services exist.

## 55. Settings Save and Cancel

Requirements:

- Maintain a settings draft.
- Save only after validation.
- Cancel restores persisted values.
- Detect unsaved changes.
- Confirm before leaving with unsaved changes.
- Handle failed saves.
- Apply live media controls separately from settings drafts.
- Preserve theme and role preferences.
- Confirm before resetting preferences.
- Do not delete recordings or logs during preference reset.

## 56. Developer diagnostics

Move or integrate existing foundation diagnostics into Settings.

Preserve:

- Application information.
- System information.
- Backend status.
- IPC ping.
- Module inventory.
- Heavy media initialization status.
- Structured error demonstration.
- Diagnostic export where supported.

Requirements:

- On-demand initialization.
- No unnecessary background polling.
- Refresh only while visible.
- Stop polling when hidden or minimized.
- Keep diagnostics lightweight.

## 57. Notifications

Implement:

- In-app notifications.
- Windows native notifications where supported.
- Success messages.
- Information messages.
- Warning messages.
- Persistent critical-error banners.

Suggested durations:

- Success: three seconds.
- Information: five seconds.
- Warnings: persistent when action is required.
- Critical errors: persistent until acknowledged or resolved.

Notification scenarios:

- Connection established.
- Pairing failed.
- Device unavailable.
- Connection interrupted.
- Connection restored.
- Screen source closed.
- Audio unavailable.
- Recording started.
- Recording stopped.
- Recording failed.
- Storage low.
- Update available.

Clearly label simulated events.

## 58. Recovery and failure isolation

Implement independent recovery behavior.

| Failure                     | Expected behavior                              |
| --------------------------- | ---------------------------------------------- |
| Network interruption        | Attempt simulated reconnect                    |
| Reconnect timeout           | Return to disconnected state                   |
| Screen source failure       | Stop affected stream                           |
| Audio failure               | Preserve healthy screen stream                 |
| Viewer failure              | Preserve authorized recording where applicable |
| Recording failure           | Preserve healthy live session                  |
| Storage exhaustion          | Safely finalize simulated recording            |
| Log synchronization failure | Preserve local logs                            |
| Encoding failure            | Simulate supported fallback                    |
| Permission revocation       | Stop affected activity                         |
| Application restart         | Restore preferences, not session consent       |

Requirements:

- Avoid permanent loading states.
- Provide actionable error messages.
- Support Retry and Cancel.
- Dispose failed operation resources.
- Prevent duplicate recovery attempts.
- Do not restore invalid authorization.

## 59. Application exit

When an active simulated session exists:

- Display exit confirmation.
- Explain sharing will stop.
- Explain recording will be finalized.
- Provide Cancel and Exit.

On exit:

- Stop simulated sharing.
- Clear session authorization.
- Finalize simulated recording state.
- Dispose timers.
- Dispose subscriptions.
- Close detached viewer windows.
- Preserve preferences.
- Perform clean shutdown.

## 60. Update management

Implement update notification UI.

Requirements:

- Simulate update availability once per application launch.
- Display current version.
- Display available version.
- Display release information.
- Provide update action presentation.
- Provide dismiss action.
- Prevent automatic restart during active sessions.

Do not implement actual update downloading or installation.

Future update packages must be signature-verified.

---

# SHARED IMPLEMENTATION ARCHITECTURE

## 61. Frontend organization

Adapt the existing structure toward:

```text
src/
├── app/
│   ├── initialization/
│   ├── routing/
│   └── providers/
├── components/
│   ├── common/
│   ├── TitleBar/
│   ├── Sidebar/
│   ├── StatusBar/
│   └── Notifications/
├── layouts/
│   ├── AppLayout.tsx
│   ├── ClientLayout.tsx
│   ├── ConsoleLayout.tsx
│   ├── OnboardingLayout.tsx
│   └── ViewerLayout.tsx
├── features/
│   ├── onboarding/
│   ├── primary-client/
│   ├── management-console/
│   ├── connection/
│   ├── viewer/
│   ├── media/
│   ├── recording/
│   ├── performance/
│   ├── logs/
│   ├── settings/
│   ├── diagnostics/
│   ├── recovery/
│   └── updates/
├── services/
│   ├── contracts/
│   ├── ipc/
│   └── mocks/
├── stores/
├── themes/
├── hooks/
├── types/
├── utils/
└── tests/
```

Requirements:

- Reuse existing files.
- Avoid unnecessary restructuring.
- Avoid duplicate components.
- Avoid duplicate providers.
- Avoid circular dependencies.
- Keep feature modules independently testable.
- Preserve lazy loading.
- Do not create unnecessary empty folders.

## 62. Rust architecture

Preserve the existing Cargo workspace:

```text
src-tauri/
crates/
├── core/
├── connection/
├── screen/
├── audio/
├── media/
├── recording/
├── storage/
├── security/
├── diagnostics/
└── windows-native/
```

Use actual existing crate names.

Requirements:

- Preserve module boundaries.
- Keep native IPC strongly typed.
- Preserve structured errors.
- Implement only necessary native desktop functionality.
- Keep heavy media modules uninitialized.
- Do not implement actual networking or media engines.
- Do not move raw media frames through React IPC.

## 63. Service contracts

Implement reusable, replaceable service interfaces:

```text
PreferencesService
DeviceService
ConnectionService
SessionService
AuthorizationService
MediaService
ViewerService
RecordingService
StorageService
PerformanceService
DiagnosticLogService
NotificationService
UpdateService
```

Requirements:

- Keep interfaces independent from mock implementations.
- Separate UI from service logic.
- Use typed request and response models.
- Use structured errors.
- Support cancellation.
- Support resource cleanup.
- Support deterministic mock scenarios.
- Prepare future replacement with native Rust services.

Do not duplicate existing contracts unnecessarily.

## 64. Mock service architecture

Implement mock services for:

- Device discovery.
- Pairing.
- Session establishment.
- Media authorization.
- Screen streaming.
- Audio streaming.
- Recording.
- Recording recovery.
- Remote configuration.
- Remote performance metrics.
- Log synchronization.
- Network interruption.
- Reconnection.
- Update availability.

Requirements:

- No actual network communication.
- No actual screen capture.
- No actual audio capture.
- No actual MP4 generation.
- No fake security guarantees.
- Clearly identify simulation mode.
- Deterministic success and failure scenarios.
- Configurable simulated delays.
- Clean cancellation.
- No automatic fabricated peer activity outside explicit simulation workflows.

## 65. Zustand state management

Use focused stores or slices:

```text
preferencesStore
settingsDraftStore
connectionStore
sessionStore
authorizationStore
viewerStore
mediaStore
recordingStore
performanceStore
diagnosticsStore
notificationStore
updateStore
```

Adapt names to existing conventions.

Requirements:

- Single authoritative source for each state domain.
- Focused selectors.
- Avoid unnecessary global re-renders.
- Keep persistent preferences separate from transient state.
- Keep connection, media, viewer and recording states independent.
- Clean up role-specific subscriptions.
- Clear transient state on disconnect and role change.
- Do not persist session consent.

## 66. Security and privacy requirements

Mandatory:

- Explicit local authorization.
- Separate pairing and sharing consent.
- Separate recording consent.
- Visible sharing indicators.
- Visible recording indicators.
- Accessible local stop controls.
- View-only collaboration.
- No remote keyboard or mouse control.
- No unauthorized capture.
- No hidden recording.
- No screen-sharing exclusion.
- No application concealment.
- No unrestricted shell access.
- No arbitrary filesystem access.
- Least-privilege Tauri capabilities.
- Restrictive CSP.
- Validated IPC inputs.
- Sanitized errors and logs.
- No secrets in source code.
- No cloud uploads.

COM 2 must never override COM 1 local authorization.

## 67. Performance-conscious implementation

Follow lightweight architecture principles throughout development.

- Role-based lazy loading.
- No COM 2 management initialization on COM 1.
- No recording engine on COM 1.
- No unnecessary WebView instances.
- No unnecessary polling.
- On-demand diagnostics.
- On-demand performance monitoring.
- Focused Zustand subscriptions.
- Selective Material UI imports.
- Avoid duplicate event listeners.
- Dispose timers.
- Dispose subscriptions.
- Dispose detached viewer resources.
- Keep heavy media modules inactive.
- Avoid unnecessary dependencies.
- Avoid speculative optimization.

Do not perform extended performance benchmarking during intermediate feature implementation.

---

# PHASE 2.11 — COMPREHENSIVE TESTING AND OPTIMIZATION

## 68. Full functional validation

After Phase 2.3 through Phase 2.10 are implemented, execute comprehensive validation.

Test:

- First-launch onboarding.
- Both device roles.
- Role persistence.
- Role changes.
- Theme persistence.
- Native window controls.
- Sidebar behavior.
- Connection workflows.
- Pairing workflows.
- Authorization workflows.
- Viewer modes.
- Media controls.
- Automatic recording simulation.
- Recording library.
- Storage settings.
- Performance dashboard.
- Centralized logs.
- Settings Save and Cancel.
- Notifications.
- Reconnection.
- Recovery.
- Application exit.
- Resource cleanup.

## 69. Automated quality checks

Use existing package scripts.

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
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

Requirements:

- Preserve existing tests.
- Add meaningful feature-specific tests.
- Fix failed tests.
- Do not remove tests merely to achieve passing results.
- Record actual exit codes and test counts.

## 70. Native desktop validation

Validate the actual Tauri application.

Test:

- Windows 11.
- Windows 10 where an appropriate test environment is available.
- Native window controls.
- Window resizing.
- Fullscreen.
- Detached viewer lifecycle.
- Windows Snap.
- Available DPI scaling configurations.
- Keyboard accessibility.
- Native IPC.
- Preferences.
- Native notifications.
- Directory picker.
- Application shutdown.

Document unavailable environments.

## 71. Final performance optimization

Perform comprehensive performance validation once at this stage.

Existing performance targets:

| Metric                  | Target                    |
| ----------------------- | ------------------------- |
| Startup                 | ≤2 seconds                |
| Idle CPU                | ≤1%                       |
| Native idle working set | ≤50 MB                    |
| Original total idle RAM | ≤150 MB                   |
| Installer size          | ≤15 MB excluding WebView2 |

Future media targets:

| Metric               | Target         |
| -------------------- | -------------- |
| Default quality      | 1080p / 30 FPS |
| LAN latency          | ≤150 ms        |
| Continuous operation | 8 hours        |

Future media targets cannot be validated using Phase 2 mock services.

Investigate:

- Startup variability.
- Role-specific bundle sizes.
- WebView2 memory overhead.
- Repeated interaction memory growth.
- Unnecessary background tasks.
- Unreleased subscriptions.
- Detached viewer resource cleanup.
- Delayed WebView2 process shutdown.

Use appropriate final benchmarking and interaction testing.

Do not perform unnecessary repetitive measurements.

The historical 150 MB total memory target remains unresolved.

Do not silently adopt alternative memory budgets.

If a target cannot be achieved:

- Document actual results.
- Explain identified causes.
- Document optimization attempts.
- Recommend evidence-based alternatives.
- Request approval for any target revision.

Do not artificially manipulate memory measurements.

---

# PHASE 2.12 — RELEASE BUILD AND DOCUMENTATION

## 72. Version management

Finalize Phase 2 version:

```text
0.2.0
```

Update relevant version locations consistently:

- package.json.
- Package lockfile where required.
- Cargo manifests.
- Tauri configuration.
- Application About screen.
- Documentation.

## 73. Final release build

Execute the existing Tauri release build command.

Generate:

- Windows x64 release executable.
- NSIS EXE installer.
- MSI installer.

Record:

- Artifact names.
- Artifact sizes.
- SHA-256 checksums.
- Build results.
- Signing status.
- WebView2 requirements.

Request approval before installing or uninstalling on the host.

Do not bypass Windows security warnings.

Do not publish unsigned installers.

## 74. Final documentation

Maintain concise progress documentation during implementation.

At Phase 2.12, create or update the required final documentation:

```text
docs/
├── PROJECT_BLUEPRINT.md
├── ARCHITECTURE.md
├── DEVELOPMENT_ROADMAP.md
├── PHASE_2_PROGRESS.md
├── UI_UX_DESIGN.md
├── DESIGN_SYSTEM.md
├── ROLE_BASED_ARCHITECTURE.md
├── PREFERENCES_SCHEMA.md
├── STATE_MANAGEMENT.md
├── SERVICE_CONTRACTS.md
├── MOCK_SERVICE_GUIDE.md
├── RECORDING_DESIGN.md
├── CENTRALIZED_LOGGING_DESIGN.md
├── SECURITY_DESIGN.md
├── PERFORMANCE_TARGETS.md
├── PHASE_2_PERFORMANCE_REPORT.md
├── PHASE_2_TEST_REPORT.md
├── PHASE_2_REPORT.md
├── PHASE_3_READINESS.md
└── KNOWN_LIMITATIONS.md
```

Reuse existing documentation.

Consolidate overlapping documents where practical.

Do not generate redundant reports.

Update README with:

- Application overview.
- Technology stack.
- Setup instructions.
- Development commands.
- Device roles.
- Current features.
- Simulation limitations.
- Build instructions.
- Future roadmap.

Capture a small set of actual final application screenshots.

## 75. Git completion

Requirements:

- Review completed feature changes.
- Verify repository cleanliness.
- Perform secret scanning.
- Preserve existing Git history.
- Ensure all implementation steps are committed.
- Verify existing GitHub Actions configuration.
- Push only to the intended repository and branch.
- Do not force-push.
- Do not publish release binaries without approval.
- Do not merge into main without approval.

---

# FINAL ACCEPTANCE CRITERIA

## 76. Application foundation

- [ ] Existing Tauri architecture preserved.
- [ ] Existing Rust workspace preserved.
- [ ] Single executable and installer architecture.
- [ ] Professional design system.
- [ ] Custom title bar.
- [ ] System, light and dark themes.
- [ ] Responsive application layouts.

## 77. Onboarding and preferences

- [ ] First-launch role selection.
- [ ] COM 1 role.
- [ ] COM 2 role.
- [ ] Automatic hostname detection.
- [ ] Persistent device preferences.
- [ ] Role persistence.
- [ ] Role-based lazy loading.
- [ ] Role change confirmation.
- [ ] Preference recovery.

## 78. COM 1 client

- [ ] Minimal client interface.
- [ ] No management sidebar.
- [ ] Create session workflow.
- [ ] Pairing approval.
- [ ] Local screen authorization.
- [ ] Local audio authorization.
- [ ] Recording authorization.
- [ ] Visible sharing status.
- [ ] Visible recording status.
- [ ] Incoming viewer access.
- [ ] Independent stop controls.
- [ ] Disconnect workflow.
- [ ] Reconnection presentation.

## 79. COM 2 console

- [ ] Centralized dashboard.
- [ ] Collapsible sidebar.
- [ ] Connection management.
- [ ] Incoming screen preview.
- [ ] Incoming audio indicator.
- [ ] Outgoing window preview.
- [ ] Media management.
- [ ] Recording management.
- [ ] Performance dashboard.
- [ ] Centralized logs.
- [ ] Advanced settings.

## 80. Connection and viewer

- [ ] Mock device discovery.
- [ ] Manual IP fallback.
- [ ] Six-digit pairing.
- [ ] Pairing expiration.
- [ ] Trusted-device management UI.
- [ ] Independent session authorization.
- [ ] Automatic reconnect simulation.
- [ ] Sixty-second reconnect timeout.
- [ ] Embedded viewer.
- [ ] Detached viewer.
- [ ] Fullscreen viewer.
- [ ] Viewer toolbar.
- [ ] Zoom controls.
- [ ] Keyboard shortcuts.
- [ ] Adaptive quality simulation.
- [ ] Audio playback controls.

## 81. Recording and storage

- [ ] Automatic authorized recording simulation.
- [ ] Independent stream recording.
- [ ] Separate MP4 output design.
- [ ] COM 2-only recording architecture.
- [ ] Per-session organization.
- [ ] Viewer-independent recording.
- [ ] Recording stop controls.
- [ ] Storage selection.
- [ ] Two GB minimum free-space handling.
- [ ] Recording library.
- [ ] Grid and list views.
- [ ] External playback action.
- [ ] Recording recovery simulation.

## 82. Monitoring and settings

- [ ] Application performance metrics.
- [ ] Aggregate device metrics.
- [ ] On-demand metric collection.
- [ ] Local logs on both devices.
- [ ] Centralized COM 2 log interface.
- [ ] Thirty-second simulated log synchronization.
- [ ] Immediate critical-error notifications.
- [ ] Thirty-day log retention.
- [ ] Settings Save and Cancel.
- [ ] Approved device configuration.
- [ ] Privacy settings.
- [ ] Developer diagnostics.
- [ ] Notifications.
- [ ] Error recovery.
- [ ] Active-session exit confirmation.
- [ ] Update notification simulation.

## 83. Final quality and delivery

- [ ] Existing tests preserved.
- [ ] New feature tests implemented.
- [ ] Frontend validation passed.
- [ ] Rust validation passed.
- [ ] Native desktop validation completed.
- [ ] Final performance investigation completed.
- [ ] Security review completed.
- [ ] Release build completed.
- [ ] NSIS installer generated.
- [ ] MSI installer generated.
- [ ] Documentation completed.
- [ ] Remaining limitations documented.
- [ ] Phase 3 readiness assessed.

---

# EXECUTION RULES

## 84. Development execution

Follow this cycle for each remaining intermediate step:

```text
Inspect Existing Implementation
              |
Implement Missing Features
              |
Run Essential Validation
              |
Fix Implementation Errors
              |
Commit Changes
              |
Update Concise Progress
              |
Continue Next Step
```

Do not spend excessive time producing intermediate reports.

Do not repeat completed implementation.

Do not repeatedly rebuild installers.

Do not perform extended performance tests before Phase 2.11.

Do not stop after each intermediate step unless a genuine blocker requires user input.

## 85. Phase 2 scope boundary

Phase 2 implements:

- Complete desktop UI.
- Actual local preferences.
- Actual native window management.
- Actual supported local diagnostics.
- Actual supported local desktop integrations.
- Typed service contracts.
- Mock connection workflows.
- Mock media workflows.
- Mock recording workflows.
- Mock remote management workflows.

Phase 2 does not implement:

- Actual LAN discovery.
- Actual encrypted device pairing.
- Actual network transport.
- Actual screen capture.
- Actual audio capture.
- Actual WebRTC streaming.
- Actual hardware encoding.
- Actual MP4 recording.
- Actual remote log synchronization.
- Actual remote configuration transport.
- Actual remote performance collection.
- Actual update installation.
- Remote keyboard or mouse control.

These belong to subsequent project phases.

## 86. Final report

After completing Phase 2, provide:

1. Completed development steps.
2. Features implemented.
3. Actual versus simulated functionality.
4. Important files created or modified.
5. Native IPC commands added.
6. Frontend and Rust test results.
7. Native desktop validation results.
8. Final performance results.
9. Release artifact information.
10. Git branch and commit information.
11. Security findings.
12. Remaining limitations.
13. Pending user approvals.
14. Phase 3 implementation prerequisites.

Select exactly one final status:

```text
READY FOR PHASE 3
```

```text
PARTIALLY READY — ACTION REQUIRED
```

```text
BLOCKED — PREREQUISITES REQUIRED
```

Do not fabricate results.

Do not declare readiness while mandatory validations or required approvals remain unresolved.

## 87. Final instruction

Continue from the existing DualConnect repository.

Identify completed steps and implement only remaining functionality.

Prioritize feature completion.

Preserve correctness, security, maintainability and lightweight architecture.

Complete Phase 2.3 through Phase 2.10 using essential validation only.

Perform comprehensive testing and optimization once in Phase 2.11.

Perform final release builds and documentation in Phase 2.12.

Do not implement Phase 3.

**Start completing the remaining DualConnect Phase 2 implementation now.**
