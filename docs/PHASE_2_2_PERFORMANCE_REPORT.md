# Phase 2.2 Windows release performance

25 December 2026 • Windows 11 x64, four logical processors, 125% scaling • [Phase 2.1 baseline](PHASE_2_BASELINE_REPORT.md)

## Comparison

| Metric                   | Phase 2.1     | Phase 2.2     | Assessment                |
| ------------------------ | ------------- | ------------- | ------------------------- |
| IPC-ready ms             | 1380–2193     | 1230–2583     | Two of three within 2 s   |
| Idle CPU                 | 0–0.226%      | 0–0.228%      | Within 1%                 |
| Native working set MiB   | 23.59–28.36   | 23.74–26.46   | Within 50 MB              |
| Summed working set MiB   | 298.67–395.82 | 208.06–416.01 | Exceeds 150 MB throughout |
| Total private MiB        | 141.52–160    | 141.55–164    | Peak increased 4 MiB      |
| All JS bytes             | 454688        | 498923        | +44235, or 9.7%           |
| Release executable bytes | 4536832       | 4554240       | +17408                    |
| NSIS bytes               | 1556225       | 1571692       | 1.50 MiB                  |
| MSI bytes                | 2240512       | 2256896       | 2.15 MiB                  |

Both installers are below 15 MB excluding WebView2. All three artifacts were unsigned. No installation or publication was attempted.

## Method and results

Three sequential launches of target/release/dualconnect.exe used the same local WebView2 inspection approach as Phase 2.1. Time from process launch to the first DOM button is a usability proxy. The IPC Ready label follows completed native diagnostics. Polling every approximately 20 ms until ready includes observer startup. Inspection disconnected before idle collection. The system was not rebooted between launches. An earlier interactive first launch took 3189 ms to IPC readiness and is separate from these three full runs.

| Run | First button ms | IPC ready ms | Exit code | Tracked PIDs remaining after 3 s |
| --- | --------------: | -----------: | --------: | -------------------------------: |
| 1   |            1185 |         1230 |         0 |                                3 |
| 2   |            2515 |         2583 |         0 |                                0 |
| 3   |            1671 |         1717 |         0 |                                0 |

All first-run PIDs were gone on a later check during run 2. Exact time to final child exit is unknown. No process was forcibly terminated. Each idle sample included the native PID and six descendant WebView2 processes. CPU is the cumulative CPU difference across approximately five seconds divided by elapsed time and processor count. Memory uses binary MiB. Times include enumeration overhead.

| Run | Elapsed s | CPU % | Native |   Tree | Private |
| --- | --------: | ----: | -----: | -----: | ------: |
| 1   |    30.535 | 0.076 |  26.21 | 397.85 |  160.83 |
| 1   |    60.302 | 0.228 |  26.18 | 387.70 |  147.97 |
| 1   |   300.358 |     0 |  26.09 | 356.85 |  142.74 |
| 1   |   900.300 |     0 |  26.46 | 208.06 |  141.72 |
| 2   |    30.311 |     0 |  26.23 | 416.01 |  164.00 |
| 2   |    60.332 |     0 |  26.23 | 408.65 |  147.62 |
| 2   |   300.305 |     0 |  26.40 | 406.05 |  142.19 |
| 2   |   900.453 |     0 |  24.11 | 331.95 |  141.55 |
| 3   |    30.329 | 0.076 |  26.33 | 391.19 |  161.27 |
| 3   |    60.307 |     0 |  26.30 | 388.03 |  148.27 |
| 3   |   300.415 |     0 |  24.34 | 308.63 |  141.87 |
| 3   |   900.401 |     0 |  23.74 | 298.54 |  141.87 |

## Interaction and regression analysis

A separate live session measured summed working set / private MiB after window maximize and restore, then six cycles per interaction with approximately two seconds to settle.

| Stage                              |   Tree | Private |
| ---------------------------------- | -----: | ------: |
| Before repeated theme changes      | 436.26 |  207.03 |
| Light and Dark cycles, then System | 478.68 |  246.57 |
| Collapse and expand cycles         | 472.08 |  239.55 |

An inspection timeout interrupted the first resize probe. A second session measured 475.21 / 244.04 after theme changes, 470.72 / 238.63 after sidebar changes, 449.72 / 209.02 after six forced resize and restore cycles, and 441.43 / 192.99 after another 30 seconds. Process count stayed at seven. These short samples show transient growth and partial recovery. They do not establish a leak or rule one out.

At peak idle the browser used 125.42 MiB, GPU 97.02, renderer 87.45, utilities 66.66, crash handler 13.23 and native 26.23. Summed working set can double count shared pages. Private commitments differ from resident RAM. The Phase 2.1 minimal window already measured 335.46 MiB summed at 30 seconds. No thresholds were revised.

Median IPC rose from 1469 to 1717 ms. In the slowest comparable run, 2515 of 2583 ms elapsed before the first button. The new shell increased main JS from 16.23 to 37.90 kB and the MUI chunk from 188.70 to 215.05 kB. Additional controls and layout code are candidates for profiling. The measurements cannot isolate script cost from WebView startup or scheduling. Retain lazy routes and measure a longer interaction soak and startup trace before making further optimizations.
