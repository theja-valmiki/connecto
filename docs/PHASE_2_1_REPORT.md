# Phase 2.1 validation • 25 December 2026

DualConnect 0.0.1 on Windows 11 25H2 x64 build 26200.9974. See [readiness](PHASE_2_2_READINESS.md), [measurements](PHASE_2_BASELINE_REPORT.md) and [progress](PHASE_2_PROGRESS.md).

## Execution summary

| Area                | Previous status                      | Current verification                                                                                                                                                                                  |
| ------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Development session | Left running                         | Closed the project debug window (PID 9564) gracefully, checked the project Vite command line, cleaned up and confirmed port 1420 was free. No other application's WebView2 processes were terminated. |
| Frontend            | Six tests passed after sandbox retry | Reinstalled 296 packages from the lockfile. All six tests passed again across three files.                                                                                                            |
| Rust                | Phase 1 reported 15 passes           | 16 passed across 11 members. The individual historical counts also sum to 16. The original report is preserved.                                                                                       |
| Distribution        | Historical unsigned packages         | Rebuilt both Windows x64 bundles and checked their hashes and signatures. No installation or publication.                                                                                             |

## Environment

Node 24.18.0, npm 11.16.0, rustc and Cargo 1.100.0, rustup 1.29.3, active stable host and installed target `x86_64-pc-windows-msvc`, Visual Studio Build Tools 2026, MSVC 14.51.36231, Windows SDK include version 10.0.26100.0, WebView2 159.0.4402.78, Git 2.55.0.windows.2 and Tauri CLI 2.13.1. No system tools or security settings changed.

## Quality checks

Wall times include command startup. Dashes indicate commands without test counts.

| Command                                                 | Exit | Seconds | Passed | Failed | Result                                                                    |
| ------------------------------------------------------- | ---: | ------: | -----: | -----: | ------------------------------------------------------------------------- |
| `npm.cmd ci --prefer-offline --no-audit`                |    0 |  262.22 |      — |      — | Clean install, audit run separately                                       |
| `npm.cmd run typecheck`                                 |    0 |    8.80 |      — |      — | Pass                                                                      |
| `npm.cmd run lint`                                      |    0 |    7.27 |      — |      — | Pass                                                                      |
| `npm.cmd run format:check`                              |    1 |    4.10 |      — |      — | Prettier flagged prompt, progress report and implementation plan Markdown |
| `npm.cmd run test:run`                                  |    0 |   13.28 |      6 |      0 | Pass, Vitest reported 11.51 s                                             |
| `npm.cmd run build`                                     |    0 |    7.57 |      — |      — | Pass, 943 modules                                                         |
| `cargo fmt --all -- --check`                            |    0 |    1.32 |      — |      — | Pass                                                                      |
| `cargo check --workspace`                               |    0 |   45.93 |      — |      — | Pass                                                                      |
| `cargo clippy --workspace --all-targets -- -D warnings` |    0 |   12.56 |      — |      — | Pass                                                                      |
| `cargo test --workspace`                                |    0 |   40.79 |     16 |      0 | Pass                                                                      |
| `npm.cmd run tauri:build`                               |    0 |  192.22 |      — |      — | Pass, includes both installers                                            |

After formatting, `npm.cmd run format:check` passed with exit 0 in 4.41 s. No other check warnings observed. Prettier aligned Markdown tables. The prompt diff contained only whitespace and table separator changes.

## Repository and security review

Cargo metadata confirmed the Tauri crate plus core, diagnostics, windows-native, connection, security, screen, audio, media, recording and storage. Tauri directly uses core, diagnostics and windows-native. The module list is static inventory, so it cannot detect future resources started outside that inventory. Workspace lints deny unsafe code, unwrap, expect and panic with a scoped startup expect allowance. The Rust and npm lockfiles resolved for the builds. CI includes frontend checks, workspace tests and a debug build. The release workflow bundles Windows artifacts. Neither hosted workflow ran here.

The main window has only `core:default`. No shell or general filesystem permissions or arbitrary command execution were found in the reviewed handlers. Opener is registered but no frontend use was found. Review removal separately. CSP is unset. Evaluate a restrictive policy before loading external content. Ping trims strings and rejects blank input but has no explicit length limit. ErrorBoundary logs errors and component stacks to the console. Review redaction before handling session data.

Local pattern searches of staged and working files including untracked text returned no matches for selected key, token and password patterns. This is not exhaustive. Ignore rules cover environment files, keys, logs, data, recordings and build outputs. npm audit reported zero vulnerabilities. OSV batch lookup returned 228 results for the Windows Cargo registry dependencies without reported advisories. These checks cover known findings at query time.

Preserve view-only access, local authorization, visible sharing and recording indicators and stop controls. No networking, capture, recording or Phase 2.2 functionality was added.

## Release artifacts

One 192.22 s build generated all three files under `target/release`, with installer subdirectories `bundle/nsis` and `bundle/msi`.

| Artifact                        |   Bytes | Change from Phase 1 | SHA-256                                                          | Authenticode |
| ------------------------------- | ------: | ------------------: | ---------------------------------------------------------------- | ------------ |
| dualconnect.exe                 | 4536832 |               −1536 | 8FA8E743CBE4233317556B704E05ECA466DB7139A591EAA747ACED055798FFE7 | NotSigned    |
| DualConnect_0.0.1_x64-setup.exe | 1556225 |                +122 | CC63B7CF7AF3BFCDED9E7FCEF45C2BAE522910C5641B42E19C03E286954CC619 | NotSigned    |
| DualConnect_0.0.1_x64_en-US.msi | 2240512 |                   0 | 7A3B7FEC613C8DEFE158BA558FBF721F47946EA90C4B7B1B249F2E1E86EC9D9B | NotSigned    |

The executable requires WebView2. Generated WiX checks for the installed runtime and NSIS uses downloadBootstrapper. Allow internet access for runtime setup when absent. Both installers meet the 15 MB size target excluding that runtime. Windows 10 and live installation remain untested.

## Live desktop verification

The [release dashboard screenshot](phase-2-1-dashboard.png) shows the native diagnostic cards. WebView2 inspection of the running Windows executable confirmed the camelCase fields from the typed service.

- `get_app_info` returned DualConnect 0.0.1, com.dualconnect.desktop, Windows, release and unassigned role.
- `get_system_info` returned Windows x86_64, four logical CPUs, 64-bit pointers and isWindows true.
- `get_backend_status` returned ready, uptime, ten modules and heavyMediaInitialized false before and after navigation. Core and diagnostics were ready. All four heavy modules were uninitialized_lazy.
- `ping_backend` returned ok, echo and backendUptimeMs. An initial probe used the wrong argument name and received the optional default pong. Retesting with the service's payload key echoed test. Whitespace and the simulated error both returned recoverable INVALID_INPUT from dualconnect-ipc with distinct messages. UI controls showed hello-from-react and the structured error.
- Light and dark switched body backgrounds to rgb(245,247,250) and rgb(11,17,32). System followed the dark host. Each selected control reported aria-pressed true.
- Verified path and rendered text for onboarding, connection, viewer, recording, settings and return to the dashboard. These are placeholder pages. Their older phase labels differ from the new roadmap. No functionality was changed.
- Both interactive runs exited with code zero. No matching app or WebView2 process remained after the final check.

## Git and licensing

Local main is unborn. Git reported no commits, no branches with commits, no remotes and no configured author name or email. The index already contained a foundation snapshot with unstaged differences in manifests, lockfile, routing, tests, configuration and removed template assets. Preserve these edits when preparing a coherent snapshot. The workspace author label alone does not establish the legal copyright holder.

Confirm the copyright holder for the 2026 MIT license and Git author name and email. Then review the final staged snapshot, commit locally on main, create develop and branch feature/phase-2-ui-ux from develop. No publishing is necessary.
