# Phase 12 readiness and migration plan

Planning only. [Existing components](PHASE_11_BASELINE_REPORT.md) and [development signing evidence](PHASE_11_SIGNING_REPORT.md) cover the RC. Keep using the same approved development key. No new network service or application behavior ships in Phase 11.

## Phase 12 decisions and sequence

1. Retain one installer and first-run role choice. Read existing preferences before prompting. Route COM 1 to username, waiting, status, settings and eventually read-only suggestions. Route COM 2 to home, device selection, chat, media, logs, settings and connection state. Keep viewer windows separate.
2. Introduce a versioned signaling interface in the connection crate. Keep the TCP transport during transition. Add an embedded authenticated WebSocket listener on COM 2 and an outbound COM 1 client. Define handshake, peer identity, session ID, version rejection, timeouts, retries and a single active session. Test old/new peers before retiring any LAN path. There is no Render dependency to remove.
3. Reuse security enrollment and DPAPI-protected credentials. Preserve existing peer pins. If multiple paired devices are supported, migrate the single pin into a versioned registry with backup and rollback. Test selected-peer authorization, reconnect, revocation and simultaneous attempts. A persistent pairing must preserve session consent.
4. Keep mDNS for LAN discovery. Decide how remote clients obtain a reachable authenticated WSS address, including DNS, TLS and firewall policy. Direct reachability may require a routable endpoint or an approved tunnel. A signaling tunnel alone does not relay media.
5. Pass SDP and trickled ICE candidates to the existing WebView2 and str0m peers. Test host candidates first, STUN for public mappings and TURN for restrictive NAT. Budget relay bandwidth, credentials and uptime before promising connectivity. Free infrastructure cannot guarantee relay availability or universal cross-network access.

Before starting, review the Phase 11 PR, confirm the authorized test machines and their trust policy, validate signed setup and persistence, and agree on peer migration and remote endpoint ownership. Hosted signing needs a separate approval. Production remains gated by the RC security and physical tests.

## Later phases

| Phase | Planned work and acceptance                                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 13    | Reuse screen, WASAPI and WebRTC. Verify two-way video, system audio and reconnect across physical networks.                                      |
| 14    | Add authenticated Chat & Suggestions with COM 2 authoring and COM 1 read-only access enforced by the receiving protocol.                         |
| 15    | Add explicitly granted mouse and keyboard control, visible status, immediate local revoke and disconnect cleanup.                                |
| 16    | Keep recording on COM 2. Confirm grants, sync, crash recovery and disk exhaustion handling.                                                      |
| 17    | Extend the local catalog with per-device management, playback, retention and deletion tests.                                                     |
| 18    | Plan independent Tauri updater signing, HTTPS metadata, version ordering, rollback and offline behavior before implementing the five-day policy. |
| 19    | Verify clean installation, upgrades, two-PC compatibility, security findings and production signing, then request release approval.              |
