# DualConnect — Phase 12: Role-Based UI, Self-Hosted P2P & Cross-Network Connectivity

## 1. Objective

- Act as a Senior Software Architect, React Developer, Rust Developer, WebRTC Engineer, Network Engineer and Windows Application Engineer.
- Continue development of the existing DualConnect application.
- Review and verify Phase 11 implementation.
- Reuse the signed development build infrastructure implemented during Phase 11.
- Implement the revised COM 1 and COM 2 role-based UI.
- Implement an embedded WebSocket signaling server on COM 2.
- Replace mandatory external Render hosting with COM 2 self-hosting.
- Support LAN and cross-network P2P connectivity.
- Target zero additional infrastructure cost.
- Enhance existing permanent device pairing.
- Implement connection lifecycle management.
- Implement connection status indicators and centralized connection logs.
- Preserve existing application architecture and working functionality.

## 2. GitHub repository

Repository URL: https://github.com/theja-valmiki/connecto

Branch strategy:

```text
main
develop
feature/*
bugfix/*
release/*
```

Suggested development branch:

```text
feature/phase-12-p2p-connectivity
```

Requirements:

- Inspect existing repository status.
- Verify Phase 11 implementation.
- Continue from the verified Phase 11 integration commit.
- Preserve existing Git history.
- Preserve the MIT license.
- Preserve unrelated user changes.
- Reuse existing signing scripts.
- Commit implementation changes separately.
- Do not force-push.
- Do not merge into main without approval.
- Do not publish production releases without approval.

## 3. Existing implementation review

Review the complete source code and available documentation.

```text
docs/
├── PROJECT_BLUEPRINT.md
├── ARCHITECTURE.md
├── PHASE_10_REPORT.md
├── PHASE_11_BASELINE_REPORT.md
├── PHASE_11_SIGNING_REPORT.md
├── PHASE_11_REPORT.md
├── PHASE_12_READINESS.md
├── DEVELOPMENT_SIGNING_GUIDE.md
├── SIGNED_BUILD_GUIDE.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Requirements:

- Verify actual implementation rather than relying solely on previous reports.
- Review existing role management.
- Review existing frontend components.
- Review existing application preferences.
- Review existing networking modules.
- Review existing WebRTC implementation.
- Review existing signaling protocol.
- Review existing pairing code verification.
- Review existing trusted-device management.
- Review existing SQLite and DPAPI implementations.
- Review existing diagnostics and logging.
- Review existing signed build infrastructure.
- Identify reusable functionality.
- Identify changes required for cross-network connectivity.

Do not rewrite completed features unnecessarily.

## 4. Technology stack

Preserve the existing architecture.

| Layer                     | Technology                                    |
| ------------------------- | --------------------------------------------- |
| Desktop framework         | Tauri 2                                       |
| Frontend                  | React + TypeScript                            |
| Build system              | Vite                                          |
| UI framework              | Material UI                                   |
| State management          | Zustand                                       |
| Native backend            | Rust                                          |
| Async runtime             | Tokio                                         |
| Embedded WebSocket server | Axum or compatible existing implementation    |
| Signaling                 | WebSocket / WSS                               |
| Media transport           | WebRTC                                        |
| NAT traversal             | ICE + STUN                                    |
| Media relay fallback      | TURN                                          |
| Local discovery           | mDNS                                          |
| Database                  | SQLite                                        |
| Credential protection     | Windows DPAPI                                 |
| Logging                   | tracing + tracing-appender                    |
| Windows integration       | windows-rs                                    |
| CI/CD                     | GitHub Actions                                |
| Installers                | NSIS EXE + MSI                                |
| Windows signing           | Existing Phase 11 Authenticode infrastructure |
| License                   | MIT                                           |

Do not introduce a new application framework or unnecessary dependencies.

## 5. Phase 12 development roadmap

| Step   | Feature                                         |
| ------ | ----------------------------------------------- |
| 12.1   | Role-based UI                                   |
| 12.2.1 | COM 2 embedded WebSocket hosting                |
| 12.2.2 | Public endpoint accessibility                   |
| 12.2.3 | LAN and cross-network WebRTC connectivity       |
| 12.2.4 | TURN fallback integration                       |
| 12.2.5 | Permanent pairing and session management        |
| 12.2.6 | Connection indicators and centralized logs      |
| 12.3   | Two-computer functional validation              |
| 12.4   | Signed development build and Phase 13 readiness |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Revised application architecture

```text
                    DualConnect
                         |
                  Single Installer
                         |
                First Launch Role Setup
                         |
          ┌──────────────┴──────────────┐
          |                             |
        COM 1                         COM 2
     Primary Client              Management Console
          |                             |
          ├── Username                  ├── Home
          ├── Waiting Screen            ├── Chat & Suggestions
          ├── Read-only Chat            ├── Media
          ├── Settings                  ├── Logs
          └── Connection Status         ├── Settings
                                        ├── WebSocket Server
                                        └── Connection Status
          |                             |
          └─────── Secure Signaling ────┘
                         |
                  WebRTC Connection
                         |
           ┌─────────────┴─────────────┐
           |                           |
      Direct LAN P2P             Internet P2P
                                       |
                                 TURN Fallback
                                 When Required
```

Requirements:

- Single application.
- Single source code repository.
- Single installer for both roles.
- Role-based initialization.
- COM 2 hosts the embedded signaling server.
- COM 1 operates as a signaling client.
- COM 2 manages active sessions.
- Multiple permanently paired COM 1 devices.
- Maximum one active media session per COM 2.
- No mandatory external signaling server.
- No mandatory paid cloud infrastructure.
- No external database.
- Preserve offline LAN operation.

## 7. Phase 12.1 — First-launch role selection

Reuse and enhance existing onboarding.

Requirements:

- Display role selection during first application launch.
- Support COM 1 and COM 2.
- Persist the selected role.
- Restore the previous role after application restart.
- Support role switching through Settings.
- Initialize only services required by the selected role.
- Shut down role-specific services before switching roles.
- Preserve existing device identity.
- Preserve existing trusted-device information.
- Preserve existing application data.
- Require confirmation before switching roles during an active session.

Do not initialize COM 2 hosting or recording services in COM 1 mode.

## 8. COM 1 username configuration

Requirements:

- Require a username before establishing an active session.
- Display username configuration during initial setup.
- Remember the previously entered username.
- Allow username modification before connecting.
- Reject empty or whitespace-only usernames.
- Validate username length.
- Preserve the username across application restarts.
- Transmit the username only through an authenticated connection.
- Display the connected COM 1 username on COM 2.
- Keep the username consistent throughout an active session.

The username will be reused for recording filenames during Phase 16.

Do not implement recording filename changes during this phase.

## 9. COM 1 application UI

COM 1 must have a minimal application interface.

### Disconnected state

```text
┌──────────────────────────────────────────┐
│ DualConnect                              │
│                                          │
│                                          │
│          Waiting for connection          │
│                                          │
│              Loading...                  │
│                                          │
│                                          │
│                              Settings  ● │
└──────────────────────────────────────────┘
```

### Connected state

```text
┌──────────────────────────────────────────┐
│ DualConnect                              │
│                                          │
│          Chat & Suggestions              │
│                                          │
│          Read-only content               │
│          received from COM 2             │
│                                          │
│                                          │
│                              Settings  ● │
└──────────────────────────────────────────┘
```

Requirements:

- Remove unnecessary sidebar navigation from COM 1.
- Do not display COM 2 management pages.
- Display a waiting screen before successful connection.
- Display actual connecting status.
- Display actual reconnecting status.
- Display actionable connection errors.
- Display Chat & Suggestions content area only after successful authenticated connection.
- Return to the waiting screen after disconnection.
- Preserve standard Windows virtual desktop compatibility.
- Preserve native window controls.
- Preserve light and dark themes.
- Display the settings icon beside the bottom-right connection indicator.
- Maintain accessible local emergency disconnection and permission revocation controls.

Do not implement full Chat & Suggestions functionality during Phase 12.

Prepare the connected content area for Phase 14.

## 10. COM 1 settings

The COM 1 Settings interface must contain:

- Role selection.
- Theme selection.

Requirements:

- Support COM 1 and COM 2 role switching.
- Support light theme.
- Support dark theme.
- Preserve system theme support if already implemented.
- Persist selected preferences.
- Keep Settings minimal.
- Preserve separate local safety and disconnection controls.
- Do not expose COM 2 management settings.

## 11. COM 2 application UI

Implement the following navigation structure.

```text
COM 2
├── Home
├── Chat & Suggestions
├── Media
├── Logs
└── Settings
```

### Home

Prepare the following components:

- Connected device information.
- COM 1 username.
- Paired-device selection.
- Device availability.
- Connection type.
- Connection status.
- Connect and Disconnect controls.
- Live screen viewer area.
- Recording controls area.

Reuse existing viewer functionality where available.

Do not implement new recording functionality during this phase.

### Chat & Suggestions

- Prepare the page structure.
- Preserve existing relevant functionality.
- Reserve the full implementation for Phase 14.

### Media

- Preserve existing recording library functionality.
- Prepare the revised navigation.
- Reserve media management enhancements for Phase 17.

### Logs

- Implement actual connection and hosting logs.
- Support persistent log history.

### Settings

- Role selection.
- Theme selection.
- Paired-device management.
- Hosting configuration.
- Network configuration.
- Existing applicable application preferences.

Do not display simulated connection success, device information or media statistics.

## 12. Phase 12.2.1 — Embedded WebSocket hosting

Replace mandatory external Render signaling with an embedded WebSocket server running directly on COM 2.

Previous architecture:

```text
COM 1 ───── Render WebSocket Server ───── COM 2
```

Revised architecture:

```text
COM 1 WebSocket Client
           |
           |
      COM 2 Application
           |
    Embedded WebSocket Server
```

Implement the equivalent functionality of the previously developed Node.js WebSocket relay server.

Existing reference behavior:

```javascript
import { WebSocketServer } from "ws";

const PORT = process.env.PORT || 9000;
const wss = new WebSocketServer({ port: PORT });

const rooms = new Map();

wss.on("connection", (socket) => {
  let roomId = null;

  socket.on("message", (data) => {
    let msg;

    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }

    if (msg.type === "JOIN") {
      roomId = msg.roomId;

      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Set());
      }

      rooms.get(roomId).add(socket);
      return;
    }

    if (roomId && rooms.has(roomId)) {
      for (const peer of rooms.get(roomId)) {
        if (peer !== socket && peer.readyState === peer.OPEN) {
          peer.send(JSON.stringify(msg));
        }
      }
    }
  });

  socket.on("close", () => {
    if (roomId && rooms.has(roomId)) {
      rooms.get(roomId).delete(socket);
    }
  });
});
```

Use this code as a behavioral reference only.

Do not directly reuse its unauthenticated room-joining mechanism.

Requirements:

- Implement the embedded server using Rust and Tokio.
- Reuse existing compatible networking dependencies where available.
- Use Axum WebSocket support if required.
- Automatically initialize the server when COM 2 launches.
- Use port 9000 as the default configurable port.
- Detect unavailable ports.
- Display actual server initialization errors.
- Support authenticated WebSocket connections.
- Support device registration.
- Support room creation and joining.
- Support signaling message forwarding.
- Support WebRTC negotiation.
- Support heartbeat messages.
- Support device availability.
- Support graceful shutdown.
- Remove disconnected sockets.
- Remove empty rooms.
- Prevent duplicate room membership.
- Prevent unauthorized room access.
- Enforce bounded message sizes.
- Implement message validation and rate limiting.
- Integrate with existing pairing and session management.
- Stop the server when COM 2 closes or changes role.

Do not introduce a separate Node.js runtime.

## 13. Signaling protocol

Reuse the existing signaling protocol wherever possible.

Suggested message categories:

| Message       | Purpose                           |
| ------------- | --------------------------------- |
| REGISTER      | Authenticated device registration |
| JOIN          | Authorized session membership     |
| PAIR_REQUEST  | Initial pairing request           |
| PAIR_RESPONSE | Pairing result                    |
| OFFER         | WebRTC SDP offer                  |
| ANSWER        | WebRTC SDP answer                 |
| ICE_CANDIDATE | ICE candidate exchange            |
| DEVICE_STATUS | Device availability               |
| SESSION_START | Authorized session initialization |
| DISCONNECT    | Intentional disconnection         |
| HEARTBEAT     | Connection health                 |
| ERROR         | Protocol or connection error      |

Requirements:

- Preserve existing compatible message definitions.
- Include protocol-version information.
- Validate message schemas.
- Authenticate devices before forwarding messages.
- Associate messages with the correct session.
- Reject messages from unauthorized devices.
- Reject expired session messages.
- Reject malformed messages.
- Prevent replay of sensitive authentication messages.
- Do not expose credentials through signaling logs.
- Do not transmit screen video or audio through the signaling WebSocket.

## 14. COM 2 server lifecycle

Implement actual server lifecycle management.

```text
COM 2 Application Launch
           |
Initialize Device Identity
           |
Load Existing Paired Devices
           |
Start Embedded WebSocket Server
           |
Initialize Network Accessibility
           |
Accept Authenticated Connections
           |
Manage Active Session
           |
Application Exit / Role Change
           |
Graceful Server Shutdown
```

Requirements:

- Prevent duplicate server instances.
- Prevent orphaned background tasks.
- Handle port conflicts.
- Handle server startup failure.
- Support controlled server restart.
- Preserve existing paired-device information.
- Release network resources during shutdown.
- Report actual server status through COM 2 logs.
- Do not install unnecessary Windows background services.

## 15. Phase 12.2.2 — Public endpoint accessibility

Make the COM 2 embedded WebSocket server reachable from different networks.

Evaluate the following approaches.

| Approach               | Usage                                     |
| ---------------------- | ----------------------------------------- |
| Local IP               | Same LAN connectivity                     |
| Public IPv4            | Internet connectivity where supported     |
| Public IPv6            | Internet connectivity where supported     |
| Router port forwarding | Authorized publicly reachable connections |
| Free secure tunnel     | Alternative signaling accessibility       |

Requirements:

- Detect available local network addresses.
- Preserve existing mDNS discovery.
- Preserve manual IP connectivity.
- Detect publicly reachable endpoint availability.
- Support secure public WebSocket endpoints.
- Use authenticated and encrypted signaling.
- Evaluate free tunnel integration where direct accessibility is unavailable.
- Integrate a suitable zero-cost option only after reviewing its limitations.
- Handle endpoint changes.
- Integrate endpoint information with existing pairing.
- Preserve LAN connectivity when public accessibility is unavailable.
- Display actionable endpoint errors.
- Document firewall and router requirements.
- Require approval before changing router or firewall configuration.

Do not assume COM 2 has a publicly reachable IP address.

Do not expose an unauthenticated WebSocket server to the internet.

Do not introduce mandatory Render, Cloudflare Workers, D1 or a separate device registry.

If endpoint discovery cannot be implemented reliably without an external service, report the limitation and request approval before introducing one.

## 16. Public endpoint discovery

Requirements:

- Integrate endpoint discovery with existing pairing code verification.
- Persist the authenticated COM 2 identity.
- Persist applicable connection endpoint information.
- Support manual endpoint entry as a fallback.
- Handle changed COM 2 network addresses.
- Revalidate peer identity after endpoint changes.
- Prevent connection to an impersonated COM 2 server.
- Do not treat a pairing code as a substitute for endpoint discovery.
- Do not assume temporary tunnel URLs remain valid after restart.
- Document whether automatic cross-network reconnection is supported by the selected accessibility mechanism.

## 17. Phase 12.2.3 — WebRTC LAN and cross-network connectivity

Reuse and enhance the existing WebRTC implementation.

Connection priority:

```text
Attempt Connection
        |
Direct LAN Connectivity
        |
If Unavailable
        |
Direct Internet P2P using ICE/STUN
        |
If Direct Connectivity Fails
        |
TURN Relay Fallback
        |
If Unavailable
        |
Report Actual Connection Failure
```

Requirements:

- Support same-LAN connectivity.
- Support same-Wi-Fi connectivity.
- Support Wi-Fi-to-Ethernet connectivity.
- Support different Wi-Fi networks.
- Support different internet providers.
- Support mobile hotspot connectivity.
- Support geographically separated devices.
- Integrate ICE candidate negotiation.
- Integrate suitable free STUN services.
- Prefer direct P2P connectivity.
- Preserve encrypted WebRTC transport.
- Maintain one peer connection per active session.
- Support video tracks.
- Support audio tracks.
- Support WebRTC data channels.
- Preserve existing media functionality.
- Report the selected connection type.
- Handle negotiation failures.
- Handle connection timeouts.
- Handle unavailable network interfaces.

Do not implement seamless network switching during active sessions.

Network interruption must trigger the existing recovery lifecycle.

## 18. Signaling and media separation

Maintain the following architecture.

```text
COM 1 ◄──── Secure Signaling ────► COM 2
                                    |
                             Embedded Server

COM 1 ◄──── Direct WebRTC ───────► COM 2
            Video / Audio / Data
```

Requirements:

- Use WebSocket signaling for session negotiation.
- Use WebRTC for actual media transport.
- Use WebRTC data channels for authorized application communication.
- Do not route screen video through WebSocket signaling.
- Do not route system audio through WebSocket signaling.
- Do not introduce duplicate media transmission.
- Keep signaling and media lifecycle states independent where practical.

The embedded WebSocket server is not a TURN server.

## 19. Phase 12.2.4 — TURN fallback integration

Implement TURN configuration support for restrictive network environments.

Requirements:

- Support TURN relay fallback when direct ICE connectivity fails.
- Support configurable TURN server URLs.
- Support secure TURN credential configuration.
- Support applicable UDP, TCP and TLS transports.
- Protect TURN credentials using existing secure storage.
- Do not expose TURN credentials in logs.
- Prefer direct connectivity before relay connectivity.
- Report whether the selected ICE candidate pair uses a relay.
- Handle TURN authentication failures.
- Handle TURN server unavailability.
- Preserve LAN connectivity when TURN is unavailable.

### COM 2 self-hosted TURN evaluation

Evaluate whether COM 2 can host an accessible TURN service.

Requirements:

- Verify public network accessibility.
- Verify required relay port accessibility.
- Evaluate NAT and CGNAT limitations.
- Evaluate Windows compatibility.
- Evaluate supported zero-cost TURN implementations.
- Do not implement a custom TURN protocol from scratch.
- Do not expose an unrestricted public relay.
- Require authentication and appropriate resource limits.

If COM 2 cannot provide a publicly reachable TURN service, support an externally reachable TURN endpoint supplied by the user.

Do not introduce paid TURN services without approval.

A free signaling tunnel does not automatically provide TURN media relaying.

Do not claim universal cross-network connectivity until actual network scenarios are validated.

## 20. Phase 12.2.5 — Permanent device pairing

Reuse the existing pairing code verification mechanism.

Requirements:

- Preserve existing device identity generation.
- Preserve existing cryptographic authentication.
- Preserve existing trusted-device storage.
- Support initial pairing code verification.
- Require initial local approval.
- Implement pairing code expiration.
- Implement single-use pairing codes.
- Implement failed-attempt rate limiting.
- Persist authorized paired devices.
- Protect persistent credentials using Windows DPAPI.
- Restore paired-device information after application restart.
- Support paired-device revocation.
- Reject revoked devices.
- Reject invalid device identities.
- Reject unauthorized session requests.
- Prevent repeated pairing prompts for valid persistent pairing.

Permanent pairing must not bypass media, recording or remote-control authorization requirements.

## 21. Multiple COM 1 device management

COM 2 must support multiple permanently paired COM 1 devices.

Example:

```text
COM 2
├── COM 1 — Device A — Available
├── COM 1 — Device B — Connected
└── COM 1 — Device C — Offline
```

Requirements:

- Display paired-device information.
- Display device availability.
- Display the configured username where available.
- Display last connection information.
- Allow COM 2 to select one available COM 1.
- Allow only one active media session.
- Prevent simultaneous active sessions.
- Reject conflicting session requests.
- Support intentional device switching.
- Terminate the previous session safely before connecting another device.
- Preserve existing paired devices when switching active sessions.

## 22. Automatic connection lifecycle

Implement the following lifecycle.

```text
COM 1 Launch
      |
Load Saved Username
      |
Load Permanent Pairing
      |
Locate COM 2 Endpoint
      |
Authenticate COM 2
      |
Wait for Session Availability
      |
Establish Authorized Connection
      |
Display Connected Content Area
```

Requirements:

- Automatically attempt connection when COM 1 launches.
- Reuse valid permanent pairing.
- Restore authorized connectivity when COM 2 becomes available.
- Respect COM 2 active-device selection.
- Do not create conflicting active sessions.
- Display the waiting screen until an authenticated session is established.
- Preserve existing authorization controls.

## 23. Unexpected network interruption

Implement the following recovery lifecycle.

```text
Active Connection
       |
Unexpected Network Failure
       |
Terminate Affected Media Session
       |
Notify Dependent Services
       |
Display Reconnecting State
       |
Retry Authenticated Connection
       |
Network Available
       |
Restore Authorized Session
```

Requirements:

- Detect unexpected connection loss.
- Notify existing media and recording modules.
- Preserve recoverable recording data.
- Reuse existing reconnection behavior where compatible.
- Use bounded retry intervals and backoff.
- Preserve the existing reconnection timeout unless a revision is approved.
- Revalidate authenticated device identity.
- Revalidate affected authorizations.
- Prevent duplicate media initialization.
- Restore the session only when permitted.
- Stop reconnection after permission revocation.
- Handle application shutdown correctly.

Recording segmentation and automatic recording resumption enhancements remain in Phase 16.

## 24. Intentional disconnection

When COM 2 manually disconnects:

- Terminate the active session.
- Stop affected media communication.
- Notify existing recording services.
- Return COM 1 to the waiting screen.
- Set both connection indicators to disconnected.
- Prevent automatic session re-establishment.
- Wait for COM 2 to initiate a new session.
- Preserve permanent device pairing.

Persist the intentional-disconnection state where necessary to prevent an application restart from unintentionally reconnecting.

Local emergency disconnection or permission revocation on COM 1 must also stop the affected activity immediately.

## 25. Phase 12.2.6 — Connection status indicators

Implement a small bottom-right connection indicator on both COM 1 and COM 2.

| Color  | Status       |
| ------ | ------------ |
| Green  | Connected    |
| Grey   | Disconnected |
| Yellow | Connecting   |
| Orange | Reconnecting |
| Red    | Error        |

Requirements:

- Display actual authenticated session status.
- Do not display connected merely because the WebSocket server is running.
- Do not display connected merely because a socket is open.
- Update status immediately after lifecycle changes.
- Display status through a tooltip.
- Display actionable error information.
- Preserve visibility in light and dark themes.
- Support accessible status descriptions.
- Place the COM 1 settings icon beside the indicator.

Keep connection status separate from screen-sharing, recording and remote-control authorization indicators.

## 26. Centralized connection logs

Implement the Logs page on COM 2.

Log the following events:

- Embedded server startup.
- Embedded server shutdown.
- Port initialization.
- Public endpoint availability.
- Public endpoint changes.
- Device registration.
- Device discovery.
- Pairing requests.
- Pairing results.
- Authentication failures.
- Session establishment.
- WebRTC negotiation.
- Direct LAN connection.
- Direct internet P2P connection.
- TURN relay connection.
- Network interruption.
- Reconnection attempts.
- Successful reconnection.
- Intentional disconnection.
- Permission revocation.
- Server errors.
- Protocol errors.

Log levels:

```text
DEBUG
INFO
WARN
ERROR
```

Requirements:

- Reuse existing tracing infrastructure.
- Include timestamps.
- Include severity levels.
- Include event categories.
- Include sanitized device references.
- Implement persistent date-wise log storage.
- Preserve existing applicable retention policies.
- Support log search.
- Support severity filtering.
- Support date filtering.
- Support log export.
- Support log clearing with confirmation.
- Preserve logs across application restarts.

Do not log:

- Passwords.
- Private cryptographic keys.
- Authentication tokens.
- TURN credentials.
- Pairing secrets.
- Captured media.
- Private chat content.
- Keyboard input.

## 27. Security requirements

Preserve and enhance existing security controls.

Requirements:

- Authenticated device identity.
- Secure pairing.
- Encrypted signaling.
- Encrypted WebRTC transport.
- Secure credential storage.
- Restricted Tauri IPC capabilities.
- Message validation.
- Session authorization.
- Device revocation.
- Local emergency disconnection.
- Visible sharing indicators.
- Visible recording indicators.
- Explicit authorization for affected media and control activities.
- Least-privilege networking configuration.
- Secure public endpoint configuration.

Do not implement:

- Unauthorized device connections.
- Hidden screen capture.
- Hidden recording.
- Application concealment.
- Meeting-platform detection bypass.
- Windows security bypass.
- Automatic antivirus exclusions.
- Unrestricted public relay access.

## 28. Cost and infrastructure requirements

| Component                      | Requirement                            |
| ------------------------------ | -------------------------------------- |
| WebSocket signaling hosting    | COM 2                                  |
| Local discovery                | Existing mDNS                          |
| LAN connectivity               | Direct                                 |
| Internet connectivity          | Direct WebRTC where possible           |
| NAT traversal                  | Free STUN                              |
| Public signaling accessibility | Zero-cost supported option             |
| TURN fallback                  | Self-hosted or available free endpoint |
| Database                       | Existing local SQLite                  |
| Credential storage             | Existing Windows DPAPI                 |
| Cloud recording storage        | Not required                           |
| Windows signing                | Existing Phase 11 infrastructure       |
| External paid backend          | Not required                           |

Requirements:

- Target zero additional paid infrastructure.
- Do not purchase hosting services.
- Do not purchase domains without approval.
- Do not introduce paid relay services.
- Do not introduce mandatory external databases.
- Do not introduce unnecessary external APIs.
- Document free-tier limits.
- Document network configurations where zero-cost connectivity cannot be achieved reliably.

## 29. Phase 12.3 — Essential functional validation

Use two authorized physical Windows computers where available.

Validate:

| Scenario                     | Expected result                         |
| ---------------------------- | --------------------------------------- |
| COM 1 role selection         | Successful                              |
| COM 2 role selection         | Successful                              |
| Username persistence         | Successful                              |
| COM 2 server startup         | Actual server available                 |
| COM 2 server shutdown        | Resources released                      |
| Same LAN connection          | Successful                              |
| Same Wi-Fi connection        | Successful                              |
| Different Wi-Fi networks     | Successful where reachable              |
| Different internet providers | Successful where reachable              |
| Mobile hotspot               | Successful where reachable              |
| Permanent pairing            | Persisted                               |
| Multiple paired devices      | Supported                               |
| Multiple active sessions     | Rejected                                |
| Direct P2P                   | Actual negotiated connection            |
| TURN fallback                | Actual relay connection where available |
| Network interruption         | Recovery initiated                      |
| Network restoration          | Authorized reconnection                 |
| Intentional disconnection    | No automatic session restart            |
| Device revocation            | Connection rejected                     |
| Connection indicators        | Actual status                           |
| Connection logs              | Actual events                           |
| Application restart          | Preferences preserved                   |
| Role switching               | Correct service lifecycle               |

Requirements:

- Perform actual functional validation.
- Use authorized test devices.
- Verify existing media functionality is not broken.
- Verify existing recording functionality is not broken.
- Verify existing application settings remain intact.
- Record actual network configurations tested.
- Record actual connection types.
- Mark unavailable scenarios as pending.

Do not treat localhost testing as proof of cross-network connectivity.

Do not perform:

- Idle resource sampling.
- Soak testing.
- Eight-hour endurance testing.
- Unnecessary performance benchmarking.
- Repetitive long-running validation.

## 30. Essential build checks

Execute existing script equivalents where required.

Frontend:

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

Rust:

```bash
cargo fmt --all -- --check
cargo check --workspace
```

Requirements:

- Resolve compilation errors.
- Resolve relevant lint failures.
- Run relevant existing regression tests.
- Preserve dependency lockfiles.
- Do not suppress errors without documented justification.
- Do not fabricate validation results.

## 31. Phase 12.4 — Signed development build

Reuse the signing infrastructure implemented during Phase 11.

Expected build command:

```powershell
.\scripts\build-signed.ps1
```

Requirements:

- Reuse the existing development signing certificate.
- Do not generate a new certificate unnecessarily.
- Generate the actual Windows x64 application executable.
- Generate the NSIS EXE installer.
- Generate the MSI installer.
- Sign application binaries.
- Sign final installers.
- Verify Authenticode signatures.
- Generate SHA-256 checksums.
- Record actual artifact paths.
- Record actual artifact sizes.
- Preserve existing application identifiers.
- Preserve installer upgrade compatibility.
- Preserve existing application data.
- Do not silently fall back to unsigned installers.
- Do not publish production releases.

## 32. Documentation requirements

Create or update the following documentation.

```text
docs/
├── PHASE_12_1_REPORT.md
├── PHASE_12_2_1_REPORT.md
├── PHASE_12_2_2_REPORT.md
├── PHASE_12_2_3_REPORT.md
├── PHASE_12_2_4_REPORT.md
├── PHASE_12_2_5_REPORT.md
├── PHASE_12_2_6_REPORT.md
├── PHASE_12_3_REPORT.md
├── PHASE_12_REPORT.md
├── PHASE_13_READINESS.md
├── CONNECTION_GUIDE.md
├── ARCHITECTURE.md
└── KNOWN_LIMITATIONS.md
```

Reuse and consolidate existing documentation where appropriate.

Each implementation report must include:

- Implemented functionality.
- Reused existing modules.
- Newly added modules.
- Modified files.
- Dependencies added or removed.
- Implementation decisions.
- Actual validation results.
- Known limitations.
- Remaining blockers.

## 33. Final acceptance criteria

### Role-based UI

- [ ] Single installer architecture preserved.
- [ ] COM 1 and COM 2 role selection.
- [ ] Persistent role preferences.
- [ ] Mandatory COM 1 username.
- [ ] Username persistence.
- [ ] COM 1 waiting screen.
- [ ] COM 1 connected content area.
- [ ] Minimal COM 1 settings.
- [ ] COM 2 Home page.
- [ ] COM 2 Chat & Suggestions page structure.
- [ ] COM 2 Media page.
- [ ] COM 2 Logs page.
- [ ] COM 2 Settings page.

### Embedded hosting

- [ ] COM 2 embedded WebSocket server.
- [ ] Automatic server initialization.
- [ ] Graceful server shutdown.
- [ ] Authenticated device registration.
- [ ] Secure room management.
- [ ] WebRTC signaling exchange.
- [ ] Heartbeat.
- [ ] Message validation.
- [ ] No mandatory Render dependency.

### Connectivity

- [ ] LAN connectivity preserved.
- [ ] Public endpoint accessibility implemented.
- [ ] Secure endpoint discovery.
- [ ] Direct internet P2P implemented.
- [ ] STUN integration.
- [ ] TURN configuration support.
- [ ] Actual TURN fallback validated where available.
- [ ] Actual connection type reporting.
- [ ] Cross-network functional validation.

### Pairing and session management

- [ ] Existing pairing mechanism reused.
- [ ] Permanent authenticated pairing.
- [ ] Persistent device identity.
- [ ] Multiple paired COM 1 devices.
- [ ] Single active session enforcement.
- [ ] Automatic authorized connection.
- [ ] Unexpected disconnection recovery.
- [ ] Intentional disconnection handling.
- [ ] Device revocation.

### Diagnostics

- [ ] COM 1 connection indicator.
- [ ] COM 2 connection indicator.
- [ ] Actual server logs.
- [ ] Actual connection logs.
- [ ] Persistent log storage.
- [ ] Log search.
- [ ] Log filtering.
- [ ] Log export.
- [ ] Log clearing.

### Development readiness

- [ ] Existing functionality preserved.
- [ ] Essential functional validation completed.
- [ ] Signed EXE installer generated.
- [ ] Signed MSI installer generated.
- [ ] Signatures verified.
- [ ] Checksums generated.
- [ ] Phase 12 report completed.
- [ ] Phase 13 readiness report completed.

## 34. Final Phase 12 report

Provide a concise final report containing:

### Project information

- Application name.
- Current application version.
- Git branch.
- Git commit.
- Existing architecture.

### Implementation

- Completed UI changes.
- Embedded server implementation.
- Public endpoint accessibility mechanism.
- Existing modules reused.
- Newly added modules.
- Modified files.
- Dependencies added or removed.

### Networking

- Local signaling endpoint.
- Public signaling accessibility status.
- LAN connectivity status.
- Cross-network connectivity status.
- STUN integration status.
- TURN configuration status.
- TURN validation status.
- Actual connection types.
- Endpoint discovery limitations.
- NAT and CGNAT limitations.

### Pairing and session management

- Permanent pairing status.
- Device identity persistence.
- Multiple paired-device support.
- Single-session enforcement.
- Reconnection behavior.
- Intentional disconnection behavior.

### Distribution

- Application executable path.
- NSIS installer path.
- MSI installer path.
- Artifact sizes.
- Signing status.
- SHA-256 checksums.

### Remaining issues

- Unverified network configurations.
- Existing implementation limitations.
- External endpoint requirements.
- Zero-cost infrastructure limitations.
- Required user approvals.
- Phase 13 blockers.

## 35. Phase 12 readiness classification

Select exactly one final status:

```text
READY FOR PHASE 13

PARTIALLY READY — ACTION REQUIRED

BLOCKED — CONNECTIVITY PREREQUISITES REQUIRED
```

### READY FOR PHASE 13

Use only when:

- Role-based UI is implemented.
- Embedded signaling server is functional.
- LAN connectivity is functional.
- Cross-network connectivity is actually validated.
- Required pairing and session management functionality is implemented.
- Required security controls are enforced.
- Signed development installers are generated.
- No critical connectivity blockers remain.

### PARTIALLY READY — ACTION REQUIRED

Use when:

- Core implementation is substantially complete.
- Public endpoint accessibility requires user configuration.
- Physical two-device validation remains pending.
- TURN fallback remains unverified.
- Some network configurations remain unsupported.
- Other noncritical requirements remain incomplete.

### BLOCKED — CONNECTIVITY PREREQUISITES REQUIRED

Use when:

- Embedded server initialization fails.
- Required authentication fails.
- LAN connectivity fails.
- No viable cross-network signaling route is available.
- Critical security defects remain.
- Required build or signing infrastructure fails.

Do not fabricate readiness.

## 36. Out-of-scope requirements

Do not implement during Phase 12:

- New screen capture engine.
- New system audio capture engine.
- Full Chat & Suggestions functionality.
- New remote mouse and keyboard control.
- New 480p recording engine.
- Username-based recording filename changes.
- New recording segmentation functionality.
- New media management functionality.
- Mandatory five-day update policy.
- Major architectural changes.
- Unnecessary dependency upgrades.
- Paid infrastructure.
- Production release publication.
- Extended performance testing.

## 37. Final execution instructions

- Continue from the verified Phase 11 codebase.
- Preserve the existing architecture.
- Preserve existing application functionality.
- Reuse existing signing infrastructure.
- Implement revised COM 1 and COM 2 role-based UI.
- Implement COM 2 embedded WebSocket hosting.
- Replace mandatory Render signaling dependency.
- Implement secure public endpoint accessibility.
- Implement LAN and cross-network WebRTC connectivity.
- Integrate STUN.
- Implement TURN fallback support.
- Enhance existing permanent pairing.
- Implement multiple paired-device management.
- Enforce one active session.
- Implement automatic authorized reconnection.
- Implement intentional disconnection handling.
- Implement connection indicators.
- Implement centralized connection logs.
- Perform essential functional validation.
- Generate signed Windows development installers.
- Complete Phase 12 documentation.
- Generate the Phase 13 readiness report.
- Do not proceed to Phase 13 automatically.
- Do not publish a production release without approval.

**Start DualConnect Phase 12 development now. Complete role-based UI, COM 2 self-hosted signaling, LAN and cross-network P2P connectivity before proceeding to Phase 13.**
