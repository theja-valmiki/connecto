# Phase 9 performance measurements

## Method

One Windows 11 Home host, four logical processors, about 7.75 GiB RAM. Two isolated 0.8.0 debug profiles with WebView2 developer inspection, Vite and loopback. A six-second disconnected sample used Windows process CPU time deltas normalized by elapsed time and logical CPU count. The connected snapshot used the app sampler after pairing, approval and test playback. Values below are decimal MB. Shared pages can occur in multiple working sets.

| State           | Native working set | Tree working set | Tree private |    Tree CPU |
| --------------- | -----------------: | ---------------: | -----------: | ----------: |
| COM 1 idle      |              43.16 |           469.28 |       201.55 |      0.643% |
| COM 2 idle      |              43.16 |           483.20 |       211.62 |      0.573% |
| COM 1 connected |              54.46 |           531.02 |       253.43 | Unvalidated |
| COM 2 connected |              52.72 |           567.56 |       267.55 | Unvalidated |

COM 1 and COM 2 connected WebView2 working sets were 465.61 and 503.91 MB. Device CPU readings were 10.23% and 8.73% at different instants on the same machine. Short process CPU snapshots were very small and need comparison with longer Windows counters. They are excluded from compliance claims.

## Interpretation

Idle CPU below 1% and native idle working set below 50 MB were observed in this short sample. Both trees exceed 150 MB. The [Phase 1 baseline](PERFORMANCE_TARGETS.md) reported 399–402 MB total working set with a different build. There is no matched Phase 8 release baseline. The idle and connected readings compare workload states. They cannot establish an optimization gain.

The second process refresh now targets only descendants and the root. Detailed collection stops outside Performance. Only a bounded trend and one outstanding remote request are retained. Consecutive observed deliveries were 4.862 seconds with the 5-second setting and 2.989 seconds with the 3-second setting. The log timer was tested at the 30-second boundary. These measurements do not establish media latency.

Retest release builds on separate devices. Startup within 2 seconds, installer within 15 MB, active CPU within 20%, 1080p30, LAN latency within 150 ms and eight-hour stability are unverified here. Reconnection and the 2 GB recording reserve retain existing controls. No new timed 60-second outage or low-volume stress measurement was made. No changes to encoder quality or recording semantics were made to reduce memory.
