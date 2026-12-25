# LAN connection architecture · 0.3.0

Rust owns the session task. No server starts on application launch. COM 1 selects Create Session, opens TCP on the chosen unprivileged port (default 47921) and advertises _dualconnect._tcp.local. COM 2 browses on demand and can enter a numeric IP and port manually. Stop, role change and shutdown cancel the relevant tasks.

The service instance is derived from a certificate fingerprint prefix. TXT properties contain the display name, COM1 role and protocol version. They are untrusted hints and contain no code. Endpoints are filtered to loopback, directly attached private IPv4 or IPv4 link-local networks, and IPv6 unique local addresses on a matching interface. Scoped IPv6 link-local addresses and public addresses are unsupported. Browsing replaces updated records, removes withdrawn records and bounds the list to 64 instances and eight addresses each.

The main window invokes lan_command with a tagged request. Supported operations are devices, forget, browse, stopBrowse, host, join, control and cancel. Control takes approve, reject, remember, grant, request or disconnect. Rust emits lan-devices and lan-state only to the main window. React subscribes in src/services/lan.ts. A connection never activates media. A native failure does not fall back to a mock peer.

## Connection and recovery

The connector has six seconds for TCP. The handshake has twelve seconds. Fresh approval has the remaining lifetime of the code. The listener handles one negotiation at a time. A successful new connection needs the primary's approval. Each computer must opt into remembering the other for automatic mutual trust. There is one local pin. Use Device identity and trust in Settings to compare fingerprints or remove the existing pin before changing partners.

Established links exchange five-second heartbeats. A missing response for 15 seconds causes link loss. Intentional protocol disconnect terminates both ends. If enabled, a trusted link can reconnect within the configured deadline of up to 60 seconds. COM 1 waits for a verified peer. COM 2 retries immediately and after delays of 1, 3, 7, 15 and 30 seconds, accepting fresh discovery hints for the pinned instance. Successful recovery creates a new session and clears old grants.

## Windows verification

Use two authorized Windows computers on the same trusted private LAN. Launch the same build manually on both. Choose opposing roles. Confirm device names before sharing the six digits locally. On COM 2 select the advertised endpoint or enter COM 1's local IP and port. Enter the code, then review the request on COM 1. Compare device fingerprints before remembering each peer.

If discovery fails, check adapter selection, client isolation and multicast UDP 5353. Try manual entry. If TCP fails, confirm the chosen listening port and inspect Windows Security → Firewall & network protection → Allow an app through firewall. Obtain approval before allowing the specific executable on Private networks. Keep public access disabled. Do not disable the firewall or forward router ports.
