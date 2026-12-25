# DualConnect — Performance Targets & Phase 1 Measurements

## 1. Engineering Targets

| Metric                              | Target         | Phase 1 Status                                              |
| ----------------------------------- | -------------- | ----------------------------------------------------------- |
| Base installer size                 | 5–15 MB        | **PASSED** (`1.48 MiB` NSIS / `2.14 MiB` MSI)               |
| Idle RAM (incl. WebView2 processes) | <= 150 MB      | **EXCEEDS TARGET** (`399–402 MB` WS / `179 MB` private)     |
| Cold / warm startup time            | <= 2 seconds   | **PASSED** (`1.44 s`/`1.67 s` cold; `0.85 s`/`1.29 s` warm) |
| Idle CPU usage                      | <= 1%          | **PASSED** (`0.000%` over 5s idle sample, 4 logical CPUs)   |
| Future LAN streaming latency        | <= 150 ms      | Future Phase (not validated in Phase 1)                     |
| Future streaming quality            | 1080p @ 30 FPS | Future Phase (not validated in Phase 1)                     |
| Future continuous session stability | 8 hours        | Future Phase (not validated in Phase 1)                     |

## 2. Actual Phase 1 Measurements

### Observed Frontend Production Bundle (`npm run build`)

- `dist/index.html`: `0.40 kB` (`0.27 kB` gzip)
- `dist/assets/index-CAU1BuWE.js`: `450.95 kB` (`141.99 kB` gzip)
- Vite production build duration: `2.05 s` standalone (`809 ms` inside `tauri build`), `942` modules transformed

### Desktop Binary, Installer & Runtime Benchmarks (`target\release\dualconnect.exe`)

| Measurement                            | Actual Result                                                                    | Notes                                                                                                     |
| -------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Actual EXE size                        | `4,538,368` bytes (`4.33 MiB`)                                                   | `target\release\dualconnect.exe` (`lto = true`, `opt-level = 3`, `strip = true`)                          |
| Actual installer size (NSIS EXE / MSI) | `1,556,103` bytes (`1.48 MiB`) / `2,240,512` bytes (`2.14 MiB`)                  | Unsigned (`NotSigned`); WebView2 Evergreen Bootstrapper mode                                              |
| Installed application size             | `4.33 MiB` binary (per `main.wxs`; installer not executed)                       | Actual install/uninstall test awaits explicit user approval                                               |
| Cold startup time                      | `1,442 ms` (`1.44 s`) to window handle / `1,666 ms` (`1.67 s`) to `IPC Ready`    | WebView2 user-data cache cleared prior to launch                                                          |
| Warm startup time                      | `851 ms` (`0.85 s`) to window handle / `1,288 ms` (`1.29 s`) to `IPC Ready`      | Subsequent launch reusing OS and WebView2 caches                                                          |
| Idle CPU usage                         | `0.000%` (`0.0000 s` CPU delta over 5s across all 7 processes)                   | Measured across `dualconnect.exe` + 6 `msedgewebview2.exe` processes on 4 logical CPUs                    |
| Total idle RAM (incl. WebView2)        | Cold: `399.32 MB` WS (`179.48 MB` priv); Warm: `402.49 MB` WS (`179.34 MB` priv) | `dualconnect.exe` uses `26.07–28.92 MB` WS (`5.06–5.12 MB` priv); 6 WebView2 child processes use the rest |
| Clean shutdown behavior                | `ExitCode: 0` in `443 ms` (cold) / `163 ms` (warm)                               | `CloseMainWindow()` exited cleanly; zero lingering `dualconnect` or WebView2 processes                    |

> **Streaming Disclaimer:** LAN streaming latency, 1080p @ 30 FPS throughput, and 8-hour stability have **not** been validated in Phase 1 and remain future Phase 4–9 milestones.

## Phase 2 delivery · 0.2.0

Retain all original thresholds pending an explicit decision. See [Phase 2 measurements](PHASE_2_PERFORMANCE_REPORT.md) for process tree accounting and outstanding targets.
