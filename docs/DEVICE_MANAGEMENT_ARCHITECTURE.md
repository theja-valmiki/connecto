# Device management

COM 2 owns the dashboard, Performance, Logs and configuration requests. COM 1 shows the requesting peer, the scope of each grant and controls to decline or revoke in the session strip. Granting one scope leaves the others unchanged. Approval of a trusted peer still opens a new session with an empty management gate.

The native connection loop owns role checks, request correlation and timers for accepting responses. The existing authenticated stream carries management frames. Media stays on its existing paths. A heartbeat acknowledgment updates the local last-contact time. The dashboard also shows real media state and diagnostic access. No background device inventory is collected.

The main window manages storage and scheduling. The native sampler runs on a blocking worker. Closing the Performance route disposes its timers and discards late responses. On link loss both sides discard grants and pending management state. See [monitoring](#performance-monitoring), [log delivery](#log-synchronization) and [configuration](#device-configuration).

## Performance monitoring

Open Performance in COM 2. Local sampling runs every three seconds while visible. Request remote performance and approve on COM 1. A Poll asks for one sample. Native code limits cadence and accepts only a matching response within nine seconds. A hidden or minimized window skips new samples. A worker already executing may finish. Leaving the route clears the trend and drops late replies.

The sampler reads process relationships once, then refreshes the selected tree after the sysinfo CPU measurement interval. CPU is normalized to logical processors. The tree includes the native root and WebView2 descendants. Summed working sets can count shared pages more than once. Windows private commit uses sysinfo 0.37.2's Windows private usage field. Process I/O is cumulative for live tree members. The volume figure comes from the recording drive. No process list leaves the computer.

The graph keeps up to 100 application CPU readings for five minutes. The page flags device CPU or RAM above 90%. Video counters come from an existing incoming WebRTC receiver, including bytes per elapsed millisecond converted to kbps. Opening this page cannot start a receiver. Jitter is distinct from end-to-end latency. GPU utilization and system network throughput are unavailable.

## Log synchronization

COM 1 retains a bounded queue of unacknowledged events. The permission prompt explicitly includes unsent history. After approval, COM 1 checks for pending events immediately and every 30 seconds. Critical recording, storage and settings failures take priority. An urgent wakeup has a five-second cooldown. An outstanding batch can defer critical events to the next retry.

Each transmission contains up to 32 random event IDs, original UTC seconds and finite codes. COM 2 acknowledges the batch ID only after its SQLite transaction commits. COM 1 checkpoints these rows by ID. A missed ACK leaves rows pending. A later attempt can replace the batch after ten seconds. Duplicate IDs are ignored. Reconnection and restart require approval before delivery resumes.

The checkpoint belongs to the local profile. Switching peers does not backfill acknowledged events. Review unsent history before authorizing another console. The console displays the latest 500 events, with local filtering, search, CSV and JSON export. Clearing remote copies affects only this console. A delayed indication compares receive time and origin time with a 30-second threshold and depends on synchronized clocks.

## Device configuration

In COM 2 Settings, expand Device Configuration. Request access to the diagnostic interval. COM 1 may decline or approve retrieval and proposals. Choose 3, 5 or 10 seconds. COM 1 sees its current period and the proposed period alongside the requesting peer. A longer period reduces sample frequency.

Only COM 1 can approve and save the preference in its local WebView profile. A rejection preserves the previous value. A pending proposal expires after 60 seconds. Revocation removes proposal access and any pending decision. A saved period remains in effect for future sampling. New sessions require fresh monitoring consent.

No proposal can grant sharing, change trust, select a source, start a recording or edit operating system settings. Media defaults remain under their existing controls.
