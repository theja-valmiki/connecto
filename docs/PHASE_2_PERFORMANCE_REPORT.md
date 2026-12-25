# Phase 2 performance findings

On 25 December 2026 the Phase 2.11 optimized Windows x64 executable ran once for each role in an isolated WebView2 profile. These short samples precede final access checks, deferred history loading and packaging as 0.2.0. They complement [the longer Phase 2.3 baseline](PHASE_2_3_PERFORMANCE_REPORT.md). They cannot establish sustained idle performance or a startup percentile.

| Metric                                                |      COM 1 |      COM 2 | Original goal          |
| ----------------------------------------------------- | ---------: | ---------: | ---------------------- |
| Launch to visible role heading and disconnected state |    2336 ms |    1209 ms | ≤2000 ms               |
| IPC ping completed after launch                       |    2348 ms |    1220 ms | —                      |
| CPU over the last 5 seconds                           |      0.00% |      0.00% | ≤1%                    |
| Native working set                                    |  26.92 MiB |  26.60 MiB | ≤50 MB                 |
| Process tree working set                              | 356.88 MiB | 379.83 MiB | ≤150 MB                |
| Process tree private bytes                            | 142.64 MiB | 151.47 MiB | Informational          |
| Shutdown through last observed process                |    1118 ms |     382 ms | No remaining processes |

The probe used a local debugging port and measured wall time from process launch. COM 1 ran first. The colder first launch may contribute to the difference. The samples cannot isolate that effect. Preferences took about 58 and 52 ms respectively. Both IPC probes reported heavy media disabled.

At 30.67 and 30.38 seconds the process tree included six WebView2 descendants each. CPU is the change in process CPU time divided by elapsed time and logical processor count. A reported zero means no measured increment in that interval. Working sets sum resident pages and may double-count shared pages. Private bytes measure a different quantity and do not replace the RAM goal.

The browser, GPU and renderer accounted for 105.36, 79.45 and 75.69 MiB on COM 1 and 119.04, 81.65 and 83.43 MiB on COM 2. After repeated navigation through Media, Logs, Settings, Connection and Dashboard the console tree reached 428.35 MiB after five seconds. Lazy route loading can add memory. One pass cannot rule out leaks.

The frontend splits entries by role (3.88 and 8.21 kB uncompressed). Advanced controls load separately. Recording history loads on console entry. Metrics are demand driven. No extra viewer opens at launch. The React and MUI shared chunks are 243.78 and 353.78 kB. Test future changes with repeated cold and warm launches, a clean non-debug WebView2 profile and a longer navigation soak. Monitor working set and private bytes separately. Keep the existing targets until explicitly revised.

Real LAN latency, encoding, 1080p throughput and eight-hour media operation are outside simulation coverage. See [delivery](PHASE_2_REPORT.md) for installer sizes.
