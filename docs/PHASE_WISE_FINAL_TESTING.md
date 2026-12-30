# DualConnect 1.0.0-rc.1 | Phase 1–13 completion and final testing

**Previous production baseline · 0.8.0** · 27 December 2026 · [main 2fc417f](https://github.com/theja-valmiki/connecto/commit/2fc417f33e87ed7b8a058772a7116c8e357dafc6) · [Production PR #8](https://github.com/theja-valmiki/connecto/pull/8)

[Phase 9 PR #7](https://github.com/theja-valmiki/connecto/pull/7) reached develop at 42b8e09. [Develop CI](https://github.com/theja-valmiki/connecto/actions/runs/52011036545) and [PR #8 CI](https://github.com/theja-valmiki/connecto/actions/runs/52011631263) passed before merge, including the Windows debug build. Both branches contained identical tracked files at promotion. No installer was published.

**Evidence so far** · The Phase 9 suite passed 70 frontend and 54 Rust tests. One Windows computer with two profiles demonstrated pairing, monitoring, permission reset, configuration persistence, log sync and playback of a previously recorded test MP4. Physical two-PC acceptance remains pending. Historical test totals in the linked reports overlap.

[PR #10](https://github.com/theja-valmiki/connecto/pull/10) promoted the RC to main at a8dc9c4. See the [Phase 1–7 review](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_WISE_PROGRESS_AND_TESTS.md) for earlier results.

## Completed and pending by phase

Completed means the feature or check has implementation evidence. Pending means acceptance still needs evidence or a fix. The manual results below remain blank until the tester records them.

| Phase                    | Completed                                                                                                                                 | Pending                                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1 · Foundation           | Tauri shell, Rust IPC, Windows build                                                                                                      | Clean-machine startup and runtime installation                                                                             |
| 2 · Interface            | Role selection, preferences, console navigation                                                                                           | Mixed DPI, accessibility and upgrade persistence                                                                           |
| 3 · LAN                  | Authenticated pairing, pin reuse, revocation and reconnect tests                                                                          | Pairing dependency updates and physical network recovery                                                                   |
| 4 · Screen               | COM 1 capture and authorized viewing                                                                                                      | Physical display capture, 1080p30 and latency                                                                              |
| 5 · Return video         | Selected COM 2 window and earlier loopback playback                                                                                       | Concurrent video in both directions on separate devices                                                                    |
| 6 · Audio                | Playback capture and Opus transport                                                                                                       | Application isolation, device removal and sustained A/V sync                                                               |
| 7 · Windows              | Detached viewer and session lifecycle handling                                                                                            | Lock, sleep, virtual desktops, monitor unplug and driver matrix                                                            |
| 8 · Recording            | Session grants, MP4, SQLite catalog, recovery tests and synthetic MP4 playback                                                            | Real simultaneous automatic recordings, external playback, full disk and crash recovery                                    |
| 9 · Management           | Remote samples, log batching, ACKs, rejection and saved interval verified on loopback                                                     | GPU and network counters, long retention, peer-specific history, memory and broader settings                               |
| 10 · Release             | RC versioning, mock isolation, SQLite update, audit, Windows CI, EXE and MSI generation, checksums, extracted app startup and test guides | Two unresolved RustSec advisories, physical acceptance, setup lifecycle, signing, signed updates, performance and approval |
| 11 · Development signing | [Signed EXE, NSIS, MSI, payload checks and audit](PHASE_11_REPORT.md)                                                                     | App Control blocked startup, authorized trust, setup lifecycle, hosted signing and physical device checks                  |
| 12 · P2P                 | [Role setup, COM 2 signaling, bounded sessions, paired devices and ICE configuration](PHASE_12_REPORT.md)                                 | Physical LAN and WAN, public endpoint, TURN, install and security acceptance                                               |
| 13 · Live media          | [Home viewer, measured RTP feedback, adaptive caps and shared recorder inputs](PHASE_13_REPORT.md)                                        | Single transport, physical capture, sync, hardware, LAN and TURN validation                                                |

See [test evidence](TEST_REPORT.md) for current installer and CI status.

## RC validation evidence

Windows 11 x64 local regression passed 72 frontend and 54 Rust tests. Both RC test profiles paired on one host with all grants off. Acknowledgments, 4.996-second sampling after approval, revocation, cleanup and playback of an earlier MP4 passed. The debug profiles exceeded native and total idle memory targets. See [test results](TEST_REPORT.md) and [performance](PERFORMANCE_REPORT.md). These results do not complete physical two-PC testing.

### Release build result

The [installer job](https://github.com/theja-valmiki/connecto/actions/runs/52015069391) passed on 67c809d. Both packages are unsigned. The extracted x64 app launched in 1.121 seconds to first window and closed. One idle release sample measured 0.192% CPU, 46.75 MB native and 392.28 MB full tree. The tree exceeded 150 MB. Clean installation remains pending. See the [artifact table](TEST_REPORT.md#verified-installer-artifacts) for names, sizes and checksums.

## Prepare both PCs

Use the same reviewed 1.0.0-rc.1 test build on two Windows PCs on a private LAN. Assign COM 1 to the primary client and COM 2 to the console. Prepare a harmless moving test window, a short local audio clip you can share, headphones and a disposable recording folder with more than 2 GiB free. Use a second display for display tests if available.

| Test record                       | COM 1 | COM 2 |
| --------------------------------- | ----- | ----- |
| Windows version, CPU, GPU and RAM |       |       |
| Build, display scale and network  |       |       |
| Tester and date                   |       |       |

Record **Pass**, **Fail** or **Blocked** for each row. Attach a timestamp and sanitized evidence for failures. Exclude access codes, personal file paths and private content. Reconnect and grant individual permissions again as needed.

## Phase checklist

| Phase and delivery                                                                                                                        | Action                                                                                                                                              | Expected result                                                                                                                          | Actual result / notes |
| ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| [1 · Desktop foundation](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_1_REPORT.md)  | Launch both apps, open settings, exit fully and relaunch.                                                                                           | Both windows respond, settings load and exit leaves no app process.                                                                      | Pending               |
| [2 · Role-based UI](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_2_REPORT.md)       | Save distinct device names and themes. Resize and restart.                                                                                          | Roles, names and themes persist. Advanced controls appear only on COM 2.                                                                 | Pending               |
| [3 · LAN pairing](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_3_REPORT.md)         | Try a wrong code, reject a valid request, then approve a fresh request.                                                                             | Wrong and rejected attempts fail. Approval connects with sharing off.                                                                    | Pending               |
| 3 · Trust and recovery                                                                                                                    | Remember the peer, interrupt the LAN briefly, reconnect, then forget the peer and try again.                                                        | Retry respects the configured timeout. New sessions require fresh sharing grants. Forgetting removes remembered access.                  | Pending               |
| [4 · Screen](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_4_REPORT.md)              | Request COM 1 screen, decline, approve, open the viewer and revoke while moving the test window.                                                    | No frames before approval. Motion is visible after approval. Revocation stops new frames.                                                | Pending               |
| [5 · Return window](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_5_REPORT.md)       | Share only the COM 2 test window while COM 1 screen is active. Stop the return stream.                                                              | COM 1 sees only the selected window. COM 2 continues receiving the screen.                                                               | Pending               |
| [6 · Audio](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_6_REPORT.md)               | Test application audio with another app playing, then test system audio separately. Mute and revoke.                                                | Only approved audio reaches COM 2. Mute and revocation work independently of video.                                                      | Pending               |
| [7 · Windows integration](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_7_REPORT.md) | Move the viewer between monitors and desktops. Change DPI, disconnect the display, then lock and resume.                                            | Viewer remains reachable. Lock stops capture and resuming does not silently restart it.                                                  | Pending               |
| [8 · Recording](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_8_REPORT.md)           | Deny recording, then grant video and audio separately. Record, close the viewer, reopen and stop.                                                   | Denied recording cannot start. Status is visible on both PCs. The authorized recording continues across viewer closure.                  | Pending               |
| 8 · Library                                                                                                                               | Play the new MP4 externally, check sync, export it, restart, then delete only the disposable library item.                                          | Playback advances with only approved tracks. Metadata survives restart. The exported copy remains.                                       | Pending               |
| [9 · Monitoring](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_9_REPORT.md)          | Open Performance. Request metrics, approve, then revoke. Leave the page and return.                                                                 | Local samples work independently. Remote values require consent and clear on revocation. No detailed polling outside Performance.        | Pending               |
| 9 · Configuration                                                                                                                         | Request configuration access separately. Reject 5 seconds, then approve it. Reconnect and request access again.                                     | Rejection preserves the prior interval. Approval persists 5 seconds. Grants reset. Restore 3 seconds after testing.                      | Pending               |
| 9 · Logs                                                                                                                                  | Authorize diagnostic sync, generate an event and wait for the 30-second cycle. Disconnect, reconnect, reauthorize and export filtered JSON and CSV. | Acknowledged IDs appear once. Pending events recover. Exports contain no codes used for pairing, raw errors or private paths.            | Pending               |
| 9 · Combined session                                                                                                                      | Run both video directions, approved audio, recording and monitoring together. Stop each independently.                                              | Other authorized streams continue. Playback remains synchronized. Disconnect clears all grants and closing both apps releases resources. | Pending               |

## Measurements and decision

Record startup time, six seconds of idle CPU, native working set and full process-tree memory for each PC. Repeat while streaming and record FPS, latency, dropped frames, audio drift and whether hardware acceleration is active.

| Target                                     | COM 1 | COM 2 |
| ------------------------------------------ | ----- | ----- |
| Startup ≤2 s and idle CPU ≤1%              |       |       |
| Native idle ≤50 MB and full tree ≤150 MB   |       |       |
| 1080p at 30 FPS, LAN latency ≤150 ms       |       |       |
| Active CPU ≤20% with hardware acceleration |       |       |

The [debug measurements](https://github.com/theja-valmiki/connecto/blob/8ce7ee9190872e27a42d1403936409508ea68b9c/docs/PHASE_9_PERFORMANCE_REPORT.md) exceeded the 150 MB tree target on both profiles. GPU counters, complete device network throughput, signed updates and two RustSec findings remain open. Both installers met the size target. Eight-hour endurance testing remains pending. See [readiness](RELEASE_READINESS.md).

**Decision** · Pending tester review. Stop testing and record a blocker for unintended sharing, capture after revocation, unauthorized recording, sensitive exports or data loss. Record the phase, steps, expected and actual behavior, severity and retest result for each issue.

## Phase 10 installation and release checks

| Test                                                       | Pass condition                                                                     | Actual result                                           |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Verify both hashes and inspect signatures                  | Manifest matches expected reviewed files. Record publisher or unsigned status.     | Hashes verified. Both unsigned. Recheck after transfer. |
| Install EXE and MSI separately on clean Windows 11 VMs     | Launch, WebView2 availability and first-run roles work in each VM                  | Pending                                                 |
| Try existing and missing WebView2, including offline setup | Installed runtime works offline. Missing runtime has an actionable recovery path.  | Pending                                                 |
| Upgrade a backed-up 0.8.0 profile                          | Preferences, identity, grants policy, MP4s and SQLite metadata survive as intended | Pending                                                 |
| Exit, uninstall and reinstall                              | No orphan process. Backups and retained media remain accessible.                   | Pending                                                 |
| Compare both PCs on Ethernet and Wi-Fi                     | Log outage and recovery timing. A dropped peer never silently restores grants.     | Pending                                                 |
| Security and release gate                                  | Resolve advisories. Verify signatures, update trust and approval before release.   | Blocked                                                 |
| Endurance                                                  | Run only with separate approval and record eight-hour stability                    | Pending                                                 |

## Phase 12 network matrix

Record each test from the [Phase 12 acceptance matrix](PHASE_13_READINESS.md) separately, including build hash, endpoint type, selected ICE route, permissions, outcomes and failure codes. Use the [connection guide](CONNECTION_GUIDE.md) for the current host direction. Do not include codes or credentials.
