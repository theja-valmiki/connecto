# DualConnect Phase 2 delivery

25 December 2026 · Windows x64 · 0.2.0

**PARTIALLY READY — ACTION REQUIRED**

The application runs in simulation mode. The original 150 MB total memory goal was missed in both roles. The first client launch exceeded two seconds. See [measurements](PHASE_2_PERFORMANCE_REPORT.md) and [Phase 3 prerequisites](PHASE_3_READINESS.md).

## Implementation history

Work continued from 94fa138 on feature/phase-2-ui-ux. The earlier foundation, onboarding and native preference work remain in place. The Phase 1 report is unchanged.

| Step | Commit               | Scope                                                               |
| ---- | -------------------- | ------------------------------------------------------------------- |
| 2.4  | 4117c46              | Primary session controls, permissions and indicators                |
| 2.5  | 9baf314              | Management dashboard and stream previews                            |
| 2.6  | 9e497b1              | Discovery, manual address, pairing, trust and reconnect simulation  |
| 2.7  | faafd60              | Viewer windows and media controls                                   |
| 2.8  | e30bc4a              | Recording metadata, storage checks, recovery and library            |
| 2.9  | c302c6c              | Local samples, simulated remote panel and event logs                |
| 2.10 | 131b592              | Console settings, notifications, guarded exit and simulated updates |
| 2.11 | d4ac602              | Validation, role checks, local path checks and lazy loading         |
| 2.12 | This delivery commit | Version, release packages, tests and documentation                  |

## Behavior and boundaries

The application uses native window controls, local preferences, disk capacity, picker dialogs and Windows process information. New IPC names are open_viewer, close_viewer, recording_space, external_mp4 and local_metrics. See src-tauri/src/commands, src/services and src/features. [Service contracts](SERVICE_CONTRACTS.md) describe their responsibilities.

Pairing, peer configuration, sharing, audio, encoding, recording, remote performance, log synchronization and updates run as demonstrations. Consent is volatile. COM 1 and COM 2 simulate peers separately. There is no real capture, MP4 generation, authenticated LAN connection or remote input. See [mock guide](MOCK_SERVICE_GUIDE.md).

Recording recovery preserves metadata and interruption reasons. A failed finalization stays marked for review. Recording duration after a crash may be unknown. Simulated batches report receipt and retain local logs on failure. They do not replay a real peer queue. Native notifications depend on WebView permission and platform support. Theme and sidebar save immediately. Console defaults and native identity use separate stores, so a failed settings save can be partial.

## Verification

44 frontend tests and 25 Rust tests passed. [Automated and Windows tests](PHASE_2_TEST_REPORT.md) include the test counts, desktop checks and outstanding manual scenarios. See [screenshots and UI notes](UI_UX_DESIGN.md). The benchmark covered one short launch per role and a navigation exercise. Native working sets were below 27 MiB. The measured process trees reached 356.88 and 379.83 MiB at idle.

## Windows artifacts

npm.cmd run tauri:build completed with exit 0. Files are local under target/release, with installers in bundle/nsis and bundle/msi. Both installers are below 15 MB. WebView2 Runtime is required. Budget separately for runtime provisioning on machines without it.

The NSIS configuration uses downloadBootstrapper when WebView2 is missing.

| Artifact                        |   Bytes | Authenticode | SHA-256                                                          |
| ------------------------------- | ------: | ------------ | ---------------------------------------------------------------- |
| dualconnect.exe                 | 4816896 | NotSigned    | 6F02FE7BC2867D6FB1AF105D20AF2BCD76360E210B8B745421C11F2186A5B3AE |
| DualConnect_0.2.0_x64_en-US.msi | 2400256 | NotSigned    | A7ADF03D8616229BE69FE8E3A8C478F289200FAB411523CBBCB7B0D7734A6B85 |
| DualConnect_0.2.0_x64-setup.exe | 1688978 | NotSigned    | 845D23A6964D9B90FF21AA7D7DD53F1CFF0645A69BDFAD3E76BD2A028547AFE8 |

No installer was run or published. Signing, distribution and installation require separate action.

## Security and handoff

Storage and process commands check the main console role. Playback requires a native file choice. The CSP restricts content and no remote-input or general shell interface was added. Logs use fixed event descriptions. Local demonstration data is unencrypted. npm audit reported zero vulnerabilities. The scoped credential pattern scan found no matching secrets. Pattern checks cannot establish absence of all secrets.

CI includes feature branches. The release workflow is tag-triggered. Only the feature branch is intended for GitHub. No release tags or binaries are part of the commit. Performance acceptance, additional desktop validation and explicit approval to begin Phase 3 remain open.

---

## Historical Phase 2.1 record

The following earlier report is retained for traceability. Its version and status refer to that earlier checkpoint.

# DualConnect — Phase 2 Progress Report

**25 December 2026 · Version 0.0.1 · Phase 2.1 in progress**

**PARTIALLY READY — ACTION REQUIRED**

The development app launched and all six frontend tests passed. Phase 2.1 validation remains incomplete. Phase 2.2 has not started.

## Current validation update

The earlier session below is preserved as history. The latest checks passed 6 frontend and 16 Rust tests, exercised four native commands and all existing routes, rebuilt the release packages and completed three 15-minute runs. Memory, startup consistency, licensing and Git identity still require action.

- [Validation, security, Git and release checksums](PHASE_2_1_REPORT.md)
- [Performance and memory comparison](PHASE_2_BASELINE_REPORT.md)
- [Implementation plan](PHASE_2_IMPLEMENTATION_PLAN.md)
- [Progress checklist](PHASE_2_PROGRESS.md)
- [Phase 2.2 readiness](PHASE_2_2_READINESS.md)
- [Known limitations](KNOWN_LIMITATIONS.md)
- [Release screenshot](phase-2-1-dashboard.png)

## 1. Earlier session — scope and baseline

[Phase 2.1 instructions](prompt.md) describe Phase 1 as reported complete. The [Phase 1 status report](PHASE_1_REPORT.md) records **PARTIALLY READY — ACTION REQUIRED**. This update retains that assessment and separates historical results from the checks performed in this session.

## 2. Checks performed in this session

| Check                   | Result             | Evidence                                                                                                                                                                                                         |
| ----------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm.cmd run tauri:dev` | Launched           | Vite 8.4.6 served localhost on port 1420. Cargo finished the debug build in 5.88 s and launched `target/debug/dualconnect.exe`. The development session was left running, so no final exit code was recorded.    |
| Desktop window          | Responding         | Windows reported the title DualConnect and `Responding=True` for process 19752. No startup error appeared in the observed logs.                                                                                  |
| `npm.cmd run test:run`  | Passed on retry    | The sandbox denied a temporary Vite configuration write (`EPERM`) before tests started. Outside the sandbox, Vitest completed in 12.03 s with exit code 0. All 3 files passed, with 6 tests passed and 0 failed. |
| Repository              | Partial inspection | Local `main` had no commits, no remotes were listed and no root `LICENSE` file was present. No branch was created.                                                                                               |

Cargo build time does not measure application startup. Window responsiveness alone does not verify rendering, navigation or native IPC.

## 3. Historical Phase 1 results

These figures come from [Phase 1 sections 3.3–3.8 and 5](PHASE_1_REPORT.md). They were not remeasured in Phase 2.1.

| Release metric                       | Cold run  | Warm run  |
| ------------------------------------ | --------- | --------- |
| Startup to UI IPC ready              | 1,666 ms  | 1,288 ms  |
| Idle CPU over 5 seconds              | 0.000%    | 0.000%    |
| Native working set                   | 28.92 MB  | 26.07 MB  |
| Total working set including WebView2 | 399.32 MB | 402.49 MB |
| Total private bytes                  | 179.48 MB | 179.34 MB |

Both total memory measurements exceeded the original 150 MB target. The native working set was below the 50 MB target in the Phase 2.1 prompt.

Phase 1 recorded 15 passing Rust tests, live IPC and theme checks, lazy media initialization and clean shutdown on Windows 11. The release executable (4.33 MiB), NSIS installer (1.48 MiB) and MSI installer (2.14 MiB) were unsigned. Windows 10 compatibility and installation or removal on the host remained unverified.

## 4. Outstanding work at the earlier checkpoint

| Area                                     | Outstanding verification                                                                                                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Repository and architecture              | Complete the source, documentation, dependency, workflow and security reviews. Verify the Windows toolchain, Cargo workspace membership and frontend architecture.                                     |
| Quality checks                           | Run the clean frontend install, type check, lint, formatting and production build. Run workspace formatting, compilation, Clippy and Rust tests.                                                       |
| Desktop runtime                          | Inspect rendering, navigation, themes and diagnostics. Exercise all four native commands and error handling in WebView2. Check idle media state, shutdown and remaining processes.                     |
| Release and performance                  | Rebuild and inspect the executable and both installers. Record sizes, checksums, signing and WebView2 requirements. Repeat startup, CPU and memory measurements using the Phase 2.1 sampling schedule. |
| Repository preparation and documentation | Resolve repository prerequisites, prepare the feature branch, complete the architecture and implementation plan, and finish the reports listed in prompt section 19.                                   |

## 5. Phase 2.2 readiness

Phase 2.1 is the only step started in this session. Steps 2.2 through 2.12 remain pending in the [twelve-step roadmap](prompt.md). Reassess readiness after the outstanding checks, including the memory review, are documented against section 20.

The earlier update added only `docs/PHASE_2_REPORT.md`. The Phase 1 report, prompt, application behavior, dependencies and configuration remain unchanged.
