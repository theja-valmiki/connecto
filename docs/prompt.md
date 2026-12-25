# DualConnect — Phase 2.2: Design System & Application Shell

## 1. Objective

- Act as a Senior React TypeScript Developer, Rust Developer, Tauri Desktop Engineer and UI/UX Designer.
- Continue development of the existing DualConnect application.
- Implement Phase 2.2 according to DualConnect Blueprint v3.0.
- Build a professional, lightweight, reusable desktop application shell.
- Preserve the existing Phase 1 architecture and Phase 2.1 validations.
- Do not recreate the project from scratch.
- Do not proceed to Phase 2.3.

## 2. GitHub repository

- Repository URL: https://github.com/theja-valmiki/connecto.git

### Branching strategy

```text
main
develop
feature/phase-2-ui-ux
```

- Inspect the local and remote repository status.
- Resolve pending Git configuration and MIT license requirements.
- Preserve existing staged and unstaged changes.
- Review remote history before integrating local changes.
- Create the foundation commit if still missing.
- Create the required development and feature branches.
- Perform secret scanning before pushing.
- Do not force-push or overwrite existing remote history.
- Commit Phase 2.2 changes separately.
- Do not publish installers or releases.

## 3. Review existing implementation

Read the following documents before development:

- `PHASE_2_1_REPORT.md`
- `PHASE_2_BASELINE_REPORT.md`
- `PHASE_2_2_READINESS.md`
- `PHASE_2_IMPLEMENTATION_PLAN.md`
- `PHASE_2_PROGRESS.md`
- `ARCHITECTURE.md`
- `PROJECT_BLUEPRINT.md`
- `KNOWN_LIMITATIONS.md`

Preserve the validated baseline:

- Frontend tests: 6 passed.
- Rust tests: 16 passed.
- Cargo workspace: 11 members.
- Existing native IPC commands.
- Lazy media initialization.
- Existing release build configuration.
- Existing security restrictions.

Record unresolved Phase 2.1 approvals separately. Do not silently mark Phase 2.1 as fully completed.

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

Do not introduce Electron, Tailwind CSS, additional UI frameworks, Node.js backend servers or unnecessary dependencies.

## 5. Design system

Create a centralized, reusable Material UI design system.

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

### Design standards

- Font: Segoe UI with Windows system font fallback.
- Primary spacing: 8px.
- Secondary spacing: 4px.
- Default border radius: 8px.
- Animation duration: 120–180ms.
- Consistent typography hierarchy.
- Consistent button sizes.
- Consistent form field styling.
- Consistent status indicators.
- Minimal shadows.
- No excessive gradients.
- No unnecessary animations.
- Accessible color contrast.
- Visible keyboard focus indicators.
- Reduced-motion support.
- High-DPI compatibility.

Use centralized design tokens instead of hardcoded colors throughout components.

## 6. Theme management

Implement three appearance modes:

- System.
- Light.
- Dark.

Requirements:

- Default to Windows system theme.
- Detect system appearance changes.
- Apply theme changes without restarting.
- Persist the selected theme using the existing preference mechanism.
- Restore the theme after application restart.
- Prevent unnecessary theme initialization and rendering.
- Avoid visible theme flashing during startup where practical.
- Clean up system theme event listeners.
- Support consistent styling across dialogs, menus, tooltips and scrollbars.

Full preference schema and role persistence will be implemented in Phase 2.3.

## 7. Application window configuration

Configure the main Tauri application window.

| Property            | Value                         |
| ------------------- | ----------------------------- |
| Default width       | 1100 logical pixels           |
| Default height      | 720 logical pixels            |
| Minimum width       | 800 logical pixels            |
| Minimum height      | 500 logical pixels            |
| Resizable           | Yes                           |
| Maximizable         | Yes                           |
| Minimizable         | Yes                           |
| Full-screen support | Yes                           |
| Initial position    | Centered                      |
| Native decorations  | Disabled for custom title bar |

Requirements:

- Support Windows 10 and Windows 11.
- Support multiple display resolutions.
- Support Windows display scaling.
- Avoid unnecessary horizontal scrolling.
- Prevent content from overlapping the title bar.
- Preserve normal Windows taskbar behavior.
- Do not create additional WebView windows during startup.

## 8. Custom title bar

Implement a professional custom Windows title bar.

### Layout

```text
┌──────────────────────────────────────────────────────────┐
│ Logo  DualConnect   Device Role       ─    □    ×       │
├──────────────────────────────────────────────────────────┤
│                                                          │
│                   Application Content                    │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### Requirements

- Title bar height: approximately 40px.
- Display DualConnect application icon.
- Display application name.
- Provide a reusable device role indicator.
- Provide an optional connection status indicator.
- Display minimize button.
- Display maximize and restore button.
- Display close button.
- Support window dragging.
- Support double-click maximize and restore.
- Update maximize icon based on actual window state.
- Support keyboard accessibility.
- Provide tooltips for window controls.
- Prevent interactive buttons from triggering window dragging.
- Use appropriate Windows-style hover states.
- Use a red hover state for the close button.

Use actual Tauri native window APIs.

Validate:

- Minimize.
- Maximize.
- Restore.
- Close.
- Dragging.
- Resizing.
- Alt + F4.
- Windows Snap behavior.
- High-DPI scaling.

Document unsupported native behaviors instead of claiming full compatibility.

Do not implement hidden windows, screen-sharing exclusion or application concealment.

## 9. Application layouts

Create reusable layout components for future role-based development.

### AppLayout

- Shared application shell.
- Custom title bar.
- Main content container.
- Notification container.
- Error boundary.
- Theme integration.

### ClientLayout

- Designed for future COM 1 lightweight client.
- No sidebar.
- Centered main content.
- Minimal status area.
- Essential controls area.

### ConsoleLayout

- Designed for future COM 2 management console.
- Collapsible sidebar container.
- Main content area.
- Page header.
- Optional status area.

### OnboardingLayout

- Centered content.
- Application branding.
- No sidebar.
- Responsive content container.

### ViewerLayout

- Dedicated content area.
- Optional toolbar container.
- Full-screen-ready layout.
- No management sidebar.

Implement layout foundations only.

Do not implement complete COM 1 or COM 2 dashboards, onboarding workflows or detached viewer windows in this step.

## 10. Sidebar foundation

Create a reusable sidebar component for future COM 2 integration.

### Dimensions

- Expanded width: 220px.
- Collapsed width: 64px.

### Future navigation items

- Dashboard.
- Connection.
- Media.
- Recordings.
- Performance.
- Logs.
- Settings.

### Requirements

- Expand and collapse functionality.
- Active navigation indicator.
- Consistent icon sizing.
- Tooltips in collapsed mode.
- Keyboard navigation.
- Accessible navigation labels.
- Smooth transition.
- Responsive content resizing.
- Reusable navigation configuration.
- No unnecessary component re-renders.

Use existing routes or clearly labeled placeholders for unfinished features.

Do not implement actual management modules.

## 11. Reusable UI components

Create reusable components where required:

```text
Button
IconButton
StatusBadge
PageHeader
SectionHeader
AppCard
EmptyState
LoadingState
ErrorState
ConfirmationDialog
FormField
Tooltip
Divider
StatusBar
NotificationContainer
```

Requirements:

- Use Material UI primitives.
- Avoid unnecessary wrappers around every MUI component.
- Support light and dark themes.
- Support disabled and loading states.
- Support keyboard interaction.
- Use consistent spacing and typography.
- Maintain strongly typed component properties.
- Avoid duplicated styling.
- Do not introduce business logic into shared UI components.

## 12. Frontend folder structure

Incrementally evolve the existing structure toward:

```text
src/
├── app/
│   ├── App.tsx
│   ├── router.tsx
│   └── providers.tsx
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
├── themes/
│   ├── tokens.ts
│   ├── lightTheme.ts
│   ├── darkTheme.ts
│   └── index.ts
├── stores/
│   └── appearanceStore.ts
├── hooks/
├── services/
│   └── ipc/
├── features/
├── types/
├── utils/
└── tests/
```

- Reuse existing files where possible.
- Do not duplicate existing stores or providers.
- Do not create unnecessary empty folders.
- Avoid circular dependencies.
- Preserve existing feature routes.
- Preserve existing native diagnostic functionality.

## 13. Existing foundation diagnostics

- Preserve all existing Phase 1 diagnostic components.
- Keep existing diagnostic functionality accessible.
- Prepare the diagnostics component for future integration into Settings.
- Preserve existing IPC commands:

```text
get_app_info
get_system_info
get_backend_status
ping_backend
```

- Do not remove existing tests.
- Do not initialize heavy media modules.
- Do not introduce periodic diagnostic polling.
- Do not implement centralized monitoring in this step.

## 14. Security requirements

- Preserve least-privilege Tauri capabilities.
- Add only the native window permissions required for the custom title bar.
- Validate native IPC inputs.
- Do not expose unrestricted shell execution.
- Do not expose arbitrary filesystem access.
- Review the previously identified unset CSP configuration.
- Evaluate a restrictive CSP compatible with the existing local application.
- Review unused opener plugin usage before considering removal.
- Document pending IPC input-length and diagnostic redaction improvements.
- Do not disable Windows security controls.
- Do not implement unauthorized capture or recording.

## 15. Performance requirements

Preserve the lightweight application architecture.

### Optimization requirements

- Use selective Material UI imports.
- Preserve route-based lazy loading.
- Avoid importing complete icon libraries.
- Avoid unnecessary global state.
- Avoid unnecessary component re-renders.
- Avoid duplicate theme providers.
- Avoid duplicate event listeners.
- Avoid background polling.
- Avoid additional WebView instances.
- Clean up native window event subscriptions.
- Keep future media modules uninitialized.
- Avoid speculative optimization without measurements.

### Existing performance baseline

| Metric              | Phase 2.1 result  |
| ------------------- | ----------------- |
| IPC-ready startup   | 1380–2193 ms      |
| Idle CPU            | 0–0.226%          |
| Native working set  | 23.59–28.36 MiB   |
| Total working set   | 298.67–395.82 MiB |
| Total private bytes | 141.52–160 MiB    |
| NSIS installer      | 1.48 MiB          |
| MSI installer       | 2.14 MiB          |

### Performance targets

| Metric                  | Target                            |
| ----------------------- | --------------------------------- |
| Startup                 | ≤2 seconds                        |
| Idle CPU                | ≤1%                               |
| Native idle memory      | ≤50 MB                            |
| Installer size          | ≤15 MB excluding WebView2 runtime |
| Original total idle RAM | ≤150 MB                           |

The original total idle RAM target remains unmet.

The Phase 2.1 report proposed 180 MiB private bytes and 440 MiB summed working-set alert thresholds. These are not approved replacement targets.

Continue UI development while tracking the unresolved memory exception separately.

Do not silently revise performance targets.

## 16. Automated testing

### Theme tests

- Default system theme.
- Light theme switching.
- Dark theme switching.
- System appearance changes.
- Theme persistence.
- Theme restoration.
- Event listener cleanup.

### Title bar tests

- Application name rendering.
- Minimize command.
- Maximize command.
- Restore command.
- Close command.
- Window state synchronization.
- Accessible button labels.
- Event listener cleanup.

### Layout tests

- AppLayout rendering.
- ClientLayout without sidebar.
- ConsoleLayout with sidebar.
- OnboardingLayout rendering.
- ViewerLayout rendering.
- Sidebar expand and collapse.
- Active navigation state.
- Existing route compatibility.

### Shared component tests

- Button disabled state.
- Loading state.
- Error state.
- Confirmation dialog.
- Status badge.
- Keyboard accessibility.

### Regression tests

- Existing frontend tests.
- Existing Rust tests.
- Existing IPC commands.
- Existing diagnostic screens.
- Existing theme behavior.
- Lazy media initialization.
- Clean application shutdown.

Use deterministic mocks for frontend native window tests.

Validate actual Windows window operations separately in the running desktop application.

## 17. Mandatory quality checks

Inspect the existing scripts and execute their actual equivalents:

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

Execute Tauri release build:

```bash
npm.cmd run tauri:build
```

Record actual:

- Exit codes.
- Execution durations.
- Test counts.
- Failed tests.
- Warnings.
- Build sizes.
- Installer sizes.

Do not report unexecuted commands as passed.

## 18. Native desktop validation

Launch the actual Windows desktop application.

Validate:

- Default 1100 × 720 window.
- Minimum window dimensions.
- Custom title bar.
- Window dragging.
- Minimize and restore.
- Maximize and restore.
- Window resizing.
- Windows Snap behavior.
- System theme.
- Light theme.
- Dark theme.
- Theme persistence after restart.
- Sidebar expand and collapse.
- Existing diagnostic functionality.
- Native IPC responses.
- Application shutdown.
- No orphaned application-owned processes.

Test display scaling at available configurations, preferably:

- 100%.
- 125%.
- 150%.
- 200%.

Document unavailable test environments.

## 19. Performance benchmarking

Use the release executable.

Perform at least three comparable benchmark runs.

Measure:

- Time to usable application window.
- Time to IPC readiness.
- Idle CPU.
- Native working set.
- Total application process-tree working set.
- Total private bytes.
- WebView2 process count.
- Frontend bundle size.
- Installer sizes.
- Memory after repeated theme switching.
- Memory after repeated sidebar expansion and collapse.
- Memory after repeated window resizing.

Capture idle measurements at:

- 30 seconds.
- One minute.
- Five minutes.
- Fifteen minutes.

Compare against the Phase 2.1 baseline.

Investigate measurable regressions.

Do not artificially trim memory or terminate required WebView2 processes.

## 20. Screenshots

Capture actual implemented application screenshots:

```text
phase-2-2-dark-theme.png
phase-2-2-light-theme.png
phase-2-2-system-theme.png
phase-2-2-sidebar-expanded.png
phase-2-2-sidebar-collapsed.png
phase-2-2-client-layout.png
phase-2-2-console-layout.png
phase-2-2-maximized-window.png
```

Store screenshots in the existing documentation directory.

Do not fabricate screenshots.

## 21. Documentation

Create or update:

```text
docs/
├── PHASE_2_2_REPORT.md
├── PHASE_2_2_PERFORMANCE_REPORT.md
├── PHASE_2_3_READINESS.md
├── PHASE_2_PROGRESS.md
├── UI_UX_DESIGN.md
├── DESIGN_SYSTEM.md
├── ARCHITECTURE.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Components implemented.
- Files created and modified.
- Design tokens.
- Layout architecture.
- Theme architecture.
- Native window implementation.
- Added permissions.
- Dependencies added or removed.
- Test results.
- Performance comparison.
- Screenshots.
- Known limitations.
- Pending Phase 2.1 approvals.
- Phase 2.3 readiness.

Keep the application version unchanged during intermediate Phase 2 steps. Version 0.2.0 will be finalized in Phase 2.12.

## 22. Acceptance criteria

- [ ] Existing architecture preserved.
- [ ] Git repository prerequisites addressed.
- [ ] Centralized design tokens implemented.
- [ ] Material UI design system implemented.
- [ ] System, light and dark themes implemented.
- [ ] Theme persistence validated.
- [ ] Custom title bar implemented.
- [ ] Native window controls validated.
- [ ] Default 1100 × 720 window configured.
- [ ] Minimum window dimensions configured.
- [ ] Responsive layouts implemented.
- [ ] ClientLayout implemented.
- [ ] ConsoleLayout implemented.
- [ ] OnboardingLayout implemented.
- [ ] ViewerLayout foundation implemented.
- [ ] Collapsible sidebar implemented.
- [ ] Reusable UI components implemented.
- [ ] Keyboard accessibility validated.
- [ ] Existing diagnostics preserved.
- [ ] Existing IPC commands preserved.
- [ ] Heavy media modules remain inactive.
- [ ] Frontend tests passed.
- [ ] Rust tests passed.
- [ ] Release build passed.
- [ ] Performance benchmarks recorded.
- [ ] Performance regressions investigated.
- [ ] Actual screenshots captured.
- [ ] Documentation completed.
- [ ] Phase 2.3 readiness assessed.

## 23. Out of scope

Do not implement:

- First-launch role selection.
- Device role persistence.
- Complete COM 1 client.
- Complete COM 2 management console.
- LAN discovery.
- Device pairing.
- Authentication.
- Screen capture.
- Audio capture.
- WebRTC streaming.
- Detached viewer windows.
- Automatic recording.
- MP4 generation.
- Centralized log synchronization.
- Remote performance monitoring.
- Remote configuration.
- Actual update installation.

These belong to subsequent development steps.

## 24. Final report

Provide:

- Implementation summary.
- Files created and modified.
- Actual screenshots.
- Frontend test results.
- Rust test results.
- Native window validation results.
- Performance comparison against Phase 2.1.
- Release artifact sizes.
- Git branch and commit status.
- Security findings.
- Remaining blockers.
- Decisions made during implementation.
- Documentation generated.

Select exactly one final status:

```text
READY FOR PHASE 2.3
```

```text
PARTIALLY READY — ACTION REQUIRED
```

```text
BLOCKED — PREREQUISITES REQUIRED
```

Do not declare readiness while mandatory validations or required approvals remain unresolved.

## 25. Final instructions

- Execute the implementation rather than only generating a development plan.
- Preserve existing working functionality.
- Implement Phase 2.2 only.
- Follow the approved DualConnect Blueprint v3.0.
- Prioritize performance, correctness, maintainability and UI consistency.
- Do not fabricate tests, screenshots or performance measurements.
- Document all unresolved issues and implementation decisions.
- Stop after Phase 2.2 and wait for approval.

**Start DualConnect Phase 2.2 development now.**
