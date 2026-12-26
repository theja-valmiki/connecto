# Phase 9 security review

## Scope and findings

The old diagnostic UI stored free-form messages in browser storage, simulated remote synchronization and approved simulated changes on the requester. Those paths were replaced. The new diagnostic database accepts only typed event codes, random event identifiers and timestamps. UI error text, device names, access codes, session IDs, source titles, media, filenames and keys are excluded from the wire log. The old demo browser key is ignored. Existing demo data is not migrated or erased.

The LAN command requires an assigned role and the main window. Local performance is console-only. The authenticated control loop verifies message sequence, session, role, grant and request ID. Each session creates a new gate. COM 1 handles explicit local decisions. Configuration cannot alter trust or sharing. Diagnostic writes use fixed per-role paths and parameterized SQLite statements. JSON and CSV exports require a user action.

## Evidence and limitations

Workspace tests covered real TLS and OPAQUE, wrong codes, pin reuse, reconnection and removal, grant direction, expiry and replay checks, typed input, batch limits, ACK matching and SQLite duplicate suppression. The frontend suite covers stale links, proposal expiration and exclusion of free-form error text. An isolated pair exercised grant, rejection, acceptance, synchronization and revocation. No independent penetration test was performed.

npm audit reported zero vulnerabilities. cargo-audit was unavailable. The workspace reuses sysinfo 0.37 and bundled rusqlite 0.37. Run a Rust advisory check before release. SQLite relies on profile ACLs. A compromised local main WebView is outside the peer authorization model. Device clocks must agree for retention. An invalid outer frame can terminate a link. Verify disk corruption, repeated network changes, hostile input isolation and real-device trust removal before release.
