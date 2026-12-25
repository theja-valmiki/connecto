# Phase 2.3 Windows release performance

25 December 2026 · Windows 11 x64 · Four logical processors · 125% display scaling

## Results

| Metric                      | [Phase 2.2](PHASE_2_2_PERFORMANCE_REPORT.md) | COM 1         | COM 2         |
| --------------------------- | -------------------------------------------- | ------------- | ------------- |
| IPC confirmation, ms        | 1230–2583                                    | 1007–1235     | 1295–1812     |
| Median IPC confirmation, ms | 1717                                         | 1231          | 1440          |
| Idle CPU                    | 0–0.228%                                     | 0–0.528%      | 0–0.152%      |
| Native working set, MiB     | 23.74–26.46                                  | 23.80–26.32   | 23.80–26.39   |
| Summed working set, MiB     | 208.06–416.01                                | 295.18–414.12 | 294.74–377.32 |
| Private bytes, MiB          | 141.55–164                                   | 133.08–172.35 | 138.69–150.88 |

The six saved-role launches met the two-second startup, 1% idle CPU and 50 MB native targets. The original 150 MB total target failed in all 24 samples. The first separate onboarding launch took 2003 ms to render and 2014 ms to confirm IPC. Its preference load was 35.9 ms and subsequent observed rendering took 52.5 ms. A second fresh profile with a legacy theme took 1040 ms and 1052 ms respectively. No startup or memory exception has been assumed.

## Method

The validation executable used the same optimized build and assets with only the Tauri identifier overridden to isolate data. Both saved-role profiles used Dark and the same test name. The console sidebar started expanded. The observer measured elapsed time from Windows process launch to the visible route heading and expected disconnected text, then called get_app_info, get_backend_status and ping_backend in parallel and checked the ping and inactive media flag. Phase 2.2 observed the dashboard IPC label instead. Different routes, readiness markers, scheduler activity and cache state limit cross-phase comparisons.

Preference time uses WebView performance marks. Role time measures from validated preferences to observation of the expected UI, including lazy imports, navigation and observation delay. It is not a pure React render duration. Native IPC also occurs before this final probe. The inspection connection closed before resource sampling.

| Role / run | Preference ms | Role ms | Usable ms | IPC ms | Shutdown observation |
| ---------- | ------------: | ------: | --------: | -----: | -------------------: |
| COM 1 / 1  |          94.9 |    62.8 |       996 |   1007 |                377ms |
| COM 1 / 2  |          82.6 |    69.3 |      1222 |   1235 |                373ms |
| COM 1 / 3  |         156.7 |    65.3 |      1222 |   1231 |                649ms |
| COM 2 / 1  |          43.6 |   309.3 |      1803 |   1812 |                658ms |
| COM 2 / 2  |          45.4 |   147.8 |      1431 |   1440 |                392ms |
| COM 2 / 3  |          74.9 |   111.8 |      1283 |   1295 |                343ms |

All six exits returned 0. The probe checked the tracked process IDs at 250 ms intervals until none remained. The previous three-second shutdown delay did not recur in these runs. No working-set trimming or forced process termination was used.

## Samples

Each run sampled 30, 60, 300 and 900 seconds from launch. CPU is the process-tree CPU time delta over approximately five seconds normalized across four processors. Memory uses binary MiB. Summed working set may double-count shared pages. Private bytes represent committed allocations. There was one app window with six WebView2 descendants.

| Role / run | Actual s | CPU % | Native |   Tree | Private | WebView2 |
| ---------- | -------: | ----: | -----: | -----: | ------: | -------: |
| COM 1 / 1  |    30.59 | 0.303 |   26.3 | 367.39 |  141.51 |        6 |
| COM 1 / 1  |   60.343 |     0 |  26.32 | 376.49 |  143.23 |        6 |
| COM 1 / 1  |  300.426 |     0 |  25.29 | 359.05 |  148.32 |        6 |
| COM 1 / 1  |  900.391 | 0.075 |  23.91 | 295.18 |  146.94 |        6 |
| COM 1 / 2  |   30.608 | 0.528 |  26.32 | 405.16 |  172.35 |        6 |
| COM 1 / 2  |   60.323 |     0 |  26.29 | 414.12 |  171.87 |        6 |
| COM 1 / 2  |  300.305 | 0.076 |  24.57 | 321.37 |   166.5 |        6 |
| COM 1 / 2  |  900.368 |     0 |   23.8 | 308.16 |   153.3 |        6 |
| COM 1 / 3  |   30.327 |     0 |  26.28 | 362.74 |  141.11 |        6 |
| COM 1 / 3  |   60.298 |     0 |  26.25 | 369.79 |   137.5 |        6 |
| COM 1 / 3  |  300.697 |     0 |  24.38 | 307.34 |  134.55 |        6 |
| COM 1 / 3  |  900.375 |     0 |  23.92 | 296.77 |  133.08 |        6 |
| COM 2 / 1  |   30.405 | 0.152 |  26.39 |  369.9 |  147.68 |        6 |
| COM 2 / 1  |   60.332 |     0 |  26.36 | 375.91 |  144.03 |        6 |
| COM 2 / 1  |  300.402 |     0 |  24.09 |  295.3 |  139.33 |        6 |
| COM 2 / 1  |  900.499 |     0 |  23.81 | 296.37 |  139.12 |        6 |
| COM 2 / 2  |   30.635 | 0.151 |  26.39 | 377.32 |  148.22 |        6 |
| COM 2 / 2  |   60.328 |     0 |  26.36 | 374.34 |  143.45 |        6 |
| COM 2 / 2  |  300.444 |     0 |   24.3 |  299.9 |  138.69 |        6 |
| COM 2 / 2  |  900.398 |     0 |  23.83 | 294.74 |  138.73 |        6 |
| COM 2 / 3  |   30.354 | 0.075 |  26.38 | 370.77 |  150.88 |        6 |
| COM 2 / 3  |   60.385 |     0 |  26.35 | 375.56 |  145.74 |        6 |
| COM 2 / 3  |  300.463 | 0.075 |   24.4 | 306.37 |  140.68 |        6 |
| COM 2 / 3  |  900.471 |     0 |   23.8 | 295.95 |  140.59 |        6 |

## Exclusions and investigation

The comparable records used client logs 1, 4 and 5 and console logs 1, 6 and 7. A separate client run changed to COM 2 about 25 seconds after launch. CPU reached 4.519% at 30 seconds. The next probe detected the saved console role and aborted before idle sampling. One console run had a host clock discontinuity after the five-minute sample. Its overdue window was closed normally. Another changed from Dark to System during the last interval. These interrupted or interactive trials are excluded from the idle ranges.

At the client peak of 414.12 MiB, browser, GPU and renderer working sets were 124.97, 95.57 and 91.00 MiB. Native memory was 26.29 MiB. The private peak of 172.35 MiB was 8.35 MiB above the previous phase. Variability across runs is larger than the role difference at 15 minutes. More samples and a longer soak are needed to attribute changes.

In a separate session, ten alternating switches preserved one header, the expected presence or absence of navigation and seven total processes. Working set / private MiB started at 353.50 / 150.84, reached 411.99 / 187.28 after one switch, 424.01 / 197.54 after four, and 438.12 / 201.27 after ten. After another 30 seconds these fell to 426.26 / 184.33. Both entry bundles and settings had been visited. Caching and rendering allocations may contribute. Partial recovery does not exclude longer-term retention. Profile renderer allocations and native listeners under a longer workload before declaring this resolved.

## JavaScript and artifacts

Vite emitted 609558 JS bytes, up 110635 bytes (22.2%) from 498923. The MUI vendor chunk grew from about 215 kB to 309435 bytes. The build groups MUI into one shared chunk, including controls used in settings and onboarding. Evaluate splitting shared controls based on traces. The observed startup resources included index (32693), runtime (590), React vendor (243771), MUI vendor and StatusBadge (173). Additional chunks observed on each path were as follows.

- Onboarding loaded onboarding (4539 bytes) and package (29).
- COM 1 loaded ClientEntry (2174) and ChangeRole (1077). No ConsoleEntry, management feature or diagnostics chunk appeared.
- COM 2 loaded ConsoleEntry (5762). No ClientEntry, settings, diagnostics or inactive management feature chunk appeared.

The production executable was 4675584 bytes. NSIS grew from 1.50 to 1.55 MiB and MSI from 2.15 to 2.22 MiB. Both meet the 15 MB limit excluding WebView2.
