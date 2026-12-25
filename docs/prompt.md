# DualConnect — Phase 2.3: Onboarding & Role-Based Initialization

## 1. Objective

- Act as a Senior React TypeScript Developer, Rust Developer, Tauri Desktop Engineer and Software Architect.
- Continue the existing DualConnect application.
- Implement Phase 2.3 according to DualConnect Blueprint v3.0.
- Implement first-launch onboarding, device role selection, persistent preferences and role-based application initialization.
- Preserve the Phase 1 architecture and Phase 2.2 design system.
- Maintain a single codebase and single installer.
- Do not proceed to Phase 2.4.

## 2. Git repository

- Repository URL: [ADD_GITHUB_REPOSITORY_URL]
- Development branch: `develop`
- Feature branch: `feature/phase-2-ui-ux`

Requirements:

- Inspect the existing repository status.
- Preserve existing Git history and MIT license.
- Continue from the existing Phase 2.2 feature commit.
- Preserve unrelated staged and unstaged changes.
- Do not recreate existing branches unnecessarily.
- Commit Phase 2.3 changes separately.
- Perform secret scanning before pushing.
- Do not force-push.
- Do not publish installers or releases.

## 3. Review existing implementation

Read:

- `PHASE_2_1_REPORT.md`
- `PHASE_2_BASELINE_REPORT.md`
- `PHASE_2_2_REPORT.md`
- `PHASE_2_2_PERFORMANCE_REPORT.md`
- `PHASE_2_3_READINESS.md`
- `PHASE_2_IMPLEMENTATION_PLAN.md`
- `PROJECT_BLUEPRINT.md`
- `ARCHITECTURE.md`
- `DESIGN_SYSTEM.md`
- `UI_UX_DESIGN.md`
- `KNOWN_LIMITATIONS.md`

Preserve:

- 15 existing frontend tests.
- 16 existing Rust tests.
- 11 Cargo workspace members.
- Existing native IPC commands.
- Custom title bar.
- Material UI design system.
- System, light and dark themes.
- Existing theme persistence.
- Collapsible sidebar.
- Five reusable layouts.
- Restrictive CSP.
- Least-privilege Tauri capabilities.
- Lazy media initialization.

Record unresolved performance approvals separately.

Do not silently declare previous performance targets achieved.

## 4. Technology stack

Continue using:

- Tauri 2.
- React.
- TypeScript.
- Vite.
- Material UI.
- Zustand.
- React Router.
- Rust.
- Cargo Workspace.
- Vitest.
- React Testing Library.

Do not introduce unnecessary dependencies, additional frontend frameworks or backend servers.

## 5. Device role architecture

Implement two application roles.

### COM 1 — Primary lightweight client

Future responsibilities:

- Create connection sessions.
- Approve device pairing.
- Authorize local screen and audio sharing.
- Display connection status.
- Display sharing and recording status.
- Open incoming COM 2 viewer.
- Stop sharing.
- Stop recording.
- Disconnect.
- Manage essential local permissions.

COM 1 must not load:

- COM 2 management console.
- Recording library.
- Centralized performance dashboard.
- Centralized log management.
- Advanced configuration modules.
- Recording engine.

### COM 2 — Centralized management console

Future responsibilities:

- Join COM 1 sessions.
- Manage incoming and outgoing streams.
- Manage authorized automatic recording.
- Manage recording storage.
- Monitor device performance.
- Access centralized logs.
- Manage approved device configuration.
- Access advanced settings.

Both roles must use the same executable and installer.

Actual role-specific business functionality will be implemented in later phases.

## 6. Application initialization flow

Implement the following startup flow:

```text
Application Launch
        |
        v
Initialize Native Foundation
        |
        v
Load Local Preferences
        |
        v
Validate Preferences Schema
        |
        v
Is Onboarding Completed?
        |
   +----+----+
   |         |
   No       Yes
   |         |
   v         v
Role       Validate
Selection  Saved Role
   |         |
   v         |
Save Role    |
   |         |
   +----+----+
        |
        v
Initialize Selected Role
        |
   +----+----+
   |         |
   v         v
COM 1      COM 2
Client     Console
```

Requirements:

- Load preferences before selecting the initial route.
- Prevent incorrect role layout flashing during startup.
- Do not initialize both roles simultaneously.
- Display a lightweight loading state during initialization.
- Handle preference loading failures gracefully.
- Do not create additional WebView windows.
- Do not initialize heavy media modules.

## 7. First-launch onboarding

Use the existing `OnboardingLayout`.

Display:

- DualConnect application logo.
- Application name.
- Welcome heading.
- Short role selection instructions.
- Two selectable device role cards.
- Continue button.
- Automatically detected device name.
- Application version.

### Proposed layout

```text
┌──────────────────────────────────────────────────────────┐
│ DualConnect                                  ─   □   ×   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│                  Welcome to DualConnect                  │
│                                                          │
│             Choose how this device will work             │
│                                                          │
│   ┌────────────────────┐    ┌────────────────────┐       │
│   │                    │    │                    │       │
│   │       COM 1        │    │       COM 2        │       │
│   │                    │    │                    │       │
│   │  Primary Client    │    │ Management Console │       │
│   │                    │    │                    │       │
│   │ Share & Connect    │    │ Manage & Monitor   │       │
│   │                    │    │                    │       │
│   └────────────────────┘    └────────────────────┘       │
│                                                          │
│              Device: WINDOWS-HOSTNAME                    │
│                                                          │
│                     [ Continue ]                         │
│                                                          │
│                      Version 0.0.1                       │
└──────────────────────────────────────────────────────────┘
```

Requirements:

- No default role selection.
- User must explicitly select COM 1 or COM 2.
- Disable Continue until a role is selected.
- Highlight the selected role.
- Support keyboard navigation.
- Support accessible radio selection semantics.
- Support system, light and dark themes.
- Maintain responsive layout at minimum window dimensions.
- Prevent duplicate submissions.
- Display an error if preferences cannot be saved.
- Navigate only after successful persistence.

Do not introduce account registration, email verification, login screens or cloud dependencies.

## 8. Automatic device name detection

Implement native Windows hostname detection.

Requirements:

- Retrieve the actual Windows computer hostname through Rust.
- Reuse an existing native command if suitable.
- Otherwise, introduce a narrowly scoped typed command:

```text
get_device_info
```

Suggested response:

```typescript
interface DeviceInfo {
  hostname: string;
  operatingSystem: string;
  architecture: string;
}
```

Requirements:

- Use supported Rust or Windows APIs.
- Do not execute arbitrary shell commands.
- Handle hostname retrieval failures.
- Use a safe fallback display name if necessary.
- Allow the device name to be customized later through Settings.
- Preserve the customized name across restarts.
- Do not use the hostname as a cryptographic device identity.
- Do not collect MAC addresses, hardware serial numbers or unnecessary personal information.

## 9. Preferences architecture

Implement a centralized, versioned local preferences system.

Reuse the existing theme persistence implementation where practical.

Avoid maintaining conflicting preference sources.

### Suggested preferences schema

```typescript
type DeviceRole = "COM1" | "COM2";

type ThemeMode = "system" | "light" | "dark";

interface AppPreferences {
  schemaVersion: number;

  general: {
    role: DeviceRole | null;
    deviceName: string;
    onboardingCompleted: boolean;
    autoLaunch: boolean;
  };

  appearance: {
    theme: ThemeMode;
    sidebarCollapsed: boolean;
  };
}
```

### Default preferences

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
  }
}
```

Requirements:

- Store preferences locally.
- Use the application-specific Windows local data directory.
- Resolve the directory through supported Tauri or Rust APIs.
- Do not hardcode the Windows username or absolute machine-specific paths.
- Use atomic preference writes.
- Validate loaded preferences.
- Support schema versioning.
- Support future schema migrations.
- Recover safely from malformed preference files.
- Preserve recoverable preference data before replacing corrupted files.
- Handle missing preference files.
- Handle unsupported future schema versions without overwriting them.
- Handle storage permission failures.
- Handle concurrent save requests safely.

Do not store:

- Passwords.
- Authentication tokens.
- Pairing codes.
- Session authorization.
- Recording consent.
- Encryption keys.

Secure credential storage will be implemented in future phases.

## 10. Native preference service

Implement a typed native preference service.

Suggested commands:

```text
get_preferences
save_preferences
get_device_info
```

Requirements:

- Reuse existing native storage infrastructure where available.
- Keep Rust responsible for durable preference validation and persistence.
- Use strongly typed Rust structures.
- Use Serde serialization and deserialization.
- Maintain consistent camelCase IPC response contracts.
- Validate device roles.
- Validate theme values.
- Validate schema versions.
- Validate device name length.
- Reject invalid preference payloads.
- Return structured errors.
- Restrict storage access to the application preference location.
- Do not expose arbitrary file read or write commands.

Use the existing structured error-handling architecture.

## 11. Zustand state management

Extend the existing application store or introduce a focused preferences store.

Do not create duplicate state sources.

Suggested state:

```typescript
interface PreferencesState {
  preferences: AppPreferences | null;
  initializationStatus: "idle" | "loading" | "ready" | "error";
  saving: boolean;
  error: string | null;
}
```

Suggested actions:

```text
initializePreferences()
completeOnboarding(role)
updatePreferences(patch)
changeDeviceRole(role)
setTheme(theme)
setSidebarCollapsed(collapsed)
```

Requirements:

- Keep initialization idempotent.
- Prevent duplicate native initialization requests.
- Prevent duplicate preference writes.
- Synchronize React state with successfully persisted preferences.
- Handle failed writes without displaying incorrect saved state.
- Use focused Zustand selectors.
- Avoid unnecessary application-wide re-renders.
- Preserve existing theme behavior.
- Do not persist transient connection or session state.

## 12. Existing preference migration

Inspect how Phase 2.2 currently persists theme and sidebar preferences.

Implement a safe migration into the centralized preference architecture if necessary.

Requirements:

- Preserve existing valid theme selection.
- Preserve existing sidebar preference where available.
- Do not infer a device role from an existing placeholder route.
- Do not automatically mark onboarding complete.
- Do not overwrite valid existing preferences.
- Make migration idempotent.
- Remove legacy preference keys only after successful migration.
- Document the migration behavior.

## 13. Role-based routing

Implement route guards.

Suggested route structure:

```text
/onboarding

/client
/client/settings

/console
/console/connection
/console/media
/console/recordings
/console/performance
/console/logs
/console/settings
```

Adapt the proposed paths to the existing router where necessary.

### Routing rules

- First launch without a saved role → `/onboarding`.
- Saved COM 1 role → `/client`.
- Saved COM 2 role → `/console`.
- COM 1 accessing a COM 2 route → redirect to `/client`.
- COM 2 accessing a COM 1 route → redirect to `/console`.
- Invalid or missing role → onboarding or appropriate recovery state.
- Unknown route → current role home page.
- Preferences loading → initialization screen.

Requirements:

- Prevent unauthorized role-specific navigation.
- Preserve existing diagnostic access.
- Preserve lazy route loading.
- Avoid redirect loops.
- Avoid rendering the wrong role before initialization.
- Do not treat frontend route guards as future authentication or security enforcement.

## 14. Role-based lazy initialization

Implement separate lazy-loaded role entry points.

Suggested architecture:

```text
Application Root
      |
      ├── Shared Foundation
      │   ├── Theme
      │   ├── Preferences
      │   ├── Native IPC
      │   └── Title Bar
      │
      ├── COM 1 Entry — Lazy
      │   ├── ClientLayout
      │   └── Client Placeholder
      │
      └── COM 2 Entry — Lazy
          ├── ConsoleLayout
          ├── Sidebar
          └── Console Placeholder
```

Requirements:

- Do not statically import both role entry points into the application root.
- Load only the selected role's required modules.
- Preserve shared reusable components.
- Keep COM 1 free of COM 2 management dependencies where practical.
- Verify actual bundle splitting.
- Verify loaded chunks during runtime.
- Avoid loading inactive feature routes.
- Do not initialize recording, networking or media services.

## 15. COM 1 placeholder screen

Use the existing `ClientLayout`.

Display:

- Application name.
- COM 1 role indicator.
- Device name.
- Disconnected status.
- Connection feature placeholder.
- Essential Settings access.
- Change device role action.

Requirements:

- No management sidebar.
- No recording library.
- No performance dashboard.
- No centralized log interface.
- Clearly label unfinished functionality.
- Do not simulate a successful connection automatically.

The complete COM 1 interface belongs to Phase 2.4.

## 16. COM 2 placeholder screen

Use the existing `ConsoleLayout`.

Display:

- Application name.
- COM 2 role indicator.
- Device name.
- Disconnected status.
- Management console heading.
- Existing collapsible sidebar.
- Placeholder content for future modules.

Navigation:

```text
Dashboard
Connection
Media
Recordings
Performance
Logs
Settings
```

Requirements:

- Preserve sidebar expansion and collapse.
- Restore sidebar preference.
- Display clearly labeled unfinished feature pages.
- Do not display fabricated live device metrics.
- Do not display fake active recording or connection states.

The complete COM 2 management console belongs to Phase 2.5.

## 17. Device role change

Implement a basic role-change workflow accessible through essential Settings.

### Workflow

```text
Settings
   |
Change Device Role
   |
Select New Role
   |
Confirmation Dialog
   |
Validate and Save Preferences
   |
Clean Up Current Role
   |
Initialize New Role
   |
Navigate to New Role Home
```

### Confirmation dialog

Display:

- Current role.
- Requested new role.
- Explanation of the application layout change.
- Cancel button.
- Confirm button.

Requirements:

- Do not change the role before confirmation.
- Cancel must preserve the existing role.
- Persist the new role successfully before switching.
- Prevent duplicate role-change requests.
- Dispose current role-specific subscriptions.
- Clear transient role-specific state.
- Initialize only the new role.
- Preserve theme and device name.
- Preserve saved files and logs.
- Handle failed preference writes gracefully.
- Do not require application restart unless technically necessary.

Prepare the lifecycle contract for future active-session checks.

Actual session termination will be implemented in later phases.

## 18. Essential settings foundation

Implement only settings required for Phase 2.3:

- Current device role.
- Device name.
- Change device role.
- System, light and dark appearance modes.
- Application version.
- Existing diagnostics access.

Requirements:

- Device name changes require Save or Cancel.
- Validate empty and excessively long names.
- Preserve existing theme switching.
- Do not implement the complete advanced settings console.
- Do not enable automatic application startup.
- Keep `autoLaunch` disabled.

## 19. Error handling

Handle:

- Preference file missing.
- Preference file corrupted.
- Invalid device role.
- Invalid preference schema.
- Unsupported schema version.
- Hostname retrieval failure.
- Native IPC failure.
- Preference save failure.
- Storage permission failure.
- Role initialization failure.
- Role change failure.

Provide:

- Clear user-facing error messages.
- Retry action where appropriate.
- Safe recovery workflow.
- Structured native errors.
- Sanitized diagnostic logs.

Do not expose stack traces, sensitive filesystem paths or private information in ordinary user-facing errors.

## 20. Security requirements

- Preserve the existing restrictive CSP.
- Preserve least-privilege Tauri capabilities.
- Validate all new native IPC payloads.
- Restrict preference storage to the application data directory.
- Do not expose arbitrary filesystem access.
- Do not expose unrestricted shell execution.
- Do not store authentication secrets in preferences.
- Do not persist session consent.
- Do not implement unauthorized screen or audio capture.
- Preserve visible sharing and recording indicators for future phases.
- Preserve COM 1 local authorization boundaries.
- Review existing IPC input-length validation and diagnostic redaction findings.
- Document unresolved security findings.

## 21. Performance requirements

Preserve the lightweight application architecture.

### Phase 2.2 baseline

| Metric                   | Existing result   |
| ------------------------ | ----------------- |
| IPC-ready startup        | 1230–2583 ms      |
| Median IPC-ready startup | 1717 ms           |
| Idle CPU                 | 0–0.228%          |
| Native working set       | 23.74–26.46 MiB   |
| Total working set        | 208.06–416.01 MiB |
| Total private bytes      | 141.55–164 MiB    |
| Total JavaScript         | 498923 bytes      |
| NSIS installer           | 1.50 MiB          |
| MSI installer            | 2.15 MiB          |

### Targets

| Metric                  | Target                    |
| ----------------------- | ------------------------- |
| Startup                 | ≤2 seconds                |
| Idle CPU                | ≤1%                       |
| Native idle memory      | ≤50 MB                    |
| Installer size          | ≤15 MB excluding WebView2 |
| Original total idle RAM | ≤150 MB                   |

The original total idle RAM target remains unmet.

Do not silently adopt alternative memory thresholds.

### Optimization requirements

- Minimize initialization IPC calls.
- Load preferences only when necessary.
- Avoid duplicate initialization.
- Avoid duplicate theme providers.
- Avoid duplicate Zustand stores.
- Avoid loading both role bundles.
- Avoid unnecessary native background tasks.
- Avoid periodic polling.
- Avoid unnecessary filesystem writes.
- Keep one WebView window during normal startup.
- Preserve lazy feature loading.
- Profile startup variability.
- Investigate interaction-related memory growth.
- Investigate delayed WebView2 process shutdown.

Do not manipulate memory measurements or forcibly terminate required runtime processes.

## 22. Suggested folder structure

Incrementally extend the existing project:

```text
src/
├── app/
│   ├── initialization/
│   └── routing/
├── features/
│   ├── onboarding/
│   │   ├── OnboardingPage.tsx
│   │   ├── RoleSelectionCard.tsx
│   │   └── types.ts
│   ├── primary-client/
│   │   └── ClientEntry.tsx
│   ├── management-console/
│   │   └── ConsoleEntry.tsx
│   └── settings/
│       ├── DeviceSettings.tsx
│       └── ChangeRoleDialog.tsx
├── services/
│   └── ipc/
│       ├── preferences.ts
│       └── device.ts
├── stores/
│   └── preferencesStore.ts
├── hooks/
│   └── useAppInitialization.ts
├── types/
│   ├── preferences.ts
│   └── device.ts
└── layouts/
```

Native implementation:

```text
src-tauri/
└── src/
    └── commands/
        ├── preferences.rs
        └── device.rs

crates/
├── core/
├── storage/
└── windows-native/
```

This is a suggested structure.

Reuse existing modules and naming conventions.

Do not duplicate existing functionality or unnecessarily restructure the Cargo workspace.

## 23. Automated frontend testing

Add tests covering:

### Onboarding

- First launch displays onboarding.
- Neither role is selected by default.
- Continue is disabled without selection.
- COM 1 selection.
- COM 2 selection.
- Keyboard role selection.
- Successful preference persistence.
- Failed preference persistence.
- Duplicate submission prevention.
- Hostname display and fallback.

### Initialization

- Missing preferences.
- Existing COM 1 preferences.
- Existing COM 2 preferences.
- Corrupted preferences.
- Invalid role.
- Unsupported schema version.
- Native IPC failure.
- Duplicate initialization prevention.
- No incorrect role layout flashing.

### Routing

- COM 1 default route.
- COM 2 default route.
- Onboarding route guard.
- Cross-role route restrictions.
- Unknown route recovery.
- Existing diagnostics access.

### Role change

- Confirmation dialog.
- Cancel role change.
- Successful COM 1 to COM 2 change.
- Successful COM 2 to COM 1 change.
- Failed preference save.
- Role-specific resource cleanup.
- Theme preservation.
- Device name preservation.

### Regression

- Preserve all 15 existing frontend tests.
- Preserve theme switching.
- Preserve custom title bar behavior.
- Preserve sidebar behavior.
- Preserve native diagnostic integration.

## 24. Rust automated testing

Add tests covering:

- Default preferences.
- Preference serialization.
- Preference deserialization.
- Valid role values.
- Invalid role rejection.
- Valid theme values.
- Invalid theme rejection.
- Device name validation.
- Schema version validation.
- Missing preference file.
- Corrupted preference file.
- Atomic persistence.
- Preference reload.
- Failed write handling.
- Concurrent save protection.
- Unsupported future schema handling.

Use isolated temporary directories for storage tests.

Do not modify real user preferences during automated testing.

Preserve all 16 existing Rust tests.

## 25. Mandatory quality checks

Execute the existing script equivalents:

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd run test:run
npm.cmd run build
```

Execute Rust validation:

```bash
cargo fmt --all -- --check
cargo check --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

Execute release build:

```bash
npm.cmd run tauri:build
```

Record actual:

- Exit codes.
- Execution durations.
- Test counts.
- Passed and failed tests.
- Warnings.
- JavaScript bundle sizes.
- Role-specific chunk sizes.
- Release executable size.
- Installer sizes.

Do not report unexecuted tests as passed.

## 26. Native desktop validation

Use the actual Windows release application.

Validate the following scenarios:

### Scenario 1 — Fresh installation state

- Use an isolated preference test location or safely back up existing preferences.
- Launch the application.
- Verify onboarding appears.
- Verify automatic hostname detection.
- Select COM 1.
- Complete onboarding.
- Verify COM 1 layout.

### Scenario 2 — COM 1 restart

- Close the application.
- Relaunch.
- Verify onboarding is skipped.
- Verify COM 1 role is restored.
- Verify COM 2 modules are not initialized.

### Scenario 3 — Role change

- Open essential Settings.
- Change role to COM 2.
- Confirm the change.
- Verify COM 2 layout.
- Verify sidebar appears.
- Verify COM 1 resources are disposed.

### Scenario 4 — COM 2 restart

- Close the application.
- Relaunch.
- Verify COM 2 role is restored.
- Verify sidebar preference is restored.
- Verify onboarding is skipped.

### Scenario 5 — Preference recovery

- Use an isolated test preference file.
- Introduce malformed preference data.
- Launch the application.
- Verify safe recovery.
- Verify no unexpected crash.
- Verify original user preferences remain protected.

### Scenario 6 — Existing functionality

- Verify custom title bar.
- Verify minimize, maximize and restore.
- Verify theme switching.
- Verify existing native diagnostics.
- Verify heavy media modules remain inactive.
- Verify clean application shutdown.

## 27. Performance benchmarking

Benchmark both roles independently using the release executable.

Perform at least three comparable launches per role.

Measure:

- First-launch onboarding startup.
- COM 1 startup.
- COM 2 startup.
- Preference loading duration.
- Role initialization duration.
- Time to usable window.
- Time to IPC readiness.
- Idle CPU.
- Native working set.
- Total process-tree working set.
- Total private bytes.
- WebView2 process count.
- Loaded JavaScript chunks.
- Role-switching memory behavior.
- Application shutdown behavior.

Collect idle samples at:

- 30 seconds.
- One minute.
- Five minutes.
- Fifteen minutes.

Perform repeated role-switching tests.

Verify:

- Inactive role modules are not initialized.
- Event subscriptions are cleaned up.
- Memory does not exhibit unexplained sustained growth.
- No additional WebView windows are created.
- Application-owned child processes eventually terminate.

Compare against Phase 2.2 baseline.

Document performance regressions and investigate their causes.

## 28. Screenshots

Capture actual application screenshots:

```text
phase-2-3-onboarding.png
phase-2-3-com1-selected.png
phase-2-3-com2-selected.png
phase-2-3-com1-client.png
phase-2-3-com2-console.png
phase-2-3-device-settings.png
phase-2-3-role-change-dialog.png
phase-2-3-light-theme.png
phase-2-3-dark-theme.png
```

Do not fabricate screenshots.

## 29. Documentation

Create or update:

```text
docs/
├── PHASE_2_3_REPORT.md
├── PHASE_2_3_PERFORMANCE_REPORT.md
├── PHASE_2_4_READINESS.md
├── PHASE_2_PROGRESS.md
├── ROLE_BASED_ARCHITECTURE.md
├── PREFERENCES_SCHEMA.md
├── STATE_MANAGEMENT.md
├── UI_UX_DESIGN.md
├── ARCHITECTURE.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Onboarding architecture.
- Role initialization lifecycle.
- Preference schema.
- Preference storage location.
- Preference migration.
- Native IPC contracts.
- Role-based routing.
- Lazy loading architecture.
- Role-change workflow.
- Error handling.
- Security decisions.
- Automated test results.
- Native desktop validation.
- Performance comparison.
- Existing unresolved performance approvals.
- Phase 2.4 readiness.

Keep the application version unchanged until Phase 2.12.

## 30. Acceptance criteria

- [ ] Existing Phase 2.2 architecture preserved.
- [ ] First-launch onboarding implemented.
- [ ] COM 1 role selection implemented.
- [ ] COM 2 role selection implemented.
- [ ] Automatic Windows hostname detection implemented.
- [ ] Versioned preferences schema implemented.
- [ ] Native preference persistence implemented.
- [ ] Atomic preference writes implemented.
- [ ] Existing theme preference preserved.
- [ ] Preference migration validated.
- [ ] Role persistence after restart validated.
- [ ] Onboarding skipped after successful configuration.
- [ ] Role-based routing implemented.
- [ ] Cross-role navigation restricted.
- [ ] COM 1 lightweight placeholder implemented.
- [ ] COM 2 console placeholder implemented.
- [ ] Role-based lazy loading validated.
- [ ] Role-change confirmation implemented.
- [ ] Role-change cleanup validated.
- [ ] Preference recovery validated.
- [ ] Existing diagnostics preserved.
- [ ] Existing frontend tests passed.
- [ ] Existing Rust tests passed.
- [ ] New automated tests passed.
- [ ] Native desktop validation completed.
- [ ] Release build passed.
- [ ] Both roles benchmarked.
- [ ] Performance regressions investigated.
- [ ] Actual screenshots captured.
- [ ] Documentation completed.
- [ ] Phase 2.4 readiness assessed.

## 31. Out of scope

Do not implement:

- Complete COM 1 connection interface.
- Complete COM 2 management dashboard.
- Actual LAN discovery.
- Device pairing.
- Authentication.
- WebRTC.
- Screen capture.
- Audio capture.
- Media encoding.
- Automatic recording.
- MP4 generation.
- Recording library.
- Remote configuration.
- Centralized log synchronization.
- Remote performance monitoring.
- Actual update installation.
- Remote keyboard or mouse control.

These belong to subsequent development steps.

## 32. Final report

Provide:

- Implementation summary.
- Files created and modified.
- Dependencies added or removed.
- Native IPC commands added.
- Preference storage implementation.
- Role initialization architecture.
- Actual screenshots.
- Frontend test results.
- Rust test results.
- Native desktop validation results.
- COM 1 and COM 2 performance comparison.
- Comparison against Phase 2.2.
- Git branch and commit status.
- Security findings.
- Remaining blockers.
- Implementation decisions.
- Documentation generated.

Select exactly one final status:

```text
READY FOR PHASE 2.4
```

```text
PARTIALLY READY — ACTION REQUIRED
```

```text
BLOCKED — PREREQUISITES REQUIRED
```

Do not declare full readiness while mandatory validations or required approvals remain unresolved.

## 33. Final instructions

- Execute the implementation rather than only preparing a plan.
- Implement Phase 2.3 only.
- Preserve the existing Tauri and Rust architecture.
- Preserve the Phase 2.2 design system.
- Prioritize lightweight COM 1 initialization.
- Ensure COM 2 modules are loaded only when required.
- Do not fabricate tests, screenshots or performance measurements.
- Document all implementation decisions and limitations.
- Stop after Phase 2.3 and wait for approval.

**Start DualConnect Phase 2.3 development now.**
