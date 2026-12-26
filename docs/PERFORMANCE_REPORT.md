# Performance review

The engineering targets remain startup within 2 seconds, idle CPU at or below 1%, native idle working set at or below 50 MB, full tree at or below 150 MB, hardware-accelerated active CPU within 20%, 1080p30 and LAN latency within 150 ms. Record installer size against 15 MB and validate eight-hour operation separately.

Phase 9 measured disconnected debug profiles on one Windows 11 computer. COM 1 measured 43.16 MB native, 469.28 MB tree and 0.643% CPU. COM 2 measured 43.16 MB native, 483.20 MB tree and 0.573% CPU. Both exceeded the tree target. Summed working sets can double-count shared pages.

Do not extrapolate these values to an installed RC. Release-mode two-PC CPU, GPU, streaming latency, frame quality, sync drift, startup and long-session stability require measurement. See the phase-wise checklist and Phase 10 report. No endurance run was authorized.
