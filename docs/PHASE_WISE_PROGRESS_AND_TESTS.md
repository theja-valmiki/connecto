# DualConnect | Historical test evidence

> The original Phase 1–7 review below describes 0.6.0. See [Phase 1–10 final testing](PHASE_WISE_FINAL_TESTING.md) for current implementation status and outstanding checks.

**26 December 2026 · Windows x64 · Version 0.6.0 · Commit [6914179](https://github.com/theja-valmiki/connecto/commit/6914179)**

DualConnect now supports local device approval, encrypted LAN sessions, video sharing in both directions, and one-way application or system audio. COM 1 is the primary client. COM 2 is the management console. Each device controls what it shares.

**Readiness is partial.** Separate Windows profiles on one computer demonstrated application video and audio playback. The remaining acceptance test is a two-PC session with both video directions and audio running together. Recording remains simulated.

## Delivery by phase

Counts are checkpoints for the whole suite at each milestone. Tests carry forward between phases, so adding the rows would count the same tests repeatedly. The links open the original reports.

| Phase                                                                                                               | Version | Delivered                                    | Frontend | Rust |
| ------------------------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------- | -------: | ---: |
| [1](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_1_REPORT.md) | 0.0.1   | Desktop foundation                           |        6 |  16* |
| [2](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_REPORT.md) | 0.2.0   | Role-based interface and simulated workflows |       44 |   25 |
| [3](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_3_REPORT.md) | 0.3.0   | Authenticated LAN control                    |       47 |   34 |
| [4](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_4_REPORT.md) | 0.4.0   | COM 1 screen to COM 2                        |       48 |   39 |
| [5](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_5_REPORT.md) | 0.4.1   | COM 2 application window to COM 1            |       52 |   41 |
| [6](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_6_REPORT.md) | 0.5.0   | COM 1 audio to COM 2                         |       56 |   45 |
| [7](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_7_REPORT.md) | 0.6.0   | Windows viewer and session lifecycle         |       62 |   46 |

\* The original Phase 1 summary lists 15 Rust passes. [Phase 2.1](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_1_REPORT.md) counted 16 in the original breakdown and confirmed 16 on rerun.

## What the phase tests established

### 1. Desktop foundation

The Tauri desktop shell connects React and TypeScript to the Rust workspace. The initial tests covered application startup, theme selection and the native service boundary. Building an installer did not establish that a clean installation worked on another PC.

### 2. Interface and device roles

- [2.1](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_1_REPORT.md) established the Windows baseline. [2.2](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_2_REPORT.md) introduced the design system and shell. [2.3](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_3_REPORT.md) added explicit role selection and saved preferences.
- Steps 2.4–2.7 added client controls, console dashboards, simulated pairing and the viewer. Steps 2.8–2.12 added the recording library model, diagnostics, settings, guarded exit and validation.
- [UI tests](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_TEST_REPORT.md) exercised both roles. The [performance baseline](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_PERFORMANCE_REPORT.md) exceeded the 150 MB process-tree target. Those measurements describe 0.2.0. Current memory usage needs a new measurement.

### 3. LAN authentication and permissions

COM 1 creates a session and approves the peer. COM 2 discovers it or supplies a private address. Windows loopback tests exercised TLS, valid and invalid pairing codes, local approval, revocation, remembered identity, reconnect and forgetting a device. Discovery across a physical LAN and firewall behavior still need verification.

### 4. Screen video

The sender uses Windows Graphics Capture and Media Foundation H.264 with WebRTC transport. Tests covered signaling and permission denial. A desktop run confirmed session creation, cancellation and WebView2 H.264 support. That run captured no user screen. Full screen playback on a second PC and encoder fallback remain open.

### 5. Return video and release builds

A real synthetic window streamed from COM 2 to COM 1 on localhost. The viewer handled resize, pause, resume, fit, actual size, close and reopen. Source closure ended sharing while the control session remained connected. The software encoder was exercised. Both video directions running together still need verification.

The separate [Windows installer workflow](../.github/workflows/release.yml) supports manual builds with publishing disabled by default. [PR #2](https://github.com/theja-valmiki/connecto/pull/2) integrated it into develop.

### 6. Audio

WASAPI loopback captures the selected process tree or playback endpoint after consent. Opus audio travels over encrypted WebRTC. A selected test process produced measurable receiver energy. An unrelated tone did not raise energy during silence. Mute, volume, quality changes, replay and revocation were exercised. System-wide loopback, speaker audibility and sustained A/V timing remain unverified.

### 7. Windows integration

A local test showed fullscreen playback, Escape, detached playback, focus without a duplicate window, return to main, pause, resume and reopen. One monitor was available. The desktop API reported current membership. Physical display removal, Task View switching, notification delivery and lock or sleep recovery still need live checks. The implementation ends the session on lock or sleep and requires fresh authorization.

## Fresh regression run on 0.6.0

**108 tests passed, 0 failed.** The current checkout was tested once across all phases. Older releases were reviewed using their saved reports. No new physical-device or capture session was run for this review.

| Check                                      | Result                    | Coverage                                                                |
| ------------------------------------------ | ------------------------- | ----------------------------------------------------------------------- |
| npm.cmd run test:run -- --reporter=verbose | 62 passed across 15 files | Frontend and service behavior                                           |
| cargo test --workspace                     | 46 passed                 | Native commands, session rules, loopback transport, media and lifecycle |
| npm.cmd run typecheck                      | Passed                    | TypeScript                                                              |
| npm.cmd run lint                           | Passed                    | ESLint                                                                  |
| npm.cmd run build                          | Passed                    | Production frontend bundle                                              |

The preferences suite emitted a React act() warning about a ButtonBase update. The assertions passed. Review async interaction timing in Preferences.test.tsx when maintaining these tests.

### Frontend test breakdown

Each file appears once. Related phases share some tests.

| Related phases | Test files and passing counts                                                  | Total |
| -------------- | ------------------------------------------------------------------------------ | ----: |
| 1–2            | App 2, tauriService 3, theme 1, Preferences 15, Shell 9, Dashboard 1, Events 1 |    32 |
| 2–3            | Connection 3, Lan 8, Session 2                                                 |    13 |
| 2, 4–5         | Media 2, Recording 1, Recovery 4                                               |     7 |
| 6              | Audio 4                                                                        |     4 |
| 7              | Windows 6                                                                      |     6 |

The recording and recovery tests check modeled behavior. They do not establish that a playable recording was produced. Rust tests include a 20 ms Opus round trip, peer authorization checks and independent power and lock state transitions.

The earlier [branch CI run](https://github.com/theja-valmiki/connecto/actions/runs/51933064315) and [PR CI run](https://github.com/theja-valmiki/connecto/actions/runs/51933073824) passed on this commit, including the Windows debug build. Neither run published an installer.

## Phase 7 acceptance checklist

| Priority | Test to run                                                                 | Pass condition                                                                             |
| -------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1        | Pair two Windows PCs and start screen, application video and audio together | Both viewers advance, audio is audible and stopping one source leaves the others connected |
| 2        | Test application isolation, system output and device removal                | Only the approved source is sent and device loss requires a new selection                  |
| 3        | Interrupt the network, then separately test lock and sleep                  | Network retry respects the session policy. Lock and sleep stop capture until a new grant   |
| 4        | Switch desktops, change DPI and unplug the selected monitor                 | Viewer stays accessible and returns to a valid display                                     |
| 5        | Measure startup, resource use, A/V drift and repeated viewer closure        | Record results for both roles and check for growing resource use or orphan windows         |

See [Phase 8 readiness](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_8_READINESS.md) for the handoff. The later milestones are summarized below.

## Later milestones

| Phase                                                                                                               | Version    | Frontend | Rust | Evidence                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------- | ---------- | -------: | ---: | -------------------------------------------------------------------------------------------------------- |
| [8](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_8_REPORT.md) | 0.7.0      |       67 |   50 | Separate recording grants, local MP4 files, SQLite catalog, recovery tests and synthetic window playback |
| [9](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_9_REPORT.md) | 0.8.0      |       70 |   54 | Two local roles, telemetry, log acknowledgments and approved configuration persistence                   |
| [10](PHASE_10_REPORT.md)                                                                                            | 1.0.0-rc.1 |       72 |   54 | [Windows installer checks and smoke test](TEST_REPORT.md)                                                |

For the full baseline, [open the documentation snapshot](https://github.com/theja-valmiki/connecto/tree/8ce7ee9190872e27a42d1403936409508ea68b9c/docs). It contains original reports, screenshots, readiness handoffs and superseded implementation plans. Use the [current checklist](PHASE_WISE_FINAL_TESTING.md) for new tests.
