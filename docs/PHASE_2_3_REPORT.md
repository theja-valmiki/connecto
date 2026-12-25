# DualConnect Phase 2.3 validation

25 December 2026 · Version 0.0.1 · Windows 11 x64

First launch now requires an explicit device role. Successful setup persists the role and device name locally. Restart loads only the selected layout. Settings supports renaming, appearance changes, role confirmation and diagnostics. Both role home pages remain disconnected placeholders. Phase 2.4 has not started.

See [routing and lifecycle](ROLE_BASED_ARCHITECTURE.md), [preferences](PREFERENCES_SCHEMA.md), [state](STATE_MANAGEMENT.md), [performance](PHASE_2_3_PERFORMANCE_REPORT.md), [screenshots](UI_UX_DESIGN.md#phase-23-first-launch-and-settings) and [readiness](PHASE_2_4_READINESS.md).

## Changes

- Added crates/storage/src/preferences.rs, registered it in lib.rs and linked the existing storage crate to Tauri. Updated the root, storage and Tauri manifests and Cargo.lock. Storage uses serde_json and tempfile 3.27.0, both already resolved in the workspace. No frontend dependencies or workspace members added or removed.
- Added src-tauri/src/commands/preferences.rs and registered get_preferences, save_preferences and get_device_info. Updated AppState, the command module and ping validation. The original four commands and all eleven workspace members remain.
- Added src/types/preferences.ts and src/services/preferences.ts. Extended useAppStore, App.tsx, AppLayout, ConsoleLayout, OnboardingLayout, the sidebar, shared confirmation dialog and ErrorBoundary.
- Replaced the onboarding and settings placeholders. Added ClientEntry, ConsoleEntry, ChangeRole and the shared Diagnostics route. Retained the original dashboard diagnostics and lazy placeholder features.
- Added tests/Preferences.test.tsx and storage tests. Updated the existing App and Shell test fixtures for the guarded diagnostics route and native preferences. Kept the original 15 frontend and 16 Rust cases. Formatted the supplied Phase 2.3 prompt.
- Continued feature/phase-2-ui-ux from 586ee57 using the configured origin. The prompt URL was an unfilled placeholder. The MIT license, main and develop were left intact.

## Local quality checks

| Command                                               | Exit | Seconds | Passed | Failed |
| ----------------------------------------------------- | ---: | ------: | -----: | -----: |
| npm.cmd run typecheck                                 |    0 |    8.46 |      — |      — |
| npm.cmd run lint                                      |    0 |    9.23 |      — |      — |
| npm.cmd run format:check                              |    0 |    5.36 |      — |      — |
| npm.cmd run test:run                                  |    0 |   25.04 |     30 |      0 |
| npm.cmd run build                                     |    0 |   18.60 |      — |      — |
| cargo fmt --all -- --check                            |    0 |    0.65 |      — |      — |
| cargo check --workspace                               |    0 |   21.51 |      — |      — |
| cargo clippy --workspace --all-targets -- -D warnings |    0 |    6.17 |      — |      — |
| cargo test --workspace                                |    0 |  142.41 |     24 |      0 |
| npm.cmd run tauri:build                               |    0 |  334.81 |      — |      — |

Wall times include startup and some concurrent compilation. During development the workspace dependency declaration, MUI styling prop and Tauri command lint handling needed corrections. A full frontend run during compilation timed out waiting for the lazy diagnostics page (exit 1, 32.02 s). The same text assertion now allows up to five seconds. The rerun passed. Vitest reported jsdom environment startup cost for five files. No final compiler or lint warnings were observed.

Storage tests use temporary directories. They cover missing files, theme migration, serialization, role and theme validation, rejected names and flags, recovery, unsupported future versions, failed writes, atomic reload and competing writes. Frontend coverage includes keyboard selection, pending saves, stale routes, migration ordering, error recovery, name editing, confirmation and cancellation, switching in both directions and transient cleanup.

## Native release scenarios

To isolate Windows app data, the desktop runs used the same release sources and Vite assets with a temporary identifier override of com.dualconnect.phase23validation. The normal production executable was restored and its hash matched the original. No production preferences were modified. Live checks used WebView2 loopback inspection and Win32 window state. Screenshots used STUDIO-PC in the test process environment after a separate comparison with the actual computer name.

| Scenario            | Observed evidence                                                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First launch        | No checked radio, Continue disabled, actual hostname matched the Windows environment. Light migrated from the legacy key and the key was removed.                                               |
| COM 1               | Selected COM 1, saved and reached /client. Restart opened the primary client without onboarding, management sidebar or console entry chunk.                                                     |
| Change role         | Selected COM 2 in settings, confirmed and observed /console with one title bar and sidebar. Ten additional switches alternated layouts.                                                         |
| COM 2               | Restart restored the companion role and collapsed sidebar. Appearance, expand and collapse worked.                                                                                              |
| Damaged preferences | Deliberately malformed isolated JSON yielded a recovery notice and unassigned onboarding. The backup matched the original malformed bytes.                                                      |
| Regression          | Minimize and restore verified via Win32. Maximize and restore buttons operated. System diagnostics reached IPC Ready. Ping and simulated INVALID_INPUT rendered. Heavy media remained inactive. |

## Packaging and security

| Production artifact             |   Bytes | Signing   |
| ------------------------------- | ------: | --------- |
| dualconnect.exe                 | 4675584 | NotSigned |
| DualConnect_0.0.1_x64-setup.exe | 1629999 | NotSigned |
| DualConnect_0.0.1_x64_en-US.msi | 2326528 | NotSigned |

One installer per packaging format covers both roles. No installer was installed or uploaded. Existing CSP and capabilities are unchanged. The storage command accepts snapshots only. No general file or shell command is exposed. Ping now rejects input over 1024 bytes. Production rendering failures suppress exception details, and diagnostic transport failures show generic text. Review native authorization again before introducing sessions. A local role choice grants no sharing or recording consent.
