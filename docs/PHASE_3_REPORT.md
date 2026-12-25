# DualConnect 0.3.0 · Phase 3

**PARTIALLY READY — ACTION REQUIRED**

## Delivery

The feature/phase-3-lan-connection branch starts at the verified Phase 2 tip c2dc725. The existing Tauri application now runs a native Windows control connection. COM 1 creates a listener, displays a temporary code and approves the authenticated peer locally. COM 2 browses or enters a private numeric endpoint. Both devices can grant or revoke their own permissions, remember a peer, forget it and disconnect.

| Step | Commit      | Main changes                                                    |
| ---- | ----------- | --------------------------------------------------------------- |
| 3.1  | 122769a     | Tokio transport foundation and bounded framing                  |
| 3.2  | eb5fbd4     | Windows identity and DPAPI persistence                          |
| 3.3  | 943ecc0     | mDNS service registration and browsing                          |
| 3.4  | c4e7e6e     | Manual addresses and dual family listening                      |
| 3.5  | 707ec84     | TLS 1.3 and certificate verification                            |
| 3.6  | b8a3642     | OPAQUE login and expiring challenge                             |
| 3.7  | c61c725     | Trust and pin changes                                           |
| 3.8  | b500fd8     | Session control, approval and permission checks                 |
| 3.9  | 7373009     | Bounded trusted recovery and address refresh                    |
| 3.10 | f5b6434     | Native IPC, role UI and version                                 |
| 3.11 | e5b84d8     | Error handling, transport and reconnect safeguards              |
| 3.12 | This commit | Integration tests, metadata consistency, validation and handoff |

Key changes are in crates/connection/src, crates/security/src/identity.rs, src-tauri/src/commands/lan.rs, src/services/lan.ts, the connection and client views, session controls and Settings. The workspace uses Tokio, tokio-rustls with ring, opaque-ke 4.0.1, mdns-sd, if-addrs, rcgen, dpapi-store, rand, sha2, hex and zeroize. The identity is the SHA-256 certificate fingerprint. No separate identity service or cloud component is required.

The main window calls lan_command and listens to lan-state and lan-devices. See [connection architecture](CONNECTION_ARCHITECTURE.md), [control protocol](CONTROL_PROTOCOL.md) and [security decisions](SECURITY_DESIGN.md). Approval grants no media access. Real media, recording, remote configuration, remote telemetry and remote input are outside this implementation. The connection path has no simulated success fallback.

## Validation

| Command                                               | Exit | Result                        |
| ----------------------------------------------------- | ---: | ----------------------------- |
| npm.cmd run typecheck                                 |    0 | Passed                        |
| npm.cmd run lint                                      |    0 | Passed                        |
| npm.cmd run test:run                                  |    0 | 47 tests across 13 files      |
| npm.cmd run build                                     |    0 | Production frontend           |
| cargo fmt --all -- --check                            |    0 | Passed                        |
| cargo check --workspace                               |    0 | Passed                        |
| cargo clippy --workspace --all-targets -- -D warnings |    0 | Passed                        |
| cargo test --workspace                                |    0 | 34 tests across the workspace |

A stale test expected the original 0.0.1 version. It now checks application metadata against the actual Tauri configuration. The isolated Windows Tauri app displayed its identity, started a primary waiting session with five attempts and returned to disconnected on cancellation.

Windows loopback tests used two isolated credentials, TCP sockets, TLS and OPAQUE. They verified valid and wrong codes, local approval, permission request, grant and revocation, deliberate disconnect, remembered login, abrupt peer termination, return of a pinned peer to the primary listener, and local trust removal. Other tests exercised code deadlines and attempt budgets, unsupported versions, malformed and oversized frames, wrong session, duplicate sequence, role violations, changed identity and denial of fake frontend success. The tests use dedicated Windows DPAPI test profiles. No production trust was changed.

## Remaining validation

No second authorized Windows computer was available. Physical LAN discovery, two simultaneous desktop interfaces, client-side address rediscovery, sleep and wake, the complete reconnect deadline and actual firewall behavior remain unverified. See [Phase 4 prerequisites](PHASE_4_READINESS.md). Security-sensitive integration requires review before distribution. No firewall changes, installation, release publication, performance benchmark or Phase 4 implementation took place.
