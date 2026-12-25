# Phase 2.1 release measurements

25 December 2026 • [Windows environment and artifact hashes](PHASE_2_1_REPORT.md) • [Historical data](PHASE_1_REPORT.md)

## Comparison

| Metric             | Historical cold / warm | New release            | Target                     | Assessment         |
| ------------------ | ---------------------- | ---------------------- | -------------------------- | ------------------ |
| IPC ready          | 1666 / 1288 ms         | 1380, 1469, 2193 ms    | ≤2000 ms                   | 2 of 3 met target  |
| Idle CPU           | 0 / 0%                 | 0–0.226%               | ≤1%                        | Pass               |
| Native working set | 28.92 / 26.07 MB       | 23.59–28.36 MiB        | ≤50 MB                     | Pass               |
| Tree working set   | 399.32 / 402.49 MB     | 298.67–395.82 MiB      | ≤150 MB                    | Exceeds throughout |
| Tree private bytes | 179.48 / 179.34 MB     | 141.52–160.00 MiB      | Original 150 MB RAM budget | Peak exceeds       |
| EXE / NSIS / MSI   | 4.33 / 1.48 / 2.14 MiB | 4.33 / 1.48 / 2.14 MiB | ≤15 MB per installer       | Pass               |

Historical units follow the original report. Current memory uses 1 MiB = 1,048,576 bytes. Vite emitted 454,688 bytes of JavaScript across all chunks, including 246.88 kB React and 188.70 kB MUI chunks. The historical single JS file was 450.95 kB. Splitting defers route loading but has not demonstrated a reduction in total emitted JS.

## Startup and shutdown

PowerShell launched the release executable sequentially. WebView2 loopback inspection sampled DOM state approximately every 20 ms after attachment. First rendered button is a proxy for UI availability. The dashboard's IPC Ready label follows successful diagnostic requests. These observations include probe overhead and bound the response time from above. The probe disconnected before idle sampling.

| Launch         | Button visible in DOM (ms) | IPC ready (ms) | Exit code | Remaining tracked processes after 3 s |
| -------------- | -------------------------: | -------------: | --------: | ------------------------------------: |
| First full run |                       1348 |           1380 |         0 |                                     0 |
| Warm restart   |                       1412 |           1469 |         0 |                                     0 |
| Warm restart   |                       2164 |           2193 |         0 |                                     0 |

The first launch after building observed a button at 2161 ms and IPC at 2214 ms. This is a process-cold observation only. Its launcher exited before idle collection, so it was excluded from the three complete runs. A TCP TIME_WAIT entry briefly blocked a retry. No host reboot or cache purge was performed. The third full run took 2164 ms before the button was observed and only 29 ms more to observe IPC readiness. Profile window and WebView startup before attributing the delay to Rust commands.

## Idle samples

Each sample includes the app PID and descendant WebView2 processes identified by parent PID. CPU uses cumulative process CPU differences across roughly five seconds divided by elapsed time and four logical processors. Zero denotes no observed increment. Measurements include enumeration delay. Each run ended with a normal close request.

| Run | Nominal s | Actual s | CPU % | Native MiB | Tree MiB | Private MiB | WebView2 count |
| --- | --------: | -------: | ----: | ---------: | -------: | ----------: | -------------: |
| 1   |        30 |   31.003 | 0.150 |      26.09 |   393.80 |      160.00 |              6 |
| 1   |        60 |   60.306 |     0 |      26.05 |   391.11 |      155.86 |              6 |
| 1   |       300 |  300.534 |     0 |      24.63 |   303.68 |      150.68 |              6 |
| 1   |       900 |  900.476 |     0 |      23.59 |   298.67 |      150.84 |              6 |
| 2   |        30 |   30.361 |     0 |      25.91 |   384.32 |      157.67 |              6 |
| 2   |        60 |   60.421 |     0 |      25.87 |   395.82 |      156.39 |              6 |
| 2   |       300 |  300.487 |     0 |      26.86 |   317.69 |      150.25 |              6 |
| 2   |       900 |  900.645 |     0 |      25.94 |   300.54 |      141.52 |              6 |
| 3   |        30 |   30.372 | 0.076 |      28.36 |   386.34 |      156.82 |              6 |
| 3   |        60 |   60.366 | 0.226 |      28.34 |   394.45 |      154.81 |              6 |
| 3   |       300 |  300.473 |     0 |      26.24 |   313.69 |      151.58 |              6 |
| 3   |       900 |  900.391 |     0 |      25.93 |   300.12 |      149.68 |              6 |

## Memory attribution

| Process group         | Run 1 at 30 s, working / private MiB | Run 1 at 900 s, working / private MiB |
| --------------------- | ------------------------------------ | ------------------------------------- |
| Rust                  | 26.09 / 4.61                         | 23.59 / 4.45                          |
| Browser               | 123.74 / 37.04                       | 109.45 / 35.06                        |
| Renderer              | 77.19 / 33.87                        | 55.04 / 28.43                         |
| GPU                   | 87.82 / 62.18                        | 44.54 / 61.80                         |
| Two utility processes | 60.03 / 18.83                        | 53.98 / 18.17                         |
| Crash handler         | 18.93 / 3.47                         | 12.07 / 2.93                          |

Working sets can count shared pages more than once. Private bytes measure private commitments and do not represent resident RAM. The browser dominated resident memory and GPU had the largest private allocation in this sample. WebView2 accounted for 275.08 MiB of the first run's 298.67 MiB final working set.

One configured window, one renderer, lazy feature routes, a memoized theme and a paired media-query listener were observed. The dashboard loads diagnostics on mount and refresh. Development StrictMode can repeat effects. No periodic polling, additional WebView creation, persistent native task or monotonic idle growth was evident. These observations do not exclude leaks during extended interaction.

No process trimming, security changes or speculative runtime changes were applied. Profile vendor parsing and dashboard rendering on slower starts. For review only, consider 180 MiB private and 440 MiB summed working set as separate alert thresholds, approximately 10–13% above the observed peaks. Validate on other hosts before adoption. The original 150 MB limit remains in force.

## Minimal comparison

A separate offline release project under the ignored target directory used the same Tauri lock versions, 1024 × 700 window, release profile and debugging flag, with only static HTML. One 30-second sample measured 335.46 MiB summed working set and 119.19 MiB private with six WebView2 processes. Native working set was 28.37 MiB. Browser, GPU and renderer contributed 106.76, 70.31 and 50.31 MiB respectively. The window closed with exit code 0.

At 30 seconds DualConnect used 48.86–58.34 MiB more summed working set and 37.63–40.81 MiB more private memory. Even the minimal window exceeded the working-set target. The single control run cannot isolate individual dependencies or establish a universal minimum.
