# Application state

The existing Zustand store owns the current validated preferences and transient diagnostics. Flat fields project into the native schema at the persistence boundary. Components subscribe to individual fields. No second theme provider or persistent frontend database was added.

1. Initialization moves from idle to loading and ends in ready or error. Calls made while loading or ready do not issue another native read. React StrictMode remounts are covered by tests.
2. The role card choice and device name draft are component-local. Continue, Save and Confirm send a proposed snapshot together with the last saved snapshot. Cancel discards local edits.
3. The saving flag suppresses overlapping submissions. Identical changes are skipped. A failed write leaves the saved view intact and exposes a sanitized retryable notice. The native file is authoritative.
4. Role changes advance a generation counter. Slow diagnostic and ping responses from older generations are ignored. Existing messages, inventory snapshots and in-flight flags are cleared. Theme, device name and console rail preference remain available.
5. Error boundaries suppress exception details in production. A production view reload retries lazy imports. Storage errors never render arbitrary OS text.

Performance marks preferences-start and preferences-ready cover the initial IPC load, legacy lookup and validation. No diagnostic timer runs in the app.

## Phase 2 delivery · 0.2.0

The session store owns volatile grants, retry deadlines and sharing state. Media changes apply to the live view. Console defaults apply on a later connection. Recording observes grants independently from the viewer. Page effects dispose timers and listeners when leaving a route.
