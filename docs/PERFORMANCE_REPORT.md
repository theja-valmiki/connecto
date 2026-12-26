# Performance review

The engineering targets remain startup within 2 seconds, idle CPU at or below 1%, native idle working set at or below 50 MB, full tree at or below 150 MB, hardware-accelerated active CPU within 20%, 1080p30 and LAN latency within 150 ms. Record installer size against 15 MB and validate eight-hour operation separately.

Phase 9 measured disconnected debug profiles on one Windows 11 computer. COM 1 measured 43.16 MB native, 469.28 MB tree and 0.643% CPU. COM 2 measured 43.16 MB native, 483.20 MB tree and 0.573% CPU. Both exceeded the tree target. Summed working sets can double-count shared pages.

Do not extrapolate these values to an installed RC. Release-mode two-PC CPU, GPU, streaming latency, frame quality, sync drift, startup and long-session stability require measurement. See the phase-wise checklist and Phase 10 report. No endurance run was authorized.

## Candidate debug observations

After loopback and playback tests, two disconnected 1.0.0-rc.1 debug profiles remained open with developer inspection on one Windows 11 x64 host. CPU is the six-second process-time delta normalized by logical processors. Memory is decimal MB. Tree working set includes WebView2 and can double-count shared pages.

| Profile | Native working set | Tree working set | Private commit |    CPU |
| ------- | -----------------: | ---------------: | -------------: | -----: |
| COM 1   |           64.66 MB |        503.07 MB |      219.64 MB | 0.000% |
| COM 2   |           62.98 MB |        549.42 MB |      244.59 MB | 0.636% |

Both native and tree working sets exceeded the 50 MB and 150 MB targets in this post-session sample. Both CPU samples were within 1%. Zero indicates no measurable CPU delta in this interval. These readings are not release-build measurements or a matched comparison with the earlier idle baseline.

## Production executable smoke test

The executable extracted from the verified MSI ran on one Windows 11 x64 host with a fresh WebView folder. Polling every 100 ms detected its main window after 1,121 ms. This measures window creation, not readiness for input. After eight seconds of settling, a six-second idle sample measured 0.192% normalized CPU, 46.75 MB native working set, 392.28 MB tree working set and 151.58 MB tree private bytes. The tree exceeded 150 MB. Neither streaming nor recording was active. Both installer sizes were below 15 MB.
