# DualConnect — Phase 3: LAN Discovery, Pairing & Secure Connection

## 1. Objective

- Continue development of the existing DualConnect application.
- Replace Phase 2 mock connection services with actual native Rust networking services.
- Establish secure communication between COM 1 and COM 2 on the same local network.
- Preserve the existing UI, preferences, role architecture and Tauri foundation.
- Follow the feature-first development approach.
- Do not implement screen capture, audio streaming or recording engines during Phase 3.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branch strategy:

```text
main
develop
feature/phase-3-lan-connection
```

- Inspect existing repository status.
- Verify Phase 2 implementation and readiness.
- Preserve existing changes and Git history.
- Create the Phase 3 feature branch from the verified Phase 2 integration commit.
- Commit completed features separately.
- Do not force-push or publish releases without approval.

## 3. Technology stack

Continue using:

- Tauri 2.
- React and TypeScript.
- Material UI.
- Zustand.
- Rust.
- Tokio.
- Cargo Workspace.
- windows-rs.
- Serde.
- mDNS for local device discovery.
- TLS 1.3 for encrypted transport.
- Windows DPAPI for protecting sensitive local credentials.

Evaluate maintained Rust libraries such as:

- `mdns-sd`
- `rustls`
- `tokio-rustls`
- `uuid`
- `secrecy`
- `zeroize`

Select compatible dependencies after inspecting the existing Cargo workspace.

Do not implement custom cryptographic algorithms.

## 4. Phase 3 development steps

| Step | Feature                           |
| ---- | --------------------------------- |
| 3.1  | Native networking foundation      |
| 3.2  | Device identity                   |
| 3.3  | Automatic LAN discovery           |
| 3.4  | Manual IP connection              |
| 3.5  | Encrypted transport               |
| 3.6  | Secure pairing                    |
| 3.7  | Trusted-device management         |
| 3.8  | Session and control protocol      |
| 3.9  | Heartbeat and reconnection        |
| 3.10 | UI integration                    |
| 3.11 | Error handling and security       |
| 3.12 | Functional validation and closure |

Implement all steps sequentially without unnecessary intermediate approvals.

## 5. Network architecture

```text
COM 1                              COM 2
Primary Client                     Management Console
     |                                   |
     |------ LAN Device Discovery ------>|
     |                                   |
     |<----- Connection Request ---------|
     |                                   |
     |<==== Encrypted Pairing ==========>|
     |                                   |
     |------ Local Approval ------------>|
     |                                   |
     |<==== Authenticated Session ======>|
     |                                   |
     |<==== Control Messages ===========>|
     |<==== Heartbeat ==================>|
```

Requirements:

- Same-LAN communication.
- No cloud server.
- No external relay server.
- No internet dependency for normal connection.
- One COM 1 and one COM 2 per session.
- Bidirectional authenticated control communication.
- View-only collaboration architecture.
- Native Rust owns connection state.

## 6. Phase 3.1 — Native networking foundation

Implement the connection infrastructure inside the existing connection crate.

Requirements:

- Tokio asynchronous networking.
- Configurable application listening port.
- TCP-based reliable control transport.
- Connection lifecycle management.
- Connection cancellation.
- Connection timeouts.
- Graceful socket shutdown.
- Structured network errors.
- Bounded message queues.
- Background task lifecycle management.
- No blocking operations on the React UI thread.

Initialize networking only when required.

Do not introduce a separate Node.js server.

## 7. Phase 3.2 — Device identity

Generate a persistent cryptographic device identity on first initialization.

Device information:

```typescript
interface DeviceIdentity {
  deviceId: string;
  deviceName: string;
  role: "COM1" | "COM2";
  protocolVersion: number;
  appVersion: string;
  publicKeyFingerprint: string;
}
```

Requirements:

- Unique device ID.
- Cryptographic identity key pair.
- Persistent identity across restarts.
- Preserve existing device name and role preferences.
- Protect private credentials using Windows DPAPI.
- Never expose private keys to React.
- Never log private credentials.
- Do not use hostname, IP address or MAC address as authentication identity.
- Handle corrupted or unavailable identity storage safely.

## 8. Phase 3.3 — Automatic LAN discovery

Implement mDNS-based device discovery.

Suggested service:

```text
_dualconnect._tcp.local.
```

COM 1:

- Advertise availability after creating a session.
- Publish minimal connection metadata.
- Stop advertising when the session is canceled or closed.

COM 2:

- Discover available COM 1 devices.
- Display device name.
- Display IP address.
- Display availability.
- Refresh discovered devices.
- Remove expired or unavailable entries.

Requirements:

- Handle multiple network adapters.
- Handle IP address changes.
- Avoid duplicate device entries.
- Ignore incompatible device roles.
- Stop discovery when no longer needed.
- Treat discovery metadata as untrusted.
- Do not expose pairing codes or credentials through mDNS.
- Do not treat discovery as authentication.

## 9. Phase 3.4 — Manual IP connection

Implement manual connection when automatic discovery fails.

UI fields:

- IP address.
- Port where necessary.
- Connect button.

Requirements:

- Validate IP addresses and ports.
- Support appropriate IPv4 and IPv6 configurations.
- Restrict connections to intended local-network interfaces.
- Handle unreachable devices.
- Handle incorrect ports.
- Handle connection timeouts.
- Handle incompatible application versions.
- Provide retry and cancellation.
- Do not scan unrelated network devices.

## 10. Phase 3.5 — Encrypted transport

Implement encrypted control communication.

Requirements:

- TLS 1.3.
- Cryptographically authenticated device identities.
- Secure random generation.
- Certificate or public-key identity verification.
- Trusted-device identity pinning.
- Reject unexpected identity changes.
- Protect against replay attacks.
- Reject malformed messages.
- Enforce message size limits.
- Enforce handshake timeouts.
- Prevent unauthorized session establishment.

For first-time pairing, use an established authenticated pairing protocol with an audited PAKE implementation or an equivalent reviewed mechanism that securely binds the pairing code to both device identities and the encrypted connection.

Do not disable certificate verification or treat encryption alone as proof of peer identity.

If an appropriate maintained pairing implementation cannot be integrated, report the blocker instead of inventing a cryptographic protocol.

## 11. Phase 3.6 — Secure pairing

### COM 1 workflow

1. Select Create Session.
2. Start the native connection listener.
3. Generate a cryptographically random six-digit pairing code.
4. Display the pairing code.
5. Advertise device availability.
6. Receive an authenticated pairing request.
7. Display the requesting device information.
8. Require explicit local approval.
9. Establish the authenticated session.

### COM 2 workflow

1. Discover COM 1.
2. Select the device.
3. Enter the pairing code.
4. Initiate the secure pairing protocol.
5. Wait for COM 1 approval.
6. Establish the authenticated session.

### Pairing requirements

- Six-digit code.
- Five-minute expiration.
- Maximum five failed attempts per code.
- Rate-limit repeated attempts across connections.
- Single-use pairing codes.
- Invalidate previous codes after regeneration.
- Explicit COM 1 approval.
- Reject unknown or incompatible devices.
- Protect against replay and brute-force attempts.
- Never transmit pairing codes in plaintext.
- Never store pairing codes in logs or persistent preferences.
- Clear expired pairing state.

Pairing approval must not grant screen, audio or recording permissions.

## 12. Phase 3.7 — Trusted-device management

Implement actual trusted-device storage.

Suggested model:

```typescript
interface TrustedDevice {
  deviceId: string;
  deviceName: string;
  role: "COM1" | "COM2";
  publicKeyFingerprint: string;
  firstPairedAt: string;
  lastConnectedAt: string;
}
```

Requirements:

- Remember trusted devices after explicit approval.
- Persist approved device identities.
- Verify the stored identity during reconnection.
- Reject identity mismatches.
- Display trusted devices in Settings.
- Forget trusted devices.
- Revoke active sessions when trust is revoked.
- Protect sensitive credentials using DPAPI.
- Do not store private keys in frontend preferences.
- Do not automatically restore media or recording consent.

Trusted devices may reconnect automatically after manual application launch.

## 13. Phase 3.8 — Session management

Implement native session lifecycle management.

```typescript
type ConnectionStatus =
  | "disconnected"
  | "discovering"
  | "creating"
  | "waiting-for-companion"
  | "pairing"
  | "awaiting-approval"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnecting"
  | "failed";
```

Requirements:

- Rust is the authoritative connection-state owner.
- Unique session identifiers.
- Authenticated peer identity.
- Session creation timestamp.
- Connection duration.
- Valid state transitions.
- Prevent duplicate sessions.
- Reject additional unauthorized peers.
- Support intentional disconnect.
- Clear transient session state.
- Preserve durable device preferences.

## 14. Control communication protocol

Implement a versioned, typed control protocol.

Suggested message envelope:

```typescript
interface ControlMessage {
  protocolVersion: number;
  messageId: string;
  sessionId: string;
  messageType: string;
  timestamp: string;
  payload: unknown;
}
```

Supported message categories:

```text
SessionHello
SessionAccepted
SessionRejected
DeviceInfo
Heartbeat
HeartbeatAck
AuthorizationRequest
AuthorizationResponse
AuthorizationRevoked
ConfigurationRequest
ConfigurationResponse
SessionDisconnect
ErrorResponse
```

Requirements:

- Strongly typed Rust message variants.
- Length-delimited message framing.
- Maximum message size.
- Request-response correlation.
- Duplicate-message protection.
- Protocol version compatibility.
- Payload validation.
- Session identity validation.
- Role-based message permissions.
- Structured error responses.
- Bounded message queues.

Prepare protocol contracts for future screen, audio, recording, logging and configuration services.

Do not transmit actual media during Phase 3.

## 15. Authorization architecture

Preserve separate session permissions for:

- COM 1 screen sharing.
- COM 1 audio sharing.
- COM 1 content recording on COM 2.
- COM 2 outgoing application window sharing.
- COM 2 outgoing stream recording.

Requirements:

- Default permissions denied.
- Explicit local authorization.
- Session-scoped consent.
- Independent permission revocation.
- Authenticated authorization messages.
- Native permission enforcement.
- Visible authorization status.
- Accessible local stop controls.
- No remote override of local permissions.
- Clear permissions when the session ends.

Actual capture and recording remain disabled.

Do not display authorization as active media transmission.

## 16. Phase 3.9 — Heartbeat and reconnection

Implement connection health monitoring.

Suggested defaults:

- Heartbeat interval: five seconds.
- Connection-loss detection: fifteen seconds without a valid response.
- Reconnection timeout: sixty seconds.

These heartbeat defaults may be adjusted if implementation evidence supports a better configuration.

Reconnection schedule:

```text
Immediate attempt
1 second
3 seconds
7 seconds
15 seconds
30 seconds
Until the 60-second deadline
```

Requirements:

- Detect unexpected connection loss.
- Automatically attempt trusted-device reconnection.
- Rediscover changed IP addresses.
- Verify peer identity during reconnection.
- Display reconnecting status.
- Support cancellation.
- Handle sleep and wake.
- Handle Wi-Fi disconnection.
- Handle network adapter changes.
- Stop after the timeout.
- Do not reconnect after intentional disconnect.
- Do not reconnect after trust revocation.
- Revalidate session authorization.
- Require fresh consent when authorization is no longer valid.

## 17. Phase 3.10 — Native IPC integration

Implement typed Tauri commands where required.

Suggested commands:

```text
get_local_device
start_device_discovery
stop_device_discovery
get_discovered_devices
create_session
cancel_session
regenerate_pairing_code
connect_to_device
connect_by_ip
approve_pairing
reject_pairing
get_connection_status
disconnect_session
cancel_reconnect
get_trusted_devices
forget_trusted_device
```

Suggested native events:

```text
device-discovered
device-updated
device-removed
pairing-requested
pairing-expired
connection-state-changed
session-established
session-disconnected
reconnection-started
reconnection-failed
authorization-changed
connection-error
```

Requirements:

- Strongly typed request and response models.
- Structured error handling.
- Validated IPC inputs.
- Least-privilege Tauri capabilities.
- Native state remains authoritative.
- React subscribes to relevant native events.
- Clean up event listeners.
- Do not use high-frequency IPC polling.
- Do not expose arbitrary socket or shell operations.

Adapt command names to existing service contracts.

## 18. COM 1 UI integration

Replace mock connection functionality with native services.

Implement actual:

- Create Session.
- Pairing code generation.
- Waiting for COM 2.
- Pairing approval.
- Pairing rejection.
- Connected device information.
- Connection duration.
- Connection status.
- Authorization requests.
- Reconnection status.
- Disconnect.
- Trusted-device management.

Requirements:

- Preserve lightweight COM 1 layout.
- No management sidebar.
- Do not load COM 2 management modules.
- Keep essential local controls accessible.
- Do not initialize media or recording engines.

## 19. COM 2 UI integration

Replace mock connection functionality with native services.

Implement actual:

- Device discovery.
- Available device list.
- Manual IP connection.
- Pairing code submission.
- Waiting for approval.
- Connection establishment.
- Connected device information.
- Connection health.
- Trusted-device management.
- Reconnection.
- Disconnect.

Preserve:

- Existing management console.
- Existing sidebar.
- Existing theme.
- Existing settings.
- Existing viewer and recording UI.

Screen previews, audio streaming, recording and remote performance metrics remain simulated or unavailable until their corresponding phases.

Clearly distinguish actual connected status from simulated media features.

## 20. Mock service replacement

Replace only connection-related mock implementations.

```text
ConnectionService     → Native Rust
DiscoveryService      → Native Rust
PairingService        → Native Rust
TrustedDeviceService  → Native Rust
SessionService        → Native Rust

ScreenService         → Mock / Unavailable
AudioService          → Mock / Unavailable
RecordingService      → Mock / Unavailable
RemoteMetricsService  → Mock / Unavailable
RemoteLogService      → Mock / Unavailable
```

Requirements:

- Preserve shared service contracts.
- Keep deterministic mocks available for automated tests.
- Do not silently fall back to a fake successful connection.
- Do not represent simulated media as live transmission.

## 21. Phase 3.11 — Error handling

Implement actionable errors for:

| Error                    | Expected behavior            |
| ------------------------ | ---------------------------- |
| Discovery unavailable    | Offer manual IP connection   |
| Incorrect IP             | Display validation error     |
| Device unreachable       | Retry or cancel              |
| Port unavailable         | Display configuration error  |
| Pairing code incorrect   | Display remaining attempts   |
| Pairing code expired     | Request new code             |
| Pairing rejected         | Return to disconnected state |
| Identity mismatch        | Reject connection            |
| TLS handshake failed     | Terminate connection safely  |
| Protocol incompatible    | Display version information  |
| Network disconnected     | Attempt reconnect            |
| Reconnect timeout        | Return to disconnected state |
| Trust revoked            | Terminate session            |
| Device already connected | Reject additional session    |

Never expose credentials or sensitive cryptographic material in error messages.

## 22. Windows firewall handling

- Detect and report likely firewall-related connection failures.
- Provide instructions for allowing DualConnect on trusted private networks.
- Do not disable Windows Firewall.
- Do not automatically create broad inbound firewall rules.
- Request approval before changing firewall configuration.
- Do not expose the application through internet port forwarding.
- Do not use UPnP to open router ports.

## 23. Security requirements

Mandatory:

- Authenticated encrypted transport.
- Secure device identity.
- Explicit pairing approval.
- Pairing rate limiting.
- Replay protection.
- Trusted-device identity verification.
- Secure credential storage.
- Validated control messages.
- Bounded message queues.
- Session isolation.
- Least-privilege native permissions.
- Explicit local media authorization.
- No unauthorized capture.
- No hidden recording.
- No remote keyboard or mouse control.
- No application concealment.
- No cloud communication.
- No unrestricted shell or filesystem access.

## 24. Suggested project organization

Adapt the existing Cargo workspace:

```text
crates/
├── connection/
│   └── src/
│       ├── discovery/
│       ├── transport/
│       ├── pairing/
│       ├── protocol/
│       ├── session/
│       ├── heartbeat/
│       └── reconnect/
├── security/
│   └── src/
│       ├── identity/
│       ├── credentials/
│       └── trust/
├── storage/
├── diagnostics/
├── core/
└── windows-native/
```

Frontend:

```text
src/
├── features/
│   ├── connection/
│   ├── primary-client/
│   └── management-console/
├── services/
│   ├── contracts/
│   ├── ipc/
│   └── mocks/
├── stores/
└── types/
```

Reuse existing files and modules.

Do not unnecessarily restructure the project.

## 25. Feature-first validation

During development:

- Implement required features.
- Run relevant TypeScript validation.
- Run ESLint.
- Run relevant frontend tests.
- Run Rust compilation.
- Run relevant Rust tests.
- Perform basic desktop functionality checks.
- Fix implementation errors.
- Commit completed features.

Do not perform:

- Extended idle sampling.
- Memory soak testing.
- Repeated startup benchmarks.
- Detailed CPU, RAM or GPU benchmarking.
- Repeated installer generation.
- Unnecessary screenshots.
- Extensive intermediate documentation.

## 26. Phase 3.12 — Functional validation

Validate actual networking using two authorized Windows computers where available.

### Test scenarios

1. Launch COM 1.
2. Launch COM 2.
3. Create a session on COM 1.
4. Discover COM 1 from COM 2.
5. Enter the pairing code.
6. Approve pairing on COM 1.
7. Establish the encrypted connection.
8. Exchange authenticated control messages.
9. Disconnect.
10. Reconnect using trusted-device identity.
11. Test incorrect pairing codes.
12. Test expired pairing codes.
13. Test pairing rejection.
14. Test unexpected device identity changes.
15. Test network interruption.
16. Test automatic reconnection.
17. Test reconnect timeout.
18. Test manual IP connection.
19. Test trust revocation.
20. Verify clean connection shutdown.

Use local integration tests where two physical computers are unavailable.

Do not claim two-device LAN validation based only on localhost testing.

## 27. Final quality checks

Execute the existing script equivalents:

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:run
npm.cmd run build
```

Rust:

```bash
cargo fmt --all -- --check
cargo check --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

Add security and protocol tests for:

- Invalid message payloads.
- Oversized messages.
- Unsupported protocol versions.
- Unauthorized requests.
- Expired pairing codes.
- Replay rejection.
- Identity mismatch.
- Failed authentication.
- Session cleanup.

Do not fabricate test results.

## 28. Documentation

Create or update only necessary documentation:

```text
docs/
├── PHASE_3_REPORT.md
├── PHASE_4_READINESS.md
├── CONNECTION_ARCHITECTURE.md
├── CONTROL_PROTOCOL.md
├── SECURITY_DESIGN.md
├── DEVELOPMENT_ROADMAP.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Implemented features.
- Networking architecture.
- Discovery protocol.
- Pairing mechanism.
- Device identity.
- Credential protection.
- Control protocol.
- Native IPC contracts.
- Actual test results.
- Remaining limitations.

Target Phase 3 milestone version: `0.3.0`.

## 29. Acceptance criteria

- [ ] Native networking foundation implemented.
- [ ] Persistent device identity implemented.
- [ ] Automatic LAN discovery implemented.
- [ ] Manual IP connection implemented.
- [ ] Authenticated encrypted transport implemented.
- [ ] Secure six-digit pairing implemented.
- [ ] COM 1 pairing approval implemented.
- [ ] Trusted-device storage implemented.
- [ ] Trusted-device revocation implemented.
- [ ] Native session management implemented.
- [ ] Versioned control protocol implemented.
- [ ] Heartbeat implemented.
- [ ] Automatic reconnection implemented.
- [ ] Sixty-second reconnect timeout implemented.
- [ ] COM 1 native connection integration completed.
- [ ] COM 2 native connection integration completed.
- [ ] Local authorization boundaries preserved.
- [ ] Structured error handling implemented.
- [ ] Relevant frontend and Rust tests passed.
- [ ] Actual LAN validation completed or explicitly marked pending.
- [ ] No actual media engines initialized.
- [ ] Phase 4 readiness assessed.

## 30. Out of scope

Do not implement:

- Windows Graphics Capture.
- Actual screen streaming.
- WASAPI audio capture.
- WebRTC media transport.
- Hardware video encoding.
- Video decoding.
- Actual MP4 recording.
- Actual remote performance collection.
- Actual centralized log synchronization.
- Windows virtual desktop integration.
- Remote keyboard or mouse control.

These belong to subsequent project phases.

## 31. Final report

Provide a concise report containing:

- Features completed.
- Files modified.
- Dependencies added.
- Native commands and events added.
- Security implementation.
- Actual frontend and Rust test results.
- Actual two-device connection test results, if performed.
- Git commit information.
- Remaining blockers.
- Implementation decisions.
- Phase 4 prerequisites.

Select exactly one status:

```text
READY FOR PHASE 4
PARTIALLY READY — ACTION REQUIRED
BLOCKED — PREREQUISITES REQUIRED
```

## 32. Final instructions

- Continue from the existing repository.
- Verify Phase 2 prerequisites before implementation.
- Implement actual LAN connection functionality.
- Replace only the appropriate mock services.
- Preserve the existing UI and architecture.
- Prioritize feature completion.
- Avoid unnecessary performance benchmarking.
- Maintain secure authentication and explicit local authorization.
- Complete all Phase 3 steps sequentially.
- Stop before Phase 4.

**Start DualConnect Phase 3 development now.**
