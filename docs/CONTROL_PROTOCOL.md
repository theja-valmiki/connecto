# DualConnect control protocol · Phase 12

Pre-upgrade frames consist of a four-byte unsigned big-endian byte count followed by 1–16384 bytes of JSON. Protocol version and public DER certificate are exchanged before TLS solely to bootstrap mutual certificate verification. The actual leaf must match. No application commands are accepted at this stage.

Inside TLS both endpoints exchange Hello with protocol version 2, application version, a placeholder name, role, certificate-derived identifier and whether they have a local pin. Peers must use matching builds and opposite roles. Stored pins are verified before login can proceed. First-use login exchanges OPAQUE CredentialRequest, CredentialResponse and CredentialFinalization. Neither the code nor registration data goes on the wire. After proof or mutual pin verification, exchange the actual validated names. COM 2 sends Rejected or Accepted with a fresh random session ID after local approval or mutual pin verification.

COM 1 requests a WebSocket upgrade inside this approved TLS connection. Text messages are bounded at 16 KiB. DataSdp carries one application-only offer and answer per session. Incoming candidates are filtered by peer and configured relay IP. The data channel accepts only a fixed readiness marker.

Control frames include version, session, seq and body. Each direction starts at one. Reject mismatched session IDs, duplicates, gaps, bad version, malformed payloads and unauthorized roles. Ping is answered by Pong with its sequence. Request names an authorization owned by the other side. Grant conveys the owner's decision, including revocation and an optional request sequence. Only COM 1 controls screen, audio and screen recording. Only COM 2 controls its application window and window recording. The local queue holds 16 actions. Outgoing writes have a five-second deadline.

Disconnect ends the session intentionally. Error signals an unsupported operation. The control channel carries signaling and bounded management packets. Media uses separate transports.

## Phase 4 screen sharing

The main window sends lan_command control actions of type video with a session ID and pick, start, stop or viewer command. The lan-state events picked, captureError and video carry session-scoped updates. TLS video signals are ready, offer, answer, live, quality, suspend and stopped. Source generations scope authorization and offer tickets correlate answers. SDP is limited to 12,000 bytes. Frame data never travels through these events.

## Phase 5 application windows

WindowVideo adds the COM 2 sender direction alongside Video. Frame validation checks roles before dispatch. The video event carries outgoing, session and the source generation within signal. The main window uses lan_command video actions pick, select, start, configure, change, stop and viewer. Choices and picked are local events. The separate window_preview binary command requires a matching session, an authorized outgoing window and a viewer ticket.

## Phase 6 audio

The main window sends session-bound audio actions list, start, stop and viewer through lan_command. The local audioSources event contains build and source labels. Peer Audio messages carry only source generation, scope category, offer ticket, SDP, profile and lifecycle as appropriate. The lan-state audio and audioError events update the UI. No endpoint identifier or application name travels to the companion.

## Phase 8 recording

The authenticated session carries record and recordAudio grants from COM 1 and a windowRecord grant from COM 2. The COM 2 Recording status reports screen, included audio and window activity to COM 1. Status conveys no rights. Local tap requests never deserialize from the network. Both endpoints must use the same app version.

## Phase 9 management frames

Metrics, Logs and Configuration are separate permissions owned by COM 1. Management packets travel inside the existing sequence-checked session envelope. Poll, Ack and Propose originate on COM 2. Sample, Batch, Current and Decision originate on COM 1. The local Cadence action restores the saved limit and has no wire representation. Only one proposal or poll per link is outstanding. Packet schemas reject unknown fields. Invalid scope, stale ID or wrong direction drops a management operation. Malformed outer frames still follow the transport's protocol failure policy.

## Discovery, IPC and reconnection

Rust owns the session task. No server starts on application launch. COM 1 selects Create Session, opens TCP on the chosen unprivileged port (default 47921) and advertises _dualconnect._tcp.local. COM 2 browses on demand and can enter a numeric IP and port manually. Stop, role change and shutdown cancel the relevant tasks.

The service instance is derived from a certificate fingerprint prefix. TXT properties contain the display name, COM1 role and protocol version. They are untrusted hints and contain no code. Endpoints are filtered to loopback, directly attached private IPv4 or IPv4 link-local networks, and IPv6 unique local addresses on a matching interface. Scoped IPv6 link-local addresses and public addresses are unsupported. Browsing replaces updated records, removes withdrawn records and bounds the list to 64 instances and eight addresses each.

The main window invokes lan_command with a tagged request. Supported operations are devices, forget, browse, stopBrowse, host, join, control and cancel. Control includes pairing decisions, permissions, media signaling, management and disconnect. Rust emits lan-devices and lan-state only to the main window. React subscribes in src/services/lan.ts. A connection never activates media. A native failure does not fall back to a mock peer.

### Connection and recovery

The connector has six seconds for TCP. The handshake has twelve seconds. Fresh approval has the remaining lifetime of the code. The listener handles one negotiation at a time. A successful new connection needs the primary's approval. Each computer must opt into remembering the other for automatic mutual trust. There is one local pin. Use Device identity and trust in Settings to compare fingerprints or remove the existing pin before changing partners.

Established links exchange five-second heartbeats. A missing response for 15 seconds causes link loss. Intentional protocol disconnect terminates both ends. If enabled, a trusted link can reconnect within the configured deadline of up to 60 seconds. COM 1 waits for a verified peer. COM 2 retries immediately and after delays of 1, 3, 7, 15 and 30 seconds, accepting fresh discovery hints for the pinned instance. Successful recovery creates a new session and clears old grants.

### Windows verification

Use two authorized Windows computers on the same trusted private LAN. Launch the same build manually on both. Choose opposing roles. Confirm device names before sharing the six digits locally. On COM 2 select the advertised endpoint or enter COM 1's local IP and port. Enter the code, then review the request on COM 1. Compare device fingerprints before remembering each peer.

If discovery fails, check adapter selection, client isolation and multicast UDP 5353. Try manual entry. If TCP fails, confirm the chosen listening port and inspect Windows Security → Firewall & network protection → Allow an app through firewall. Obtain approval before allowing the specific executable on Private networks. Keep public access disabled. Do not disable the firewall or forward router ports.
