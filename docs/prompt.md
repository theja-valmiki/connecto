# DualConnect — Phase 7: Windows Desktop Integration & Viewer Window Management

## 1. Objective

- Act as a Senior Windows Native Application Engineer, Rust Developer, Tauri Developer and React TypeScript Developer.
- Continue development of the existing DualConnect application.
- Implement Windows virtual desktop compatibility.
- Implement professional native viewer window management.
- Improve COM 1 fullscreen viewer accessibility.
- Support multiple monitors.
- Implement application-scoped keyboard shortcuts.
- Preserve simultaneous bidirectional video streaming and COM 1 audio streaming.
- Preserve the lightweight COM 1 architecture.
- Follow the feature-first development approach.
- Do not implement Phase 8 or subsequent phases.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branch strategy:

```text
main
develop
feature/phase-7-windows-integration
```

Requirements:

- Inspect existing repository status.
- Verify Phase 6 implementation.
- Continue from the verified Phase 6 integration commit.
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
docs/PHASE_6_REPORT.md
docs/PHASE_7_READINESS.md
docs/BIDIRECTIONAL_MEDIA_ARCHITECTURE.md
docs/AUDIO_CAPTURE_ARCHITECTURE.md
docs/MEDIA_PIPELINE.md
docs/WEBRTC_ARCHITECTURE.md
docs/SECURITY_DESIGN.md
docs/KNOWN_LIMITATIONS.md
```

Verify:

- Authenticated LAN connection.
- COM 1 to COM 2 video streaming.
- COM 2 to COM 1 application window streaming.
- COM 1 to COM 2 audio streaming.
- Existing fullscreen viewer.
- Existing detached viewer.
- Existing custom title bar.
- Native window controls.
- Existing keyboard shortcuts.
- Role-based initialization.
- Media lifecycle independence.
- Network recovery.
- Resource cleanup.

Reuse existing implementations.

Resolve essential prerequisites before proceeding.

## 4. Technology stack

Preserve the existing stack.

| Layer                         | Technology                          |
| ----------------------------- | ----------------------------------- |
| Desktop framework             | Tauri 2                             |
| Frontend                      | React + TypeScript                  |
| UI                            | Material UI                         |
| State management              | Zustand                             |
| Native backend                | Rust                                |
| Windows integration           | windows-rs                          |
| Native window management      | Tauri Window APIs                   |
| Virtual desktop compatibility | Documented Windows APIs             |
| Graphics integration          | Existing Direct3D 11 implementation |
| Media transport               | Existing WebRTC implementation      |
| Audio                         | Existing WASAPI implementation      |

Prefer official Windows and Tauri APIs.

Do not introduce unnecessary dependencies, system services, kernel drivers or external processes.

## 5. Phase 7 development roadmap

| Step | Feature                               |
| ---- | ------------------------------------- |
| 7.1  | Native window management foundation   |
| 7.2  | Windows virtual desktop compatibility |
| 7.3  | COM 1 viewer window management        |
| 7.4  | Fullscreen and detached viewer        |
| 7.5  | Multiple monitor support              |
| 7.6  | Keyboard shortcuts                    |
| 7.7  | Window preferences and restoration    |
| 7.8  | Background media lifecycle            |
| 7.9  | Windows notifications                 |
| 7.10 | Sleep, wake and display recovery      |
| 7.11 | Security and resource cleanup         |
| 7.12 | Functional validation and closure     |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Windows desktop architecture

```text
COM 1 — Windows Computer
          |
          ├── Windows Virtual Desktop 1
          │       └── User Applications
          |
          ├── Windows Virtual Desktop 2
          │       └── DualConnect Viewer
          |
          └── DualConnect Native Backend
                  ├── Authenticated Connection
                  ├── Outgoing Video
                  ├── Outgoing Audio
                  └── Incoming Video

COM 2 — Windows Computer
          |
          └── DualConnect Management Console
                  ├── Incoming COM 1 Video
                  ├── Incoming COM 1 Audio
                  ├── Outgoing Application Window
                  └── Media Management
```

Virtual desktops are an optional user-controlled workspace arrangement.

Requirements:

- Preserve normal Windows virtual desktop behavior.
- Allow users to organize DualConnect windows using Windows Task View.
- Preserve authorized media sessions during ordinary desktop switching where supported.
- Keep capture authorization and visible sharing controls accessible.
- Do not treat virtual desktops as security or privacy boundaries.
- Do not guarantee that windows on another desktop are excluded from screen sharing.
- Do not implement application concealment or meeting-platform detection bypass.

## 7. Phase 7.1 — Native window management foundation

Implement a centralized native window management service.

Responsibilities:

- Main window management.
- Viewer window management.
- Window creation.
- Window focus.
- Window visibility state.
- Window resizing.
- Fullscreen transitions.
- Window placement.
- Monitor selection.
- Window restoration.
- Window lifecycle cleanup.

Suggested window types:

```typescript
type WindowType = "main" | "viewer" | "detached-viewer";
```

Suggested window state:

```typescript
interface WindowState {
  windowId: string;
  type: WindowType;
  visible: boolean;
  focused: boolean;
  minimized: boolean;
  maximized: boolean;
  fullscreen: boolean;
  monitorId: string | null;
}
```

Requirements:

- Reuse existing Tauri window APIs.
- Prevent duplicate viewer windows.
- Maintain unique window identifiers.
- Keep native window state authoritative.
- Handle window creation failures.
- Release window-specific resources after closure.
- Do not initialize additional WebView windows during normal startup.

## 8. Phase 7.2 — Windows virtual desktop compatibility

Implement compatibility with standard Windows virtual desktops.

Supported user workflows:

- Open Windows Task View.
- Create a virtual desktop.
- Move DualConnect to another virtual desktop.
- Move the detached viewer to another virtual desktop.
- Switch between virtual desktops.
- Return to the DualConnect main window.
- Close a virtual desktop.

Standard Windows shortcuts:

| Shortcut           | Action                        |
| ------------------ | ----------------------------- |
| Win + Tab          | Open Task View                |
| Win + Ctrl + D     | Create virtual desktop        |
| Win + Ctrl + Left  | Switch to previous desktop    |
| Win + Ctrl + Right | Switch to next desktop        |
| Win + Ctrl + F4    | Close current virtual desktop |

Requirements:

- Support normal user-initiated desktop switching.
- Preserve application stability when switching desktops.
- Preserve valid authorized connections.
- Preserve authorized media streams where supported.
- Handle viewer visibility changes.
- Handle windows moving between desktops.
- Avoid unnecessary rendering when the viewer is not visible.
- Provide instructions for standard Windows Task View operations.

Use documented Windows virtual desktop APIs only where supported.

Do not use undocumented COM interfaces, DLL injection or simulated system input to force desktop switching.

Do not automatically create or switch virtual desktops.

If a required virtual desktop operation is unavailable through supported APIs, retain the standard Windows user workflow and document the limitation.

## 9. Virtual desktop capability detection

Implement capability detection where supported.

Suggested model:

```typescript
interface DesktopCapabilities {
  virtualDesktopSupported: boolean;
  currentDesktopDetectionSupported: boolean;
  windowDesktopIdentificationSupported: boolean;
  windowPlacementSupported: boolean;
}
```

Requirements:

- Detect available documented Windows capabilities.
- Handle unsupported Windows versions.
- Handle unavailable native APIs.
- Display accurate capability information.
- Do not fabricate desktop identifiers.
- Do not depend on undocumented Windows implementation details.
- Preserve application functionality when virtual desktop detection is unavailable.

Virtual desktop integration must remain optional.

## 10. Phase 7.3 — COM 1 viewer window management

Preserve the minimal COM 1 interface.

```text
┌─────────────────────────────────────────────────────┐
│ DualConnect     COM 1       Connected               │
├─────────────────────────────────────────────────────┤
│                                                     │
│              Connected to COM 2                     │
│                                                     │
│  Screen Sharing           Active                    │
│  Audio Sharing            Active                    │
│  Incoming Window          Available                 │
│                                                     │
│             [ Open COM 2 Viewer ]                   │
│                                                     │
│             [ Viewer Settings ]                     │
│             [ Stop All Sharing ]                   │
│                  [ Disconnect ]                    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

Implement:

- Open COM 2 Viewer.
- Focus existing viewer.
- Close viewer.
- Fullscreen viewer.
- Restore viewer.
- Viewer monitor selection.
- Viewer availability status.
- Viewer error handling.

Requirements:

- Open the viewer only after explicit user action.
- Reuse an existing viewer instance where possible.
- Prevent duplicate windows.
- Preserve outgoing COM 1 screen and audio sharing.
- Keep local stop-sharing controls accessible.
- Do not add a management sidebar.
- Do not initialize recording functionality.

## 11. Phase 7.4 — Fullscreen viewer

Improve the existing fullscreen viewer.

Requirements:

- Default COM 1 viewer mode: fullscreen.
- Preserve actual incoming video.
- Preserve source aspect ratio.
- Support fit-to-window mode.
- Support actual-size mode.
- Support zoom.
- Support local playback pause and resume.
- Support fullscreen exit.
- Support viewer closure.
- Support dynamic monitor dimensions.
- Support DPI scaling.
- Preserve accessible sharing indicators.
- Preserve keyboard accessibility.

When entering fullscreen:

- Save previous window bounds.
- Save previous window state.
- Enter native fullscreen mode.
- Display the viewer toolbar.

When exiting fullscreen:

- Restore previous window bounds.
- Restore previous maximized state where appropriate.
- Restore the previous viewer layout.
- Preserve the active authenticated session.

Do not implement exclusive fullscreen mechanisms that interfere with other applications.

## 12. Detached viewer

Implement reliable detached viewer lifecycle management.

Requirements:

- Create detached viewer only on demand.
- Use a unique viewer window identifier.
- Focus the existing detached viewer if already open.
- Preserve the incoming media session.
- Support resizing.
- Support maximizing.
- Support minimizing.
- Support fullscreen.
- Support moving between monitors.
- Support normal Windows Task View operations.
- Support returning to the embedded viewer.
- Release detached window resources when closed.

Avoid duplicate WebRTC receivers and decoders.

If moving playback between WebView instances requires receiver renegotiation, implement a controlled handoff using the existing authenticated media architecture.

Do not create a second active receiver unnecessarily.

## 13. Viewer toolbar

Preserve and improve the existing viewer toolbar.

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
- Select monitor.
- Return to main window.
- Close viewer.

Requirements:

- Auto-hide after inactivity.
- Reappear on pointer movement.
- Reappear during keyboard interaction.
- Remain visible while a control has keyboard focus.
- Preserve accessible labels.
- Preserve essential sharing indicators.
- Support light and dark themes.
- Do not forward keyboard or mouse input to the remote computer.

## 14. Phase 7.5 — Multiple monitor support

Implement actual monitor enumeration using supported Tauri or Windows APIs.

Suggested monitor model:

```typescript
interface MonitorInfo {
  id: string;
  name: string;
  width: number;
  height: number;
  x: number;
  y: number;
  scaleFactor: number;
  isPrimary: boolean;
}
```

Requirements:

- Detect available monitors.
- Identify the primary monitor.
- Display monitor dimensions.
- Display monitor scaling information.
- Handle negative monitor coordinates.
- Support different monitor arrangements.
- Support different resolutions.
- Support different DPI settings.
- Detect disconnected monitors.
- Detect newly connected monitors.
- Handle display configuration changes.

Do not confuse physical monitors with Windows virtual desktops.

## 15. Viewer monitor selection

Implement monitor selection in viewer settings.

Example:

```text
Viewer Display

(●) Primary Display — 1920 × 1080
( ) Secondary Display — 2560 × 1440

[ Apply ]
```

Requirements:

- Allow the user to select an available monitor.
- Move the viewer to the selected monitor.
- Support fullscreen on the selected monitor.
- Preserve the selected monitor preference where practical.
- Restore the viewer to an available monitor if the preferred monitor is disconnected.
- Prevent windows from becoming inaccessible outside visible screen boundaries.
- Preserve the current media session.
- Do not automatically move unrelated application windows.

## 16. DPI and window scaling

Support standard Windows DPI configurations.

Expected configurations:

- 100%.
- 125%.
- 150%.
- 175%.
- 200%.

Requirements:

- Use logical pixels for UI dimensions.
- Handle physical pixel dimensions correctly.
- Preserve correct viewer aspect ratio.
- Handle moving between monitors with different scaling.
- Prevent toolbar clipping.
- Prevent incorrect fullscreen bounds.
- Preserve minimum window dimensions.
- Preserve readable text and controls.

Do not modify Windows global DPI settings.

## 17. Phase 7.6 — Keyboard shortcuts

Preserve application-scoped shortcuts.

| Shortcut         | Action                         |
| ---------------- | ------------------------------ |
| F11              | Toggle fullscreen              |
| Esc              | Exit fullscreen                |
| Ctrl + Plus      | Zoom in                        |
| Ctrl + Minus     | Zoom out                       |
| Ctrl + 0         | Reset zoom                     |
| Ctrl + Shift + V | Open or focus viewer           |
| Space            | Pause or resume local playback |
| Alt + F4         | Standard window close          |

Requirements:

- Shortcuts operate only in the appropriate focused application context.
- Avoid unnecessary global keyboard hooks.
- Prevent duplicate shortcut registration.
- Do not intercept text input unexpectedly.
- Preserve Windows system shortcuts.
- Display shortcuts in Settings.
- Support keyboard accessibility.
- Dispose shortcut listeners when no longer required.

Do not implement keystroke logging.

Do not intercept shortcuts belonging to other applications.

Do not simulate keyboard input to control other applications or remote computers.

## 18. Keyboard shortcuts settings

Implement or complete the existing Keyboard Shortcuts settings page.

Display categories:

- Viewer.
- Window management.
- Playback.
- Standard Windows virtual desktop shortcuts.

Requirements:

- Display fixed application shortcuts.
- Display standard Windows shortcuts as informational guidance.
- Explain application-scoped behavior.
- Do not override Windows system shortcuts.
- Do not introduce configurable global hotkeys during this phase.

## 19. Phase 7.7 — Window preferences

Extend the existing versioned preferences system.

Suggested configuration:

```json
{
  "window": {
    "rememberWindowBounds": true,
    "mainWindow": {
      "width": 1100,
      "height": 720,
      "x": null,
      "y": null,
      "maximized": false
    },
    "viewer": {
      "defaultMode": "fullscreen",
      "preferredMonitorId": null,
      "rememberPosition": true,
      "autoHideToolbar": true
    }
  }
}
```

Adapt this schema to the existing preferences implementation.

Requirements:

- Persist approved window preferences.
- Validate stored dimensions.
- Validate stored coordinates.
- Handle unavailable monitors.
- Handle invalid window bounds.
- Preserve existing preferences.
- Use safe schema migrations.
- Avoid writing preferences continuously during resizing.
- Save stable window bounds after appropriate window events.
- Do not persist active session state.
- Do not persist media authorization.

## 20. Window restoration

When launching DualConnect:

- Restore valid main-window dimensions.
- Restore valid main-window position.
- Restore maximized state where appropriate.
- Validate the selected monitor.
- Ensure the main window is accessible.
- Use default dimensions when stored bounds are invalid.

Default dimensions:

| Setting        | Value                      |
| -------------- | -------------------------- |
| Main window    | 1100 × 720                 |
| Minimum window | 800 × 500                  |
| COM 1 viewer   | Fullscreen on user request |
| COM 2 viewer   | Embedded                   |

Do not automatically reopen active media sessions or fullscreen viewers after application restart.

## 21. Phase 7.8 — Background media lifecycle

Separate window visibility from media authorization and connection state.

| Window action          | Expected behavior                                 |
| ---------------------- | ------------------------------------------------- |
| Minimize main window   | Preserve valid authorized session                 |
| Switch virtual desktop | Preserve session where supported                  |
| Close incoming viewer  | Release unnecessary viewer resources              |
| Reopen viewer          | Revalidate session and resume authorized playback |
| Stop sharing           | Stop affected capture                             |
| Revoke authorization   | Stop affected transmission                        |
| Disconnect             | Stop all media                                    |
| Exit application       | Release all resources                             |

Requirements:

- Do not automatically revoke unrelated permissions when changing window state.
- Avoid unnecessary video rendering when the viewer is not visible.
- Preserve authorized outgoing media independently from incoming playback.
- Suspend unnecessary media delivery when no authorized consumer remains.
- Display accurate stream status.
- Preserve accessible local stop controls.
- Do not continue capture after authorization is revoked.

Prepare the lifecycle for future authorized recording consumers.

Do not implement recording during Phase 7.

## 22. Main window close behavior

When closing the main window without an active session:

- Close the application normally.
- Persist valid window preferences.
- Release application resources.

When closing during an active session:

Display a confirmation dialog:

```text
End Active Session?

Closing DualConnect will disconnect the devices
and stop active screen and audio sharing.

[ Cancel ] [ Disconnect and Exit ]
```

Requirements:

- Require confirmation.
- Stop active media tracks.
- Clear session authorization.
- Disconnect the authenticated session.
- Close detached viewers.
- Dispose native tasks.
- Persist approved preferences.
- Exit cleanly.

Do not silently minimize to the system tray instead of exiting.

Do not continue capture after the application has been closed.

## 23. Phase 7.9 — Windows native notifications

Integrate or complete Windows native notifications.

Supported events:

- Device connected.
- Device disconnected.
- Connection interrupted.
- Connection restored.
- Screen sharing started.
- Screen sharing stopped.
- Audio sharing started.
- Audio sharing stopped.
- Incoming stream available.
- Shared source unavailable.
- Viewer initialization failed.
- Monitor disconnected.

Requirements:

- Use supported Tauri notification capabilities.
- Respect Windows notification preferences.
- Avoid duplicate notifications.
- Avoid notification flooding.
- Preserve existing in-app notifications.
- Display actionable error messages.
- Do not include captured screen or audio content.
- Do not expose pairing secrets or credentials.

Windows notifications must supplement, not replace, visible in-app sharing indicators.

## 24. Phase 7.10 — Sleep and wake recovery

Handle Windows power-state changes using supported APIs where available.

Scenarios:

- Computer enters sleep.
- Computer resumes from sleep.
- Computer enters hibernation.
- Network adapter becomes unavailable.
- Network adapter becomes available.
- Display configuration changes.
- Graphics device becomes unavailable.

Requirements:

- Suspend capture and transmission when session validity cannot be established.
- Preserve the existing 60-second reconnection policy.
- Verify authenticated peer identity after recovery.
- Revalidate media authorization.
- Reinitialize graphics resources when necessary.
- Reinitialize audio resources when necessary.
- Resume only authorized media.
- Request fresh authorization when required.
- Avoid duplicate media initialization.
- Handle failed recovery gracefully.

Do not prevent Windows sleep or modify system power policies.

## 25. Windows session lock handling

Handle Windows session lock and unlock safely.

Requirements:

- Suspend affected capture when the local session is locked.
- Do not capture the Windows lock screen.
- Do not capture login or credential interfaces.
- Do not attempt to access secure desktops.
- Display interrupted status to the connected device.
- Revalidate session and source authorization after unlocking.
- Require fresh authorization when necessary.
- Respect Windows security boundaries.

Do not bypass UAC, secure desktop or protected-content restrictions.

## 26. Display recovery

Handle:

- Monitor disconnected.
- Monitor reconnected.
- Resolution changed.
- Display scaling changed.
- Display orientation changed.
- Primary monitor changed.
- Graphics device lost.

Requirements:

- Refresh monitor information.
- Validate existing viewer placement.
- Restore inaccessible viewer windows to an available monitor.
- Recalculate fullscreen bounds.
- Preserve authorized media where possible.
- Stop affected capture when the selected source is unavailable.
- Require fresh authorization before capturing a different source.

Never silently switch capture to another display.

## 27. COM 2 management console integration

Extend the existing Settings and Media pages.

Display:

- Local monitor information.
- Incoming viewer state.
- Embedded or detached viewer mode.
- Fullscreen status.
- Viewer placement preferences.
- Connected device window capabilities where available through approved protocol messages.
- Windows compatibility information.

Requirements:

- Keep advanced management functionality on COM 2.
- Preserve COM 1 local window control.
- Do not remotely move COM 1 application windows.
- Do not remotely switch COM 1 virtual desktops.
- Do not remotely control COM 1 keyboard or mouse.
- Do not allow remote settings to override local permissions.

## 28. Native IPC integration

Reuse existing native window commands where possible.

Suggested commands:

```text
get_window_state
get_available_monitors
get_current_monitor
get_desktop_capabilities
open_incoming_viewer
focus_incoming_viewer
close_incoming_viewer
set_viewer_fullscreen
set_viewer_monitor
restore_viewer_window
get_window_preferences
save_window_preferences
```

Suggested native events:

```text
window-created
window-closed
window-focused
window-minimized
window-restored
window-fullscreen-changed
window-monitor-changed
monitor-configuration-changed
viewer-available
viewer-closed
system-suspended
system-resumed
session-locked
session-unlocked
```

Requirements:

- Implement only necessary commands and events.
- Validate all IPC inputs.
- Keep native window state authoritative.
- Preserve least-privilege Tauri capabilities.
- Use event-driven updates.
- Clean up frontend event subscriptions.
- Avoid high-frequency polling.
- Do not expose unrestricted operating-system window manipulation.
- Restrict window operations to DualConnect-owned windows.

Adapt names to existing service contracts.

## 29. Service architecture

Reuse or extend existing typed services.

```text
WindowService
ViewerService
MonitorService
DesktopCapabilityService
WindowPreferencesService
NotificationService
SystemLifecycleService
```

Requirements:

- Separate UI components from native window operations.
- Use strongly typed contracts.
- Use structured errors.
- Preserve deterministic mocks for automated tests.
- Support cancellation where required.
- Maintain a single authoritative window-state source.
- Avoid duplicate service implementations.

## 30. Phase 7.11 — Resource management

Release:

- Detached viewer windows.
- Viewer-specific WebView resources.
- Native window references.
- Monitor event subscriptions.
- Window event subscriptions.
- Keyboard shortcut listeners.
- Notification listeners.
- System lifecycle listeners.
- Timers.
- Canceled native tasks.
- Inactive playback resources.

Requirements:

- Avoid orphaned viewer windows.
- Avoid duplicate WebView instances.
- Avoid duplicate media receivers.
- Avoid duplicate event registrations.
- Avoid unnecessary background polling.
- Preserve healthy media when only a viewer closes.
- Release all resources when the application exits.
- Keep recording modules uninitialized.

## 31. Security and privacy requirements

Mandatory:

- Authenticated device sessions.
- Encrypted media transport.
- Explicit local capture authorization.
- Visible screen-sharing indicators.
- Visible audio-sharing indicators.
- Accessible local stop controls.
- Normal Windows virtual desktop behavior.
- Standard operating-system window management.
- Respect Windows capture restrictions.
- Respect Windows secure desktop boundaries.
- No hidden capture.
- No application concealment.
- No screen-sharing exclusion.
- No bypass of Teams, Zoom or other meeting-platform restrictions.
- No process injection.
- No undocumented system hooks.
- No keystroke logging.
- No remote keyboard control.
- No remote mouse control.
- No unauthorized background capture.
- No capture of login or credential interfaces.

Virtual desktops must not be presented as a mechanism for hiding application activity from other participants.

## 32. Error handling

| Error                           | Expected behavior                       |
| ------------------------------- | --------------------------------------- |
| Virtual desktop API unavailable | Use standard Windows Task View workflow |
| Viewer creation failed          | Display error and preserve session      |
| Viewer already exists           | Focus existing viewer                   |
| Selected monitor unavailable    | Offer available monitor selection       |
| Monitor disconnected            | Restore viewer to accessible monitor    |
| Invalid saved window bounds     | Restore safe default bounds             |
| Fullscreen transition failed    | Restore previous window state           |
| Shortcut registration failed    | Preserve normal application controls    |
| Notifications unavailable       | Use in-app notifications                |
| Graphics device lost            | Attempt safe media recovery             |
| Computer suspended              | Suspend affected media                  |
| Session locked                  | Suspend affected capture                |
| Reconnection failed             | Release affected resources              |
| Authorization revoked           | Stop affected transmission              |

Use structured errors and actionable messages.

Do not expose sensitive information in logs.

## 33. Suggested project organization

Adapt the existing Cargo workspace.

```text
crates/
├── windows-native/
│   └── src/
│       ├── window/
│       ├── monitors/
│       ├── desktop/
│       ├── dpi/
│       ├── power/
│       └── session/
├── core/
├── connection/
├── screen/
├── audio/
├── media/
├── storage/
├── security/
└── diagnostics/
```

Frontend:

```text
src/
├── features/
│   ├── primary-client/
│   ├── management-console/
│   ├── viewer/
│   │   ├── ViewerWindow.tsx
│   │   ├── ViewerToolbar.tsx
│   │   ├── ViewerSettings.tsx
│   │   └── MonitorSelector.tsx
│   ├── settings/
│   │   ├── WindowSettings.tsx
│   │   └── KeyboardShortcuts.tsx
│   └── notifications/
├── services/
│   ├── contracts/
│   ├── ipc/
│   └── mocks/
├── stores/
└── types/
```

Reuse existing files and naming conventions.

Do not unnecessarily restructure the project.

## 34. Lightweight implementation requirements

- Initialize additional windows only when requested.
- Reuse existing media pipelines.
- Avoid duplicate video decoding.
- Avoid duplicate audio playback.
- Avoid unnecessary WebView instances.
- Avoid unnecessary background rendering.
- Use event-driven window updates.
- Use event-driven monitor updates.
- Avoid continuous desktop enumeration.
- Avoid unnecessary global keyboard hooks.
- Avoid unnecessary background services.
- Preserve role-based lazy loading.
- Keep COM 1 management functionality minimal.
- Release inactive resources.

Do not perform extended performance benchmarking during Phase 7.

## 35. Feature-first validation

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

## 36. Automated tests

Add relevant tests covering:

- Viewer window creation.
- Duplicate viewer prevention.
- Viewer focus.
- Viewer closure.
- Fullscreen state transitions.
- Window bounds validation.
- Window preference persistence.
- Invalid monitor selection.
- Monitor disconnection handling.
- Safe window restoration.
- Keyboard shortcut behavior.
- Event subscription cleanup.
- Viewer and media lifecycle independence.
- Application exit confirmation.
- System lifecycle state transitions.
- Authorization revocation.
- Resource cleanup.

Preserve existing frontend and Rust tests.

Use deterministic mocks where actual Windows hardware or APIs are unavailable.

## 37. Phase 7.12 — Actual functional validation

Use two authorized Windows computers where available.

### Scenario A — COM 1 viewer

1. Establish an authenticated session.
2. Start authorized COM 2 application window sharing.
3. Open COM 2 Viewer on COM 1.
4. Verify actual fullscreen playback.
5. Exit fullscreen.
6. Detach the viewer.
7. Resize the viewer.
8. Minimize and restore the viewer.
9. Close the viewer.
10. Verify the authenticated session remains available.
11. Reopen the viewer.
12. Verify authorized playback resumes.

### Scenario B — Windows virtual desktops

1. Open DualConnect.
2. Open Windows Task View.
3. Create a virtual desktop using Windows controls.
4. Move the viewer to the selected virtual desktop.
5. Switch between desktops using standard Windows shortcuts.
6. Verify application stability.
7. Verify valid authorized media behavior.
8. Return to the main window.
9. Close the viewer.
10. Verify resource cleanup.

Document actual Windows behavior.

Do not claim virtual desktops provide capture exclusion.

### Scenario C — Multiple monitors

1. Connect an additional monitor.
2. Verify monitor enumeration.
3. Select the secondary monitor.
4. Open fullscreen viewer on the selected monitor.
5. Exit fullscreen.
6. Move the viewer between monitors.
7. Verify scaling and window placement.
8. Disconnect the selected monitor.
9. Verify safe viewer restoration.

Mark this scenario pending if multiple monitors are unavailable.

### Scenario D — Media independence

1. Start authorized COM 1 screen sharing.
2. Start authorized COM 1 audio sharing.
3. Start authorized COM 2 application window sharing.
4. Open COM 1 viewer.
5. Minimize or close the viewer.
6. Verify outgoing COM 1 media remains operational where authorized.
7. Reopen the viewer.
8. Verify incoming playback.
9. Stop one media stream.
10. Verify unrelated authorized streams remain operational.

### Scenario E — Recovery

- Lock and unlock Windows.
- Verify safe capture suspension.
- Test sleep and wake where approved.
- Verify authenticated reconnection.
- Verify authorization revalidation.
- Test monitor disconnection.
- Test application exit during active streaming.
- Verify resource cleanup.

Do not claim tests were completed when the required environment was unavailable.

## 38. Final quality checks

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

## 39. Documentation

Create or update only necessary documentation:

```text
docs/
├── PHASE_7_REPORT.md
├── PHASE_8_READINESS.md
├── WINDOWS_INTEGRATION.md
├── WINDOW_MANAGEMENT.md
├── VIRTUAL_DESKTOP_COMPATIBILITY.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Native window architecture.
- Virtual desktop compatibility.
- Supported Windows APIs.
- Viewer window management.
- Fullscreen behavior.
- Multiple monitor support.
- Keyboard shortcuts.
- Window preferences.
- Media lifecycle behavior.
- Windows notifications.
- Sleep and wake recovery.
- Windows session lock handling.
- Actual functional test results.
- Remaining limitations.

Target Phase 7 milestone version: `0.6.0`.

Preserve the existing project versioning strategy.

## 40. Acceptance criteria

- [ ] Existing Phase 6 functionality preserved.
- [ ] Centralized native window management implemented.
- [ ] Windows virtual desktop compatibility implemented.
- [ ] Standard Windows desktop switching supported.
- [ ] COM 1 fullscreen viewer improved.
- [ ] Detached viewer lifecycle implemented.
- [ ] Duplicate viewer prevention implemented.
- [ ] Viewer focus management implemented.
- [ ] Multiple monitor enumeration implemented.
- [ ] Viewer monitor selection implemented.
- [ ] DPI-aware window management implemented.
- [ ] Window preference persistence implemented.
- [ ] Safe window restoration implemented.
- [ ] Application-scoped keyboard shortcuts implemented.
- [ ] Viewer and media lifecycle independence preserved.
- [ ] Windows native notifications integrated.
- [ ] Sleep and wake recovery implemented where supported.
- [ ] Windows session lock handling implemented.
- [ ] Display disconnection recovery implemented.
- [ ] Active-session exit confirmation implemented.
- [ ] Visible sharing indicators preserved.
- [ ] Local stop controls preserved.
- [ ] Resource cleanup validated.
- [ ] COM 1 lightweight architecture preserved.
- [ ] Existing tests preserved.
- [ ] Relevant new tests passed.
- [ ] Actual functional validation completed or marked pending.
- [ ] No recording engine initialized.
- [ ] Phase 8 readiness assessed.

## 41. Out of scope

Do not implement:

- Automatic recording.
- MP4 generation.
- Recording storage engine.
- Recording crash recovery.
- Actual centralized log synchronization.
- Actual remote performance collection.
- Remote keyboard or mouse control.
- Remote virtual desktop switching.
- Hidden application overlays.
- Application concealment.
- Screen-sharing exclusion.
- Meeting-platform detection bypass.
- Undocumented Windows desktop manipulation.
- Kernel drivers.
- System-wide input interception.

## 42. Final report

Provide a concise report containing:

- Features completed.
- Important files modified.
- Dependencies added.
- Windows APIs used.
- Virtual desktop compatibility.
- Viewer window implementation.
- Multiple monitor support.
- Keyboard shortcut implementation.
- Window preferences.
- System lifecycle handling.
- Native commands and events added.
- Actual frontend and Rust test results.
- Actual Windows functional test results.
- Git commit information.
- Remaining blockers.
- Implementation decisions.
- Phase 8 prerequisites.

Select exactly one final status:

```text
READY FOR PHASE 8

PARTIALLY READY — ACTION REQUIRED

BLOCKED — PREREQUISITES REQUIRED
```

Do not fabricate implementation or test results.

## 43. Final instructions

- Continue from the existing DualConnect repository.
- Verify Phase 6 prerequisites.
- Implement professional Windows desktop integration.
- Support standard Windows virtual desktop workflows.
- Improve COM 1 fullscreen and detached viewer management.
- Implement multiple monitor support.
- Preserve existing keyboard shortcuts.
- Preserve authorized bidirectional video and audio streaming.
- Maintain independent window and media lifecycles.
- Keep COM 1 lightweight.
- Keep advanced management functionality on COM 2.
- Prioritize feature completion.
- Avoid unnecessary benchmarking and documentation.
- Complete all Phase 7 steps sequentially.
- Stop before Phase 8.

**Start DualConnect Phase 7 development now.**
