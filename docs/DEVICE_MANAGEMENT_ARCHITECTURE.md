# Device management in 0.8.0

COM 2 owns the dashboard, Performance, Logs and configuration requests. COM 1 shows the requesting peer, the scope of each grant and controls to decline or revoke in the session strip. Granting one scope leaves the others unchanged. Approval of a trusted peer still opens a new session with an empty management gate.

The native connection loop owns role checks, request correlation and timers for accepting responses. The existing authenticated stream carries management frames. Media stays on its existing paths. A heartbeat acknowledgment updates the local last-contact time. The dashboard also shows real media state and diagnostic access. No background device inventory is collected.

The main window manages storage and scheduling. The native sampler runs on a blocking worker. Closing the Performance route disposes its timers and discards late responses. On link loss both sides discard grants and pending management state. See [monitoring](PERFORMANCE_MONITORING.md), [log delivery](LOG_SYNCHRONIZATION.md) and [configuration](DEVICE_CONFIGURATION.md).
