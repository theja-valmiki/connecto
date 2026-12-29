# Connect two Phase 12 computers

Use the same Phase 12 build on both computers. The old RC uses the same application version but a different handshake and host role. Check the build commit and signed hashes. Complete [authorized trust verification](CERTIFICATE_TRUST_GUIDE.md) before installing. Never disable Windows protection to run a test.

## First pairing on a trusted LAN

1. Select COM 2 on the management computer. Open **Connection**. On a fresh profile the app attempts to listen on TCP 47921. If stopped, choose an available port and **Start signaling server**. The page shows local addresses, remaining attempts and expiry. A listening address alone does not prove Internet reachability.
2. Select COM 1 on the primary computer. Confirm or edit the username. Use **Discover COM 2 consoles** or enter the numeric address and the same port. Treat discovery names as unverified. Enter the six-digit code shared privately by the COM 2 operator.
3. On COM 2, verify the username and fingerprint independently with the COM 1 operator before approving. Reject unexpected requests. Codes expire after five minutes or five failed attempts. Generate a new code after expiry. Only one active session is supported.
4. Check both screens for Connected. Verify the peer identities on both computers before granting access. Choose **Remember this device locally** on both sides for future connections. A remembered device gets no automatic media or recording grant.
5. Use separate approvals for display, audio, recording, logs and other sensitive activities. The presence channel only sends a readiness message. Chat is reserved for a future phase.

## Reconnect, switch and revoke

- On launch the app can try the most recently remembered LAN peer when reconnection is enabled. Open COM 2 first. If the first attempt fails, select the stored device, verify the address or rediscover it and connect manually. Leave the code blank only for mutual trust.
- A selected pairing accepts only its stored fingerprint. For another device cancel the listener or disconnect first, then select that device on both sides. Use **LAN pairing** to enroll a new one. A stored entry does not prove that the device is online.
- A broken trusted connection enters bounded recovery. Confirm the new session and grant access again. **Disconnect session** pauses automatic startup across restarts. A new intentional connection clears the pause. Stop local sharing immediately if the activity is unexpected.
- **Device identity and trust** lists last contact and fingerprints. Forgetting a device ends the active connection and removes the selected local pin. Remove it on both machines if retiring the pairing. Any new enrollment needs a fresh code and approval.

## Routed and Internet testing

Pair locally first. Select each other's stored identity on both computers and enable **Allow a routed IP for this paired device only**. Use a reachable numeric IPv4 or IPv6 address for COM 2. For IPv6 enter the address without brackets in the UI. Use the externally reachable TCP port. Confirm network policy with the owner. Firewall changes and router forwarding require separate approval. No inbound rule, tunnel, router mapping or external registry is installed.

The connection begins with native certificate exchange, followed by mutual TLS, identity verification and a WebSocket upgrade. A generic browser WSS client or HTTP reverse proxy cannot start this protocol. If COM 2 has no reachable address, use an already approved routed network or obtain an administrator-reviewed route. A changed public address requires manual entry. No trusted public address lookup or external registration service is configured.

## Optional ICE configuration

Configure only approved endpoints before connecting. In **Optional STUN / TURN settings**, use `stun:<numeric-IP>:<port>` for native media mapping. Browser ICE also accepts supported hostnames. Enter a TURN URL, account and short-lived password. Supported browser URL forms include `turn:relay.example:3478?transport=udp`, `turn:relay.example:3478?transport=tcp` and `turns:relay.example:5349?transport=tcp`. These examples are placeholders. On the sender set the approved numeric relay allocation IP. The same address must cover the peer's relay candidates. Clear fields and save to remove the configuration.

Windows DPAPI protects saved values. The local main renderer needs the credentials in memory for WebRTC. Avoid screenshots and never send them to the peer. Configured STUN and TURN providers can see network metadata. Leave fields empty to avoid external ICE services.

The UI reports direct or relayed connectivity only when WebRTC returns a selected pair. A successful signaling connection does not guarantee media. Native senders use ICE-lite and accept packets from the signaling IP or the approved relay IP for a trusted routed session. They cannot allocate their own TURN relay. Symmetric NAT, multiple relay addresses, blocked UDP, different public TCP and UDP addresses, browser address masking or a proxy can prevent connectivity. Check each media direction independently.

## Diagnosis

Check the console Logs page for connection events. Search and filter by module, severity, device or time. Export JSON or CSV only to an approved location. Clear local logs or synced copies separately after review. A code failure requires confirming the current code and role. An identity failure requires independent fingerprint checks. A timeout requires verifying the address, port, listener and network path. If signaling works but media fails, check source permission, ICE server settings and the selected pair before retrying.
