# DualConnect — Phase 14: Chat & Suggestions

## 1. Objective

- Act as a Senior Software Architect, React Developer, TypeScript Developer, Rust Developer, WebRTC Engineer and UI/UX Engineer.
- Continue development of the existing DualConnect application.
- Verify Phase 13 implementation.
- Implement the complete Chat & Suggestions functionality.
- Enable COM 2 to send text and code snippets to COM 1.
- Implement a read-only content viewer on COM 1.
- Reuse the existing WebRTC data channel.
- Implement persistent chat history on COM 2.
- Implement chat history export.
- Preserve existing screen streaming, system audio streaming and connectivity functionality.
- Reuse the signed development build infrastructure implemented during Phase 11.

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
feature/phase-14-chat-suggestions
```

Requirements:

- Inspect existing repository status.
- Verify Phase 13 implementation.
- Continue from the verified Phase 13 integration commit.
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
├── PHASE_11_REPORT.md
├── PHASE_12_REPORT.md
├── PHASE_13_REPORT.md
├── PHASE_13_MEDIA_REPORT.md
├── PHASE_14_READINESS.md
├── MEDIA_PIPELINE.md
├── CONNECTION_GUIDE.md
├── SECURITY_DESIGN.md
├── SIGNED_BUILD_GUIDE.md
└── KNOWN_LIMITATIONS.md
```

Requirements:

- Verify actual implementation rather than relying solely on previous reports.
- Review existing COM 1 connected content area.
- Review existing COM 2 Chat & Suggestions page.
- Review existing WebRTC data channels.
- Review existing signaling and session protocols.
- Review existing SQLite storage.
- Review existing frontend state management.
- Review existing theme configuration.
- Review existing reconnection mechanisms.
- Review existing logging infrastructure.
- Identify reusable components and modules.
- Identify incomplete implementations and production mocks.

Do not rewrite completed features unnecessarily.

## 4. Technology stack

Preserve the existing architecture.

| Layer                 | Technology                       |
| --------------------- | -------------------------------- |
| Desktop framework     | Tauri 2                          |
| Frontend              | React + TypeScript               |
| Build system          | Vite                             |
| UI framework          | Material UI                      |
| State management      | Zustand                          |
| Native backend        | Rust                             |
| Async runtime         | Tokio                            |
| Chat transport        | WebRTC Data Channel              |
| Signaling             | COM 2 embedded WebSocket server  |
| Database              | SQLite                           |
| Credential protection | Windows DPAPI                    |
| Logging               | tracing + tracing-appender       |
| Code rendering        | Lightweight syntax highlighting  |
| CI/CD                 | GitHub Actions                   |
| Installers            | NSIS EXE + MSI                   |
| Windows signing       | Existing Phase 11 infrastructure |
| License               | MIT                              |

Do not introduce a separate chat backend, external database or messaging service.

## 5. Phase 14 development roadmap

| Step  | Feature                                         |
| ----- | ----------------------------------------------- |
| 14.1  | Existing chat architecture review               |
| 14.2  | Chat message model and protocol                 |
| 14.3  | WebRTC data channel integration                 |
| 14.4  | COM 2 Chat & Suggestions page                   |
| 14.5  | Plain text messaging                            |
| 14.6  | Code snippet messaging                          |
| 14.7  | COM 1 read-only content viewer                  |
| 14.8  | Persistent chat history                         |
| 14.9  | Chat history export                             |
| 14.10 | Message delivery and reconnection               |
| 14.11 | Security and resource management                |
| 14.12 | Essential functional validation                 |
| 14.13 | Signed development build and Phase 15 readiness |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Chat architecture

```text
                       COM 2
                         |
                Chat & Suggestions
                         |
              ┌──────────┴──────────┐
              |                     |
          Plain Text           Code Snippets
              |                     |
              └──────────┬──────────┘
                         |
                  Message Processing
                         |
              ┌──────────┴──────────┐
              |                     |
        SQLite History       WebRTC Data Channel
              |                     |
         Chat Export                |
                                    |
                                  COM 1
                                    |
                           Read-only Content Viewer
```

Existing media architecture:

```text
COM 1 ───── Screen Video ──────► COM 2

COM 1 ───── System Audio ──────► COM 2

COM 1 ◄──── Text / Code ───────── COM 2
```

Requirements:

- COM 2 is the only chat content sender.
- COM 1 is the read-only chat content receiver.
- COM 1 must not send chat messages.
- COM 1 must not edit received messages.
- COM 1 must not control COM 2.
- Maintain one authenticated WebRTC peer connection per active session.
- Reuse the existing WebRTC data channel.
- Do not transmit the COM 2 Chat & Suggestions page as a video stream.
- Do not capture the entire COM 2 screen.
- Do not introduce additional network connections unnecessarily.
- Preserve independent screen, audio and chat lifecycle management.

## 7. Phase 14.1 — Existing chat architecture review

Review the following modules.

| Module             | Review requirements                |
| ------------------ | ---------------------------------- |
| COM 1 UI           | Connected content area             |
| COM 2 UI           | Chat & Suggestions page            |
| State management   | Chat and session state             |
| WebRTC             | Existing data channel              |
| Protocol           | Existing message definitions       |
| Authentication     | Active peer identity               |
| Session management | Active COM 1 selection             |
| Storage            | SQLite and migrations              |
| Logging            | Existing diagnostic infrastructure |
| Themes             | Light, dark and system themes      |

Requirements:

- Identify actual module paths.
- Identify reusable frontend components.
- Identify reusable native interfaces.
- Identify existing message serialization mechanisms.
- Identify existing data-channel lifecycle management.
- Preserve existing connection functionality.
- Remove production placeholder chat data.
- Do not simulate successful message delivery.

## 8. Phase 14.2 — Chat message model

Implement a structured message model.

Suggested message structure:

```typescript
type ChatMessageType = "TEXT" | "CODE";

interface ChatMessage {
  id: string;
  sessionId: string;
  senderDeviceId: string;
  recipientDeviceId: string;
  type: ChatMessageType;
  content: string;
  language?: string;
  createdAt: string;
  sequenceNumber: number;
}
```

Reuse existing compatible protocol definitions where available.

Requirements:

- Generate unique message identifiers.
- Associate every message with an authenticated session.
- Associate every message with the intended COM 1 device.
- Support plain text messages.
- Support code snippet messages.
- Support optional programming language metadata.
- Preserve message timestamps.
- Preserve message ordering.
- Validate message schemas.
- Validate message sizes.
- Reject malformed messages.
- Prevent duplicate message processing.
- Maintain protocol-version compatibility.

Do not introduce file attachments, images, voice messages or executable content.

## 9. Chat protocol

Suggested message categories:

| Message            | Purpose                                    |
| ------------------ | ------------------------------------------ |
| CHAT_MESSAGE       | Text or code snippet delivery              |
| CHAT_ACK           | Message receipt acknowledgement            |
| CHAT_SYNC_REQUEST  | Authorized history synchronization request |
| CHAT_SYNC_RESPONSE | Missing message synchronization            |
| CHAT_ERROR         | Message processing failure                 |

Requirements:

- Reuse the existing protocol envelope.
- Authenticate the active session.
- Validate sender and recipient identities.
- Validate message sequence numbers.
- Reject messages from unauthorized devices.
- Reject messages from expired sessions.
- Reject messages intended for another COM 1 device.
- Prevent duplicate message insertion.
- Maintain reliable message ordering.

COM 1 acknowledgements and synchronization requests are protocol-level operations only.

Do not provide a user-facing chat composer on COM 1.

## 10. Phase 14.3 — WebRTC data channel integration

Reuse the existing WebRTC peer connection.

Requirements:

- Use a reliable and ordered data channel for chat messages.
- Reuse the existing compatible data channel where appropriate.
- Create a dedicated logical chat channel only when technically required.
- Preserve existing screen video tracks.
- Preserve existing system audio tracks.
- Preserve existing signaling functionality.
- Support direct LAN connections.
- Support direct internet P2P connections.
- Support existing TURN fallback.
- Preserve encrypted transport.
- Handle data-channel initialization.
- Handle data-channel closure.
- Handle data-channel errors.
- Handle temporary connection interruption.
- Implement bounded message queues.
- Respect data-channel backpressure.
- Prevent duplicate channel initialization.

Do not transmit chat content through an external messaging server.

## 11. Phase 14.4 — COM 2 Chat & Suggestions page

Implement the complete Chat & Suggestions page.

Suggested layout:

```text
┌──────────────────────────────────────────────────────────┐
│ DualConnect                                             │
├────────────────┬─────────────────────────────────────────┤
│ Home           │ Chat & Suggestions                      │
│ Chat           │ Connected: lorem                        │
│ Media          ├─────────────────────────────────────────┤
│ Logs           │                                         │
│ Settings       │ Previous text message                   │
│                │                                         │
│                │ ┌─────────────────────────────────────┐ │
│                │ │ Java                                │ │
│                │ │ public class Main {                 │ │
│                │ │     // Example                      │ │
│                │ │ }                                   │ │
│                │ └─────────────────────────────────────┘ │
│                │                                         │
│                ├─────────────────────────────────────────┤
│                │ Text | Code                             │
│                │                                         │
│                │ Enter message...                        │
│                │                                 Send    │
│                │                              Connected ●│
└────────────────┴─────────────────────────────────────────┘
```

Requirements:

- Integrate with existing COM 2 navigation.
- Display the active COM 1 username.
- Display actual connection status.
- Display message history.
- Display message timestamps.
- Display message delivery status.
- Implement a message composer.
- Support switching between Text and Code modes.
- Implement Send functionality.
- Implement multiline content.
- Implement chat history search.
- Implement chat history export.
- Implement appropriate empty states.
- Implement actionable error states.
- Preserve unsent drafts when navigating between COM 2 pages.
- Preserve existing application themes.

Do not display messages from unrelated paired devices in the active conversation.

## 12. Phase 14.5 — Plain text messaging

Requirements:

- Support plain text messages.
- Support multiline messages.
- Support Unicode characters.
- Preserve line breaks.
- Preserve meaningful whitespace.
- Support long text within configured message limits.
- Reject empty or whitespace-only messages.
- Support keyboard shortcuts for sending messages.
- Support multiline entry without accidental submission.
- Clear the composer after successful local message submission.
- Preserve unsent content when submission fails.
- Display the message in the COM 2 history.
- Deliver the message to the active COM 1.
- Display the received message in the COM 1 viewer.

Treat all received text as untrusted display content.

Do not render arbitrary HTML.

## 13. Phase 14.6 — Code snippet messaging

Implement dedicated code snippet support.

Suggested programming language options:

```text
Plain Text
Java
JavaScript
TypeScript
Python
Rust
SQL
HTML
CSS
JSON
XML
Bash
PowerShell
C
C++
C#
```

Requirements:

- Support programming language selection.
- Support multiline code entry.
- Preserve code indentation.
- Preserve whitespace.
- Preserve special characters.
- Preserve line breaks.
- Support lightweight syntax highlighting.
- Support monospaced fonts.
- Support horizontal scrolling for long code lines.
- Support readable code rendering in light and dark themes.
- Support code copying on COM 2.
- Display the selected programming language.
- Preserve code formatting during transmission.
- Preserve code formatting in persistent history.
- Preserve code formatting during export.

Do not execute received code.

Do not introduce:

- Embedded terminals.
- Remote code execution.
- Automatic clipboard injection.
- Automatic code execution.
- Automatic file creation on COM 1.

## 14. Phase 14.7 — COM 1 read-only content viewer

Implement the connected Chat & Suggestions viewer on COM 1.

### Disconnected state

```text
┌──────────────────────────────────────────┐
│ DualConnect                              │
│                                          │
│          Waiting for connection          │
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
│ Chat & Suggestions                       │
│                                          │
│ Received text content                    │
│                                          │
│ ┌──────────────────────────────────────┐ │
│ │ Java                                 │ │
│ │ public class Main {                  │ │
│ │     // Example                       │ │
│ │ }                                    │ │
│ └──────────────────────────────────────┘ │
│                                          │
│                              Settings  ● │
└──────────────────────────────────────────┘
```

Requirements:

- Display received content only after successful authenticated connection.
- Display actual text messages.
- Display actual code snippets.
- Preserve message ordering.
- Preserve code formatting.
- Support readable scrolling.
- Automatically scroll to new content when appropriate.
- Preserve the current reading position when reviewing older content.
- Support standard window resizing.
- Preserve fullscreen behavior where already supported.
- Preserve standard Windows virtual desktop compatibility.
- Preserve light and dark themes.
- Preserve the bottom-right settings icon.
- Preserve the connection status indicator.
- Preserve accessible local emergency disconnection.
- Preserve visible screen-sharing and recording indicators where applicable.

COM 1 must not contain:

- Chat input fields.
- Send buttons.
- Message editing controls.
- Message deletion controls.
- File upload controls.
- Chat history export controls.
- COM 2 management navigation.

Do not implement application concealment or meeting-platform detection bypass.

## 15. COM 1 content lifecycle

Implement the following lifecycle.

```text
Application Launch
        |
Waiting for Connection
        |
Authenticated Session Established
        |
Initialize Read-only Viewer
        |
Receive Text / Code Messages
        |
Render Content
        |
Unexpected Disconnection
        |
Return to Waiting Screen
        |
Authorized Reconnection
        |
Restore Appropriate Session Content
```

Requirements:

- Initialize the chat viewer only when required.
- Prevent unauthorized content display.
- Clear active content when switching to an unrelated session.
- Prevent stale messages from another device.
- Preserve appropriate in-memory content during temporary interruption.
- Restore authorized session content after reconnection.
- Return to the waiting screen after intentional disconnection.
- Clear session-specific resources after termination.

Do not implement a persistent chat database on COM 1.

## 16. Phase 14.8 — Persistent chat history

Store chat history locally on COM 2 using the existing SQLite database.

Suggested schema:

```sql
CREATE TABLE chat_messages (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    sender_device_id TEXT NOT NULL,
    recipient_device_id TEXT NOT NULL,
    message_type TEXT NOT NULL,
    content TEXT NOT NULL,
    language TEXT,
    sequence_number INTEGER NOT NULL,
    delivery_status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    delivered_at TEXT
);
```

Adapt the schema to existing database conventions.

Requirements:

- Reuse the existing SQLite connection management.
- Implement safe database migrations.
- Persist plain text messages.
- Persist code snippet messages.
- Persist message timestamps.
- Persist message delivery status.
- Associate messages with the correct paired device.
- Associate messages with the correct session.
- Preserve message ordering.
- Prevent duplicate message records.
- Add appropriate indexes.
- Support efficient history retrieval.
- Support pagination or incremental loading.
- Preserve chat history across application restarts.
- Preserve chat history during application upgrades.
- Handle database errors without terminating healthy media streams.

Do not reset existing SQLite databases.

Do not upload chat history to cloud storage.

## 17. Chat history management

Implement local history management on COM 2.

Requirements:

- Display previous conversations.
- Support paired-device filtering.
- Support username-based filtering where applicable.
- Support session filtering.
- Support date-based filtering.
- Support message content search.
- Support message type filtering.
- Preserve chronological ordering.
- Support clearing selected chat history with confirmation.
- Prevent accidental deletion of unrelated conversations.
- Preserve chat history until explicitly deleted.

Do not introduce automatic cloud synchronization.

## 18. Phase 14.9 — Chat history export

Implement chat history export from COM 2.

Supported formats:

| Format   | Purpose                                |
| -------- | -------------------------------------- |
| TXT      | Plain text conversation export         |
| Markdown | Formatted text and code snippet export |
| JSON     | Structured conversation data export    |

Requirements:

- Export the selected conversation.
- Support exporting a selected date range.
- Preserve message timestamps.
- Preserve text formatting.
- Preserve code indentation.
- Preserve programming language metadata.
- Preserve message ordering.
- Support standard Windows Save File dialogs.
- Generate safe filenames.
- Prevent unintended file overwrites.
- Display successful export status.
- Display actionable export errors.
- Preserve original database records.
- Do not expose authentication credentials in exported files.

Example Markdown export:

```text
# DualConnect Chat History

Device: lorem
Date: YYYY-MM-DD

[10:30:00] Text

Example text message.

[10:31:00] Code — Java

public class Main {
    // Example
}
```

Do not automatically export chat history to external services.

## 19. Phase 14.10 — Message delivery status

Implement actual message delivery states.

| Status    | Meaning                                  |
| --------- | ---------------------------------------- |
| Pending   | Stored locally and awaiting transmission |
| Sending   | Transmission in progress                 |
| Delivered | Receipt acknowledged by COM 1            |
| Failed    | Delivery failed                          |

Requirements:

- Display actual message delivery status.
- Generate unique message identifiers.
- Require a receipt acknowledgement before marking a message as delivered.
- Prevent duplicate message rendering.
- Prevent duplicate database insertion.
- Handle acknowledgement timeouts.
- Support retrying failed messages.
- Preserve original message identifiers during retries.
- Preserve message ordering.
- Display actionable failure information.

Do not treat successful local data-channel submission as confirmed remote delivery.

## 20. Network interruption and chat recovery

Reuse the Phase 12 connection lifecycle.

```text
Active Chat Session
        |
Unexpected Network Interruption
        |
Suspend Message Transmission
        |
Preserve Local Message History
        |
Authenticated Reconnection
        |
Validate Device and Session
        |
Synchronize Missing Messages
        |
Resume Chat Communication
```

Requirements:

- Preserve COM 2 chat history during network interruption.
- Preserve unsent message drafts.
- Track unacknowledged messages.
- Restore the chat channel after authorized reconnection.
- Synchronize missing messages for the appropriate session.
- Prevent duplicate message delivery.
- Preserve message ordering.
- Prevent delivery to another COM 1 device.
- Use bounded retry queues.
- Stop automatic delivery after intentional disconnection.
- Stop automatic delivery after permission revocation.

Do not create a separate reconnection mechanism that conflicts with Phase 12.

## 21. Multiple paired-device handling

COM 2 may maintain multiple permanently paired COM 1 devices.

Requirements:

- Associate chat history with the correct device identity.
- Display the currently selected COM 1.
- Allow message transmission only to the active authenticated COM 1.
- Preserve previous conversations independently.
- Prevent accidental message delivery to another paired device.
- Preserve drafts separately where required.
- Clear active conversation state when switching devices.
- Require explicit selection before sending content to a different device.
- Preserve single active session enforcement.

Do not implement simultaneous chat broadcasting.

## 22. Interaction with existing media functionality

Preserve Phase 13 functionality.

Requirements:

- Chat messaging must operate alongside COM 1 screen streaming.
- Chat messaging must operate alongside COM 1 system audio streaming.
- Navigating to the Chat & Suggestions page must not unnecessarily terminate authorized media.
- Navigating back to Home must preserve the existing media session.
- Chat message processing must not block media encoding.
- Chat message processing must not block audio playback.
- Chat synchronization must not cause uncontrolled media latency.
- Preserve future recording consumer compatibility.
- Preserve independent media and chat lifecycle states.

Do not introduce duplicate screen capture or audio capture pipelines.

## 23. Frontend state management

Reuse existing Zustand stores.

Requirements:

- Maintain active conversation state.
- Maintain current session identity.
- Maintain active COM 1 device identity.
- Maintain message history state.
- Maintain message composer state.
- Maintain message delivery status.
- Maintain synchronization state.
- Maintain chat loading and error states.
- Prevent unnecessary global application re-rendering.
- Prevent duplicate state updates.
- Clear stale session-specific state.
- Preserve existing application preferences.

Do not introduce a second frontend state-management framework.

## 24. Phase 14.11 — Security requirements

Mandatory requirements:

- Authenticated device identity.
- Authorized active sessions.
- Encrypted WebRTC data-channel transport.
- Native message validation.
- Message size limits.
- Message rate limiting.
- Bounded queues.
- Safe content rendering.
- Restricted Tauri IPC capabilities.
- Secure SQLite access.
- Safe filesystem export.
- Session-specific message isolation.
- Immediate permission revocation.

Reject:

- Unauthorized chat messages.
- Messages from revoked devices.
- Messages from expired sessions.
- Messages intended for another device.
- Malformed message payloads.
- Oversized message payloads.
- Unexpected executable content.
- Unsafe HTML rendering.
- Unsafe filesystem paths.

Do not use arbitrary HTML injection or execute received JavaScript, scripts or code snippets.

## 25. Chat diagnostics and logging

Reuse the existing COM 2 Logs page.

Log the following events:

- Chat channel initialization.
- Chat channel availability.
- Chat message submission.
- Chat message acknowledgement.
- Chat delivery failure.
- Chat synchronization initialization.
- Chat synchronization completion.
- Duplicate message rejection.
- Unauthorized message rejection.
- Chat database errors.
- Chat export completion.
- Chat export failure.
- Chat channel termination.

Requirements:

- Include timestamps.
- Include severity levels.
- Include sanitized session references.
- Include message identifiers where appropriate.
- Preserve existing log retention policies.
- Display actionable error information.

Do not log:

- Actual private chat message content.
- Code snippet content.
- Authentication tokens.
- Private cryptographic keys.
- Pairing secrets.
- Captured screen content.
- Audio samples.

## 26. Performance and resource management

Requirements:

- Reuse the existing WebRTC connection.
- Avoid additional network connections.
- Avoid unnecessary message serialization.
- Avoid unnecessary frontend rendering.
- Use bounded message queues.
- Use incremental chat history loading.
- Use lightweight syntax highlighting.
- Avoid loading unnecessary programming language grammars.
- Avoid storing duplicate message copies unnecessarily.
- Release session-specific resources after disconnection.
- Preserve existing screen and audio streaming performance.
- Preserve existing application memory targets.

Do not introduce a heavyweight code editor framework unless technically justified.

Do not perform extended performance benchmarking during this phase.

## 27. Cost and infrastructure requirements

| Component               | Requirement                            |
| ----------------------- | -------------------------------------- |
| Chat transport          | Existing WebRTC data channel           |
| Signaling               | Existing COM 2 embedded server         |
| Chat storage            | Existing local SQLite                  |
| Code highlighting       | Lightweight open-source implementation |
| Chat export             | Local filesystem                       |
| Cloud messaging service | Not required                           |
| External database       | Not required                           |
| AI API                  | Not required                           |
| Windows signing         | Existing Phase 11 infrastructure       |

Requirements:

- Target zero additional infrastructure cost.
- Do not introduce paid messaging services.
- Do not introduce paid AI services.
- Do not introduce cloud chat storage.
- Do not introduce unnecessary external APIs.
- Review licenses for newly introduced dependencies.

## 28. Phase 14.12 — Essential functional validation

Use authorized physical Windows computers where available.

| Scenario                   | Expected result                  |
| -------------------------- | -------------------------------- |
| COM 2 text message         | Delivered to COM 1               |
| Multiline text             | Formatting preserved             |
| Unicode text               | Rendered correctly               |
| COM 2 code snippet         | Delivered to COM 1               |
| Code indentation           | Preserved                        |
| Syntax highlighting        | Functional                       |
| COM 1 chat viewer          | Read-only                        |
| COM 1 message sending      | Not available                    |
| Message acknowledgement    | Actual delivery confirmed        |
| Duplicate message          | Not rendered twice               |
| Chat history               | Persisted on COM 2               |
| Application restart        | History preserved                |
| Chat history search        | Functional                       |
| Device filtering           | Functional                       |
| Date filtering             | Functional                       |
| TXT export                 | Valid file                       |
| Markdown export            | Formatting preserved             |
| JSON export                | Valid structured data            |
| Network interruption       | Pending state preserved          |
| Authorized reconnection    | Appropriate history synchronized |
| Intentional disconnection  | Automatic delivery stopped       |
| Device switching           | Conversation isolated            |
| Unauthorized message       | Rejected                         |
| Screen streaming with chat | Functional                       |
| System audio with chat     | Functional                       |
| Light and dark themes      | Functional                       |

Requirements:

- Verify actual message transmission.
- Verify actual COM 1 rendering.
- Verify actual SQLite records.
- Verify actual exported files.
- Verify message ordering.
- Verify message acknowledgement.
- Verify existing media functionality remains intact.
- Verify existing connection functionality remains intact.
- Record actual validation results.
- Mark unavailable hardware-dependent scenarios as pending.

Do not perform:

- Idle resource sampling.
- Soak testing.
- Eight-hour endurance testing.
- Repetitive performance benchmarking.
- Unnecessary full application regression testing.

## 29. Essential build checks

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
- Run relevant existing chat and data-channel regression tests.
- Preserve dependency lockfiles.
- Do not suppress errors without documented justification.
- Do not fabricate successful validation results.

## 30. Phase 14.13 — Signed development build

Reuse the signing infrastructure implemented during Phase 11.

Expected build command:

```powershell
.\scripts\build-signed.ps1
```

Requirements:

- Reuse the existing development signing certificate.
- Do not regenerate the certificate unnecessarily.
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

## 31. Documentation requirements

Create or update necessary documentation.

```text
docs/
├── PHASE_14_REPORT.md
├── CHAT_ARCHITECTURE.md
├── CHAT_USER_GUIDE.md
├── PHASE_15_READINESS.md
├── ARCHITECTURE.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Reuse and consolidate existing documentation where appropriate.

Each implementation report must include:

- Implemented functionality.
- Reused existing modules.
- Newly added modules.
- Modified files.
- Dependencies added or removed.
- Database migrations.
- Protocol changes.
- Implementation decisions.
- Actual validation results.
- Known limitations.
- Remaining blockers.

## 32. Final acceptance criteria

### COM 2 Chat & Suggestions

- [ ] Complete Chat & Suggestions page.
- [ ] Plain text message composer.
- [ ] Code snippet composer.
- [ ] Programming language selection.
- [ ] Syntax highlighting.
- [ ] Multiline content.
- [ ] Message delivery status.
- [ ] Active COM 1 identification.
- [ ] Existing theme support.

### COM 1 viewer

- [ ] Waiting screen before connection.
- [ ] Read-only viewer after connection.
- [ ] Actual text message rendering.
- [ ] Actual code snippet rendering.
- [ ] Preserved code indentation.
- [ ] No chat composer.
- [ ] No message editing.
- [ ] No message deletion.
- [ ] Existing connection indicator.
- [ ] Existing settings icon.
- [ ] Accessible local safety controls.

### Transport

- [ ] Existing WebRTC connection reused.
- [ ] Reliable ordered chat delivery.
- [ ] Encrypted message transport.
- [ ] Message acknowledgements.
- [ ] Duplicate message prevention.
- [ ] Session-specific message isolation.
- [ ] LAN chat transmission.
- [ ] Cross-network chat transmission where reachable.
- [ ] Existing TURN compatibility.

### Chat history

- [ ] Local SQLite persistence.
- [ ] Safe database migrations.
- [ ] Persistent message history.
- [ ] Device-specific conversations.
- [ ] Chat history search.
- [ ] Date filtering.
- [ ] TXT export.
- [ ] Markdown export.
- [ ] JSON export.
- [ ] History deletion confirmation.

### Connection lifecycle

- [ ] Unexpected interruption handling.
- [ ] Authorized reconnection.
- [ ] Missing message synchronization.
- [ ] Intentional disconnection handling.
- [ ] Multiple paired-device isolation.
- [ ] Single active session enforcement.

### Development readiness

- [ ] Existing screen streaming preserved.
- [ ] Existing system audio streaming preserved.
- [ ] Existing connection functionality preserved.
- [ ] Essential functional validation completed.
- [ ] Signed EXE installer generated.
- [ ] Signed MSI installer generated.
- [ ] Signatures verified.
- [ ] Checksums generated.
- [ ] Phase 14 report completed.
- [ ] Phase 15 readiness report completed.

## 33. Final Phase 14 report

Provide a concise final report containing:

### Project information

- Application name.
- Current application version.
- Git branch.
- Git commit.
- Existing architecture.

### Implementation

- Completed COM 2 chat functionality.
- Completed COM 1 viewer functionality.
- Text messaging implementation.
- Code snippet implementation.
- WebRTC data-channel integration.
- Existing modules reused.
- Newly added modules.
- Modified files.
- Dependencies added or removed.

### Storage

- SQLite schema changes.
- Database migration status.
- Chat history persistence status.
- History search status.
- Supported export formats.
- Conversation isolation status.

### Connectivity

- LAN chat validation.
- Cross-network chat validation.
- Message acknowledgement status.
- Message recovery status.
- Reconnection status.
- Intentional disconnection status.

### Distribution

- Application executable path.
- NSIS installer path.
- MSI installer path.
- Actual artifact sizes.
- Signing status.
- SHA-256 checksums.

### Remaining issues

- Unverified functionality.
- Existing implementation limitations.
- Network-dependent limitations.
- Required user approvals.
- Phase 15 blockers.

## 34. Phase 14 readiness classification

Select exactly one final status:

```text
READY FOR PHASE 15

PARTIALLY READY — ACTION REQUIRED

BLOCKED — CHAT PREREQUISITES REQUIRED
```

### READY FOR PHASE 15

Use only when:

- COM 2 text messaging is functional.
- COM 2 code snippet messaging is functional.
- COM 1 read-only content rendering is functional.
- Actual WebRTC message delivery is functional.
- Chat history persistence is functional.
- Chat history export is functional.
- Required security controls are enforced.
- Existing media functionality remains intact.
- Signed development installers are generated.
- No critical chat implementation blockers remain.

### PARTIALLY READY — ACTION REQUIRED

Use when:

- Core chat functionality is substantially complete.
- Physical two-device validation remains pending.
- Cross-network chat validation remains pending.
- Some export or recovery scenarios remain unverified.
- Other noncritical requirements remain incomplete.

### BLOCKED — CHAT PREREQUISITES REQUIRED

Use when:

- Required WebRTC data-channel communication fails.
- COM 1 cannot receive or render messages.
- Required chat persistence fails.
- Required session isolation fails.
- Critical security defects remain.
- Required build or signing infrastructure fails.

Do not fabricate readiness.

## 35. Out-of-scope requirements

Do not implement during Phase 14:

- Bidirectional user-facing chat.
- COM 1 message composer.
- File attachments.
- Image messaging.
- Voice messaging.
- AI-generated suggestions.
- External AI integrations.
- Remote code execution.
- Automatic clipboard injection.
- COM 2 screen capture for chat transmission.
- New remote mouse and keyboard control.
- New 480p MP4 recording functionality.
- New recording segmentation.
- New media management functionality.
- Mandatory five-day update policy.
- Major architectural changes.
- Unnecessary dependency upgrades.
- Paid infrastructure.
- Production release publication.
- Extended performance testing.

## 36. Final execution instructions

- Continue from the verified Phase 13 codebase.
- Preserve the existing architecture.
- Preserve existing working functionality.
- Reuse existing signed build infrastructure.
- Review existing chat and data-channel implementations.
- Implement structured chat message models.
- Reuse the existing WebRTC peer connection.
- Implement the COM 2 Chat & Suggestions page.
- Implement plain text messaging.
- Implement formatted code snippet messaging.
- Implement the COM 1 read-only content viewer.
- Implement reliable message delivery and acknowledgements.
- Implement persistent SQLite chat history on COM 2.
- Implement history search and filtering.
- Implement TXT, Markdown and JSON export.
- Implement authorized message recovery after reconnection.
- Preserve existing screen and system audio streaming.
- Preserve single active session enforcement.
- Enforce session-specific message isolation.
- Perform essential functional validation.
- Generate signed Windows development installers.
- Complete Phase 14 documentation.
- Generate the Phase 15 readiness report.
- Do not proceed to Phase 15 automatically.
- Do not publish a production release without approval.

**Start DualConnect Phase 14 development now. Complete COM 2 Chat & Suggestions, COM 1 read-only content viewing, persistent chat history and reliable WebRTC message delivery before proceeding to Phase 15.**
