# Phase 2 test record

Windows 11 x64 · 25 December 2026

| Command                                               | Exit | Evidence                                                  |
| ----------------------------------------------------- | ---: | --------------------------------------------------------- |
| npm.cmd run typecheck                                 |    0 | TypeScript                                                |
| npm.cmd run lint                                      |    0 | ESLint                                                    |
| npm.cmd run format:check                              |    0 | Prettier after formatting progress and viewer permissions |
| npm.cmd run test:run                                  |    0 | 44 tests in 12 files                                      |
| npm.cmd run build                                     |    0 | Production frontend                                       |
| cargo fmt --all -- --check                            |    0 | Workspace                                                 |
| cargo check --workspace                               |    0 | Workspace                                                 |
| cargo clippy --workspace --all-targets -- -D warnings |    0 | Workspace                                                 |
| cargo test --workspace                                |    0 | 25 passed including Windows path validation               |

The Phase 2.11 frontend suite passed 40 tests. The 0.2.0 run added four cases for revocation during a pending disk query, failed finalization, reconnect and manual recording. Rust tests ran before version stamping.

Initial UI runs during release compilation timed out on diagnostics and lazy route rendering. A nested Suspense boundary lets essential settings render independently. Two workers, a five-second async query wait and a 15-second test limit allowed the suite to finish. No assertions were removed.

## Desktop checks

Isolated development WebView checks covered dashboard, simulated discovery, media, storage capacity, native folder picker cancellation, performance samples, sync failure and retry. A simulated store fixture supplied a connected session and screen consent. Fullscreen entry and exit, detach and return, pause and close, active session close cancellation and disconnect were exercised. The recording indicator survived closing the viewer and the entry was completed on disconnect. The release probe verified both roles, native preference load, ping, route changes and process shutdown. See [measurements](PHASE_2_PERFORMANCE_REPORT.md).

Screenshots from the isolated Phase 2.11 release run show [COM 1](phase-2-client.png), [COM 2](phase-2-console.png) and [media](phase-2-media.png) with a demo name. They precede final version stamping.

## Coverage limits

No Windows 10 host or additional DPI environments were available. Windows Snap, all keyboard paths, desktop notification delivery, external MP4 launch, successful custom folder selection, fresh installation and uninstall remain unverified in this pass. The picker was cancelled without accessing user media. The release benchmark preceded the final role and path guards. The earlier window and preference results are recorded in [Phase 2.3](PHASE_2_3_REPORT.md). Simulated events cannot establish real transport security, hardware support or media reliability.
