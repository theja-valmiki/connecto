# DualConnect — Phase 9: Centralized Device Management, Performance Monitoring, Log Synchronization & Security Hardening

## 1. Objective

- Act as a Senior Rust Developer, Windows Native Application Engineer, System Architect, Security Engineer and React TypeScript Developer.
- Continue development of the existing DualConnect application.
- Implement actual centralized device management on COM 2.
- Implement actual remote performance monitoring.
- Implement centralized diagnostic log synchronization.
- Implement approved remote device configuration.
- Strengthen existing security architecture.
- Improve connection and media reliability.
- Optimize application resource consumption.
- Replace all remaining relevant mock services with actual implementations.
- Preserve the lightweight COM 1 architecture.
- Preserve all functionality implemented during Phases 1–8.
- Prepare the application for Phase 10 production validation and release.

## 2. GitHub repository

Repository URL: [ADD_GITHUB_REPOSITORY_URL]

Branch strategy:

```text
main
develop
feature/phase-9-centralized-management
```

Requirements:

- Inspect existing repository status.
- Verify Phase 8 implementation.
- Continue from the verified Phase 8 integration commit.
- Preserve existing Git history and MIT license.
- Preserve unrelated user changes.
- Commit completed features separately.
- Do not force-push.
- Do not publish production installers or releases without approval.

## 3. Existing implementation review

Review the existing source code and available documentation:

```text
docs/PROJECT_BLUEPRINT.md
docs/ARCHITECTURE.md
docs/PHASE_8_REPORT.md
docs/PHASE_9_READINESS.md
docs/CONNECTION_ARCHITECTURE.md
docs/BIDIRECTIONAL_MEDIA_ARCHITECTURE.md
docs/AUDIO_CAPTURE_ARCHITECTURE.md
docs/RECORDING_ARCHITECTURE.md
docs/RECORDING_RECOVERY.md
docs/DATABASE_SCHEMA.md
docs/CONTROL_PROTOCOL.md
docs/SECURITY_DESIGN.md
docs/KNOWN_LIMITATIONS.md
```

Verify:

- Role-based initialization.
- Authenticated LAN connection.
- Secure pairing.
- Trusted-device management.
- Bidirectional video streaming.
- COM 1 audio streaming.
- Windows desktop integration.
- Fullscreen and detached viewers.
- Automatic authorized recording.
- Separate MP4 generation.
- SQLite recording metadata.
- Storage management.
- Recording recovery.
- Existing diagnostics.
- Existing Performance and Logs pages.
- Existing device configuration services.
- Existing update-check implementation.

Identify incomplete implementations, mock services, architectural inconsistencies and unresolved errors.

Resolve essential prerequisites before proceeding.

## 4. Technology stack

Preserve the existing stack.

| Layer                  | Technology                                 |
| ---------------------- | ------------------------------------------ |
| Desktop framework      | Tauri 2                                    |
| Frontend               | React + TypeScript                         |
| UI                     | Material UI                                |
| State management       | Zustand                                    |
| Native backend         | Rust                                       |
| Async runtime          | Tokio                                      |
| Windows APIs           | windows-rs                                 |
| System monitoring      | Windows performance APIs                   |
| Application monitoring | Native process metrics                     |
| GPU monitoring         | Supported Windows GPU performance counters |
| Logging                | tracing + tracing-appender                 |
| Metadata storage       | SQLite                                     |
| Preferences            | Versioned local JSON                       |
| Credential protection  | Windows DPAPI                              |
| Control communication  | Existing authenticated encrypted transport |
| Media transport        | Existing WebRTC implementation             |
| Updates                | Tauri Updater + GitHub Releases            |

Evaluate maintained libraries only where existing implementations are insufficient.

Do not introduce unnecessary monitoring agents, external services, cloud infrastructure or additional Node.js processes.

## 5. Phase 9 development roadmap

| Step | Feature                                |
| ---- | -------------------------------------- |
| 9.1  | Centralized management foundation      |
| 9.2  | Device information and health          |
| 9.3  | Local performance monitoring           |
| 9.4  | Remote performance monitoring          |
| 9.5  | Centralized performance dashboard      |
| 9.6  | Structured diagnostic logging          |
| 9.7  | Remote log synchronization             |
| 9.8  | Centralized device configuration       |
| 9.9  | Security hardening                     |
| 9.10 | Connection and media reliability       |
| 9.11 | Application performance optimization   |
| 9.12 | Update management and final validation |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Centralized management architecture

```text
COM 1 — Primary Client
          |
          ├── Connection Management
          ├── Screen Capture
          ├── Audio Capture
          ├── Incoming Video Viewer
          ├── Local Performance Collector
          ├── Local Diagnostic Logs
          └── Local Authorization Controls
                         |
                         |
             Authenticated LAN Connection
                         |
          ┌──────────────┴──────────────┐
          |                             |
     Media Transport              Control Transport
          |                             |
          |                       Device Information
          |                       Performance Metrics
          |                       Diagnostic Logs
          |                       Approved Configuration
          |                             |
          └──────────────┬──────────────┘
                         |
COM 2 — Management Console
          |
          ├── Dashboard
          ├── Connection
          ├── Media
          ├── Recordings
          ├── Performance
          ├── Logs
          └── Settings
```

Requirements:

- COM 2 remains the centralized management console.
- COM 1 remains the lightweight primary client.
- Both devices retain local diagnostic logs.
- COM 2 receives authorized diagnostic information from COM 1.
- COM 2 manages approved device configuration.
- All remote management remains restricted to DualConnect functionality.
- COM 1 retains control over its local permissions.
- No unrestricted remote system administration.
- No cloud infrastructure.

## 7. Phase 9.1 — Centralized management foundation

Implement a native management service using the existing authenticated control channel.

Responsibilities:

- Device information.
- Device health.
- Performance monitoring.
- Diagnostic log synchronization.
- Approved device configuration.
- Media statistics.
- Connection statistics.
- Management request lifecycle.
- Capability negotiation.

Requirements:

- Use strongly typed management requests.
- Use session-scoped authorization.
- Validate authenticated peer identity.
- Validate sender role.
- Validate management capabilities.
- Use bounded request queues.
- Use request timeouts.
- Support cancellation.
- Prevent duplicate requests.
- Maintain request correlation.
- Keep management communication independent from media transport.
- Prevent management traffic from delaying critical control messages.

Do not introduce a separate unrestricted remote management server.

## 8. Phase 9.2 — Device information

Implement actual local device information collection.

Suggested model:

```typescript
interface DeviceInformation {
  deviceId: string;
  deviceName: string;
  role: "COM1" | "COM2";
  appVersion: string;
  protocolVersion: string;
  osName: string;
  osVersion: string;
  osBuild: string;
  architecture: string;
  processorName: string;
  logicalProcessorCount: number;
  totalMemoryBytes: number;
  gpuNames: string[];
  hardwareEncodingSupported: boolean;
  hardwareDecodingSupported: boolean;
}
```

Requirements:

- Collect actual device information.
- Expose only necessary diagnostic information.
- Handle unavailable hardware information.
- Avoid collecting unnecessary hardware identifiers.
- Do not collect Windows product keys.
- Do not collect account credentials.
- Do not collect installed application inventories.
- Do not collect personal files.
- Do not collect unrelated system activity.

Remote device information requires an authenticated session and approved diagnostic-sharing scope.

## 9. Device health management

Implement actual device health status.

Monitor:

- Connection availability.
- Control-channel health.
- Media transport health.
- Outgoing video availability.
- Incoming video availability.
- Audio availability.
- Recording status.
- Storage availability.
- Hardware encoder availability.
- Recovery status.
- Last successful communication.

Suggested health states:

```typescript
type DeviceHealth = "healthy" | "degraded" | "interrupted" | "unavailable" | "unknown";
```

Requirements:

- Derive health from actual subsystem states.
- Display the reason for degraded health.
- Avoid presenting unavailable data as healthy.
- Preserve independent subsystem states.
- Do not disconnect the entire session because one noncritical subsystem fails.

## 10. Phase 9.3 — Local performance monitoring

Implement actual local performance collection on both devices.

### Application-level metrics

Collect where supported:

- DualConnect native process CPU usage.
- DualConnect native process working set.
- Native process private memory.
- Associated WebView2 process memory.
- Aggregate application process-tree CPU usage.
- Aggregate application process-tree working set.
- Aggregate application private memory.
- Application GPU usage.
- Process uptime.
- Active media pipeline count.

### Aggregate device metrics

Collect where supported:

- Total device CPU usage.
- Total physical memory.
- Used physical memory.
- Available physical memory.
- GPU utilization.
- GPU memory utilization.
- Disk activity.
- Available storage.
- Aggregate network throughput.

Requirements:

- Use supported Windows performance APIs.
- Calculate CPU usage from valid sampling intervals.
- Clearly distinguish application usage from total device usage.
- Clearly distinguish working set from private memory.
- Avoid double-counting shared process memory where practical.
- Document the limitations of aggregate working-set measurements.
- Identify associated WebView2 processes accurately.
- Display unavailable metrics as unavailable.
- Do not fabricate GPU measurements.
- Do not collect unrelated process names or application activity.

## 11. Performance collection model

Suggested model:

```typescript
interface PerformanceSnapshot {
  deviceId: string;
  collectedAt: string;

  application: {
    cpuPercent: number | null;
    nativeWorkingSetBytes: number | null;
    nativePrivateBytes: number | null;
    processTreeWorkingSetBytes: number | null;
    processTreePrivateBytes: number | null;
    gpuPercent: number | null;
    uptimeSeconds: number;
  };

  system: {
    cpuPercent: number | null;
    totalMemoryBytes: number | null;
    usedMemoryBytes: number | null;
    availableMemoryBytes: number | null;
    gpuPercent: number | null;
    gpuMemoryUsedBytes: number | null;
    availableStorageBytes: number | null;
  };
}
```

Adapt this model to existing service contracts.

Requirements:

- Include collection timestamps.
- Include device identifiers.
- Include measurement availability.
- Validate metric ranges.
- Handle unsupported counters.
- Handle counter initialization failures.
- Handle stale samples.
- Avoid retaining unnecessary historical metrics.

## 12. On-demand metrics collection

Approved collection behavior: On demand.

Default refresh interval: 3 seconds.

Requirements:

- Start detailed monitoring when the COM 2 Performance page becomes active.
- Request authorized COM 1 metrics only while required.
- Stop detailed monitoring when the Performance page closes.
- Stop unnecessary monitoring when the application is minimized.
- Stop remote monitoring when the session disconnects.
- Support manual refresh.
- Prevent duplicate monitoring subscriptions.
- Keep essential connection and storage safety checks independent.
- Do not continuously collect detailed CPU, RAM or GPU metrics in the background.

Suggested collection lifecycle:

```text
Performance Page Opened
          |
          v
Start Local Collection
          |
          v
Request Authorized Remote Collection
          |
          v
Refresh Every 3 Seconds
          |
          v
Page Closed / Session Ended
          |
          v
Stop Detailed Collection
```

## 13. Phase 9.4 — Remote performance monitoring

Implement authorized COM 1 performance monitoring from COM 2.

Requirements:

- Use the existing authenticated control channel.
- Require an approved diagnostic-sharing scope.
- Request structured performance snapshots.
- Support subscription-based collection.
- Support explicit subscription cancellation.
- Validate remote requests.
- Limit collection frequency.
- Limit concurrent subscriptions.
- Prevent unauthorized metric collection.
- Prevent unbounded metric history.
- Handle request timeouts.
- Handle stale remote data.
- Stop collection after disconnection.
- Stop collection after permission revocation.

COM 1 must not expose arbitrary process inspection or unrestricted system monitoring.

## 14. Media performance statistics

Collect actual media statistics where available.

### Video statistics

- Requested resolution.
- Effective resolution.
- Requested frame rate.
- Effective frame rate.
- Encoding bitrate.
- Receiving bitrate.
- Encoded frames.
- Decoded frames.
- Dropped frames.
- Encoder type.
- Decoder type.
- Hardware acceleration status.
- Keyframe information.

### Audio statistics

- Audio codec.
- Sample rate.
- Channel count.
- Audio bitrate.
- Packet loss.
- Jitter.
- Buffer underruns.
- Audio activity.

### Network statistics

- Round-trip time.
- Packet loss.
- Media throughput.
- Available bandwidth estimate.
- Reconnection count.
- Connection duration.

### Recording statistics

- Active recording pipelines.
- Recording duration.
- Bytes written.
- Recording queue utilization.
- Recording interruptions.
- Finalization status.
- Available storage.

Requirements:

- Reuse existing WebRTC statistics.
- Reuse native media statistics.
- Avoid duplicate measurement systems.
- Clearly identify measured versus estimated values.
- Do not treat network round-trip time as end-to-end video latency.

## 15. Phase 9.5 — COM 2 performance dashboard

Replace the existing mock Performance page with actual data.

Suggested interface:

```text
┌─────────────────────────────────────────────────────────────┐
│ Performance                         Live Monitoring ●       │
├─────────────────────────────┬───────────────────────────────┤
│ COM 1 — PRIMARY-PC          │ COM 2 — COMPANION-PC         │
│                             │                               │
│ Application CPU     12%     │ Application CPU      18%     │
│ Application RAM    185 MB   │ Application RAM     240 MB   │
│ Application GPU      8%     │ Application GPU      14%     │
│                             │                               │
│ System CPU          24%     │ System CPU           31%     │
│ System RAM          48%     │ System RAM           56%     │
│ System GPU          16%     │ System GPU           22%     │
├─────────────────────────────┴───────────────────────────────┤
│ CPU Usage                                                  │
│ [ Live COM 1 and COM 2 Chart ]                             │
│                                                            │
│ Memory Usage                                               │
│ [ Live COM 1 and COM 2 Chart ]                             │
├────────────────────────────────────────────────────────────┤
│ Video A       Video B       Audio        Recording         │
│ Resolution    Resolution    Bitrate      Disk Write        │
│ FPS           FPS           Jitter       Active Files      │
│ Bitrate       Bitrate       Packet Loss  Available Space   │
└─────────────────────────────────────────────────────────────┘
```

The displayed numbers are layout examples only.

Requirements:

- Display both devices side by side.
- Display application-level metrics.
- Display aggregate device metrics.
- Display actual media statistics.
- Display actual recording statistics.
- Display connection health.
- Display collection timestamps.
- Display unavailable and stale states.
- Support manual refresh.
- Support pause monitoring.
- Support resume monitoring.
- Preserve light and dark themes.
- Avoid heavy charting dependencies where existing components are sufficient.

## 16. Performance chart management

Implement lightweight live charts.

Suggested initial configuration:

- Refresh interval: 3 seconds.
- History window: 5 minutes.
- Maximum samples per metric: 100.

Requirements:

- Use bounded in-memory history.
- Remove old samples automatically.
- Avoid storing detailed performance history indefinitely.
- Avoid unnecessary chart animations.
- Avoid excessive React re-renders.
- Stop chart updates when the page is inactive.
- Handle missing samples correctly.
- Do not interpolate unavailable metrics as actual measurements.

Detailed performance history persistence is not required.

## 17. Phase 9.6 — Structured diagnostic logging

Implement or complete structured logging using the existing tracing infrastructure.

Suggested log model:

```typescript
interface DiagnosticLog {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceRole: "COM1" | "COM2";
  sessionId: string | null;
  severity: "DEBUG" | "INFO" | "WARN" | "ERROR";
  module: string;
  eventCode: string;
  message: string;
  metadata: Record<string, unknown>;
}
```

Requirements:

- Generate unique log identifiers.
- Use UTC timestamps internally.
- Include relevant session identifiers.
- Include module information.
- Include structured error codes.
- Include severity.
- Sanitize metadata.
- Limit individual log-entry size.
- Avoid excessive repetitive logs.
- Support configurable diagnostic verbosity.
- Use production-appropriate logging defaults.

Never include:

- Pairing codes.
- Authentication tokens.
- Private keys.
- Passwords.
- Raw video frames.
- Raw audio samples.
- Captured screen content.
- Personal document contents.
- Unrelated application activity.

## 18. Logging categories

Implement consistent module categories.

```text
Application
Connection
Discovery
Pairing
Authentication
Authorization
Security
ScreenCapture
WindowCapture
VideoEncoder
VideoDecoder
AudioCapture
AudioEncoder
AudioPlayback
WebRTC
Viewer
Recording
Storage
Database
Recovery
Performance
Configuration
WindowsIntegration
Updates
```

Requirements:

- Preserve existing error codes where possible.
- Use consistent event naming.
- Avoid logging the same failure repeatedly.
- Apply appropriate severity.
- Distinguish expected user actions from application errors.
- Preserve useful diagnostic context without exposing sensitive data.

## 19. Local log storage

Both devices retain their own local diagnostic logs.

Suggested storage:

```text
%LOCALAPPDATA%/DualConnect/
├── logs/
│   ├── dualconnect.2026-12-26.log
│   ├── dualconnect.2026-12-27.log
│   └── dualconnect.2026-12-28.log
├── preferences.json
├── database/
└── recovery/
```

Requirements:

- Use daily log rotation.
- Use asynchronous log writing.
- Preserve local logs during network interruptions.
- Apply the approved 30-day log retention policy.
- Restrict cleanup to managed diagnostic logs.
- Handle unavailable log directories.
- Handle storage errors.
- Avoid unbounded log-file growth.
- Do not apply diagnostic retention rules to recordings.

## 20. Phase 9.7 — Remote log synchronization

Implement centralized log synchronization from COM 1 to COM 2.

Approved synchronization strategy:

- Batch synchronization every 30 seconds.
- Immediate synchronization of critical errors.

```text
COM 1 Local Diagnostic Logs
              |
              v
Sanitized Log Batch
              |
              v
Authenticated Control Channel
              |
              v
COM 2 Remote Log Repository
              |
              v
Centralized Logs Page
```

Requirements:

- Synchronize only authorized DualConnect diagnostic logs.
- Use the authenticated encrypted control channel.
- Use bounded log batches.
- Use unique log identifiers.
- Support sequence tracking.
- Support acknowledgments.
- Support duplicate detection.
- Support retry.
- Preserve local logs when synchronization fails.
- Prevent unbounded synchronization queues.
- Stop synchronization after permission revocation.
- Stop synchronization after session disconnection.
- Preserve priority for critical control messages.

Immediate critical-error delivery must be rate-limited to prevent error flooding.

## 21. Log synchronization recovery

Handle:

- Temporary network interruption.
- COM 2 unavailable.
- Log batch transmission failure.
- Duplicate batch reception.
- Acknowledgment timeout.
- Log rotation.
- Application restart.
- Remote log database failure.

Requirements:

- Resume authorized synchronization after reconnection.
- Use acknowledged sequence checkpoints.
- Avoid retransmitting all historical logs unnecessarily.
- Preserve log ordering where practical.
- Preserve original device timestamps.
- Mark delayed log entries accurately.
- Display synchronization status.
- Display last successful synchronization time.

Do not automatically upload logs to external services.

## 22. Centralized log repository

Implement COM 2 storage for authorized synchronized logs.

Suggested SQLite tables:

```text
remote_diagnostic_logs
log_sync_checkpoints
```

Suggested metadata:

- Log identifier.
- Source device identifier.
- Source device role.
- Original timestamp.
- Received timestamp.
- Severity.
- Module.
- Event code.
- Sanitized message.
- Sanitized metadata.
- Session identifier.

Requirements:

- Use parameterized queries.
- Use transactions.
- Use appropriate indexes.
- Deduplicate by stable log identifier.
- Support paginated queries.
- Apply 30-day diagnostic retention.
- Handle corrupted metadata safely.
- Do not store raw media.
- Do not store authentication credentials.

Reuse the existing SQLite infrastructure.

## 23. COM 2 centralized Logs page

Replace mock logs with actual local and synchronized diagnostic logs.

Suggested interface:

```text
┌─────────────────────────────────────────────────────────────┐
│ Logs                                                        │
│                                                             │
│ Device: All ▼    Severity: All ▼    Module: All ▼           │
│ Search logs...                 [ Refresh ] [ Export ]       │
├─────────────────────────────────────────────────────────────┤
│ Time       Device  Level  Module       Message              │
│ 10:30:01   COM1    INFO   Connection   Session established  │
│ 10:30:03   COM1    INFO   Video        Encoder initialized  │
│ 10:30:04   COM2    INFO   Recording    Recording started    │
│ 10:35:10   COM1    WARN   Network      Connection degraded  │
│ 10:35:14   COM2    INFO   Recovery     Connection restored  │
├─────────────────────────────────────────────────────────────┤
│ Last synchronized: 10:35:30                                 │
│ [ Previous ]                 Page 1 of 10          [ Next ] │
└─────────────────────────────────────────────────────────────┘
```

Implement:

- COM 1 logs.
- COM 2 logs.
- Combined log view.
- Device filter.
- Severity filter.
- Module filter.
- Session filter.
- Date-range filter.
- Search.
- Sorting.
- Pagination.
- Log details.
- Copy selected log.
- Export selected logs.
- Export filtered logs.
- Synchronization status.

Use actual log records.

Do not display example logs as real application activity.

## 24. Diagnostic export

Implement manual diagnostic export.

Supported formats:

- JSON.
- CSV.
- Plain text.

Requirements:

- Allow exporting selected logs.
- Allow exporting filtered logs.
- Allow exporting device information.
- Allow exporting current performance snapshots.
- Allow exporting relevant connection diagnostics.
- Allow the user to select an export destination.
- Sanitize exported information.
- Validate destination permissions.
- Prevent accidental overwrites.
- Display export success or failure.

Do not automatically upload crash reports or diagnostic exports.

Do not include recordings or captured media in diagnostic bundles.

## 25. Phase 9.8 — Centralized device configuration

Implement approved device configuration management from COM 2.

Configuration categories:

| Category         | Management scope                  |
| ---------------- | --------------------------------- |
| Video quality    | Supported stream configuration    |
| Frame rate       | Supported stream configuration    |
| Bitrate          | Supported encoder configuration   |
| Adaptive quality | Supported media preference        |
| Audio quality    | Supported audio configuration     |
| Diagnostics      | Approved logging preferences      |
| Monitoring       | Approved diagnostic collection    |
| Connection       | Supported DualConnect preferences |

Requirements:

- COM 2 can request supported configuration changes.
- COM 1 validates requested changes.
- COM 1 approves configuration changes where required.
- Persist approved device preferences.
- Display requested and effective values.
- Reject unsupported configurations.
- Preserve existing settings.
- Preserve local authorization.
- Do not expose arbitrary operating-system settings.

## 26. Configuration authorization model

Classify configuration changes.

### Previously approved non-sensitive settings

Examples:

- Video bitrate.
- Supported frame rate.
- Adaptive quality.
- Supported resolution.
- Approved diagnostic refresh interval.

These may be applied within the explicitly approved configuration scope.

### Changes requiring fresh local authorization

Examples:

- Screen capture source.
- Audio capture source.
- Recording permission.
- Diagnostic-sharing permission expansion.
- Device trust changes.
- Changes that broaden the scope of shared information.

Requirements:

- Require local approval when permission scope changes.
- Display the requesting device.
- Display requested configuration values.
- Display the expected effect.
- Support approval and rejection.
- Support revocation.
- Never treat approved configuration access as unrestricted system access.

## 27. Configuration request lifecycle

```text
COM 2 Configuration Request
              |
              v
Authenticated Control Channel
              |
              v
COM 1 Request Validation
              |
              v
Authorization Check
              |
       ┌──────┴──────┐
       |             |
   Approved       Rejected
       |             |
       v             v
Apply Setting    Return Reason
       |
       v
Persist Approved Preference
       |
       v
Return Effective Configuration
```

Suggested model:

```typescript
interface ConfigurationRequest {
  requestId: string;
  sessionId: string;
  targetDeviceId: string;
  configurationVersion: number;
  category: string;
  changes: Record<string, unknown>;
}

interface ConfigurationResponse {
  requestId: string;
  status: "pending-approval" | "applied" | "rejected" | "failed";
  effectiveConfiguration?: Record<string, unknown>;
  reason?: string;
}
```

Use allowlisted, strongly typed configuration fields in the actual implementation.

Do not implement arbitrary key-value execution or unrestricted configuration mutation.

## 28. COM 2 device configuration interface

Implement centralized device settings.

```text
┌──────────────────────────────────────────────────────────┐
│ Device Configuration                                     │
├──────────────────────────────────────────────────────────┤
│ Target Device: COM 1 — PRIMARY-PC                         │
│ Connection: Connected                                    │
│ Configuration Access: Approved                           │
│                                                          │
│ Video Resolution       [ 1080p ▼ ]                       │
│ Frame Rate             [ 30 FPS ▼ ]                      │
│ Adaptive Quality       [ Enabled ]                       │
│ Audio Quality          [ Balanced ▼ ]                    │
│ Diagnostic Level       [ INFO ▼ ]                        │
│                                                          │
│ Status: Configuration synchronized                       │
│                                                          │
│ [ Refresh ]                [ Cancel ] [ Apply Changes ]  │
└──────────────────────────────────────────────────────────┘
```

Requirements:

- Display actual remote configuration.
- Display pending changes.
- Display approval requirements.
- Display rejected changes.
- Display effective configuration.
- Preserve Save and Cancel behavior.
- Prevent conflicting simultaneous configuration requests.
- Handle configuration version conflicts.
- Handle disconnection during configuration updates.

## 29. COM 1 lightweight client integration

Preserve the minimal COM 1 interface.

```text
┌────────────────────────────────────────────────────────┐
│ DualConnect      COM 1       Connected                 │
├────────────────────────────────────────────────────────┤
│                                                        │
│                Connected to COM 2                      │
│                                                        │
│ Screen Sharing          Active                         │
│ Audio Sharing           Active                         │
│ Recording on COM 2      ● REC                          │
│ Incoming Window        Available                      │
│ Device Health           Healthy                        │
│                                                        │
│              [ Open COM 2 Viewer ]                     │
│              [ Stop My Recording ]                    │
│              [ Stop All Sharing ]                      │
│                   [ Disconnect ]                      │
│                                                        │
└────────────────────────────────────────────────────────┘
```

Requirements:

- No management sidebar.
- No advanced performance dashboard.
- No centralized log viewer.
- No recording library.
- No recording engine.
- No recording database initialization.
- Provide essential local permissions.
- Provide configuration approval dialogs.
- Provide diagnostic-sharing permission controls.
- Preserve visible screen, audio and recording indicators.
- Preserve accessible stop and disconnect controls.

## 30. Management control protocol

Extend the existing authenticated control protocol.

Suggested message categories:

```text
DeviceInformationRequest
DeviceInformationResponse
DeviceHealthChanged

PerformanceSubscriptionRequest
PerformanceSubscriptionAccepted
PerformanceSubscriptionRejected
PerformanceSnapshot
PerformanceSubscriptionStopped

DiagnosticSharingRequest
DiagnosticSharingResponse
DiagnosticSharingRevoked
DiagnosticLogBatch
DiagnosticLogAcknowledgment
CriticalDiagnosticEvent

ConfigurationRequest
ConfigurationApprovalRequired
ConfigurationResponse
ConfigurationChanged
ConfigurationRejected

ManagementError
```

Requirements:

- Include session identifiers.
- Include request identifiers.
- Validate authenticated peer identity.
- Validate sender role.
- Validate authorization scope.
- Validate protocol versions.
- Validate payload size.
- Validate field types.
- Reject malformed messages.
- Reject unauthorized requests.
- Reject expired sessions.
- Prevent duplicate processing.
- Apply rate limits.
- Preserve critical control-channel responsiveness.

## 31. Phase 9.9 — Security hardening

Perform a focused security review of all existing subsystems.

Review:

- Device identity.
- Pairing.
- Trusted-device storage.
- TLS authentication.
- WebRTC encryption.
- Signaling.
- Session authorization.
- Screen capture.
- Audio capture.
- Recording authorization.
- Management requests.
- Remote diagnostics.
- Configuration changes.
- Local filesystem access.
- SQLite operations.
- Native IPC.
- Application updates.
- Dependency security.

Fix identified implementation vulnerabilities.

Do not weaken security to improve performance or compatibility.

## 32. Device identity and trusted-device security

Requirements:

- Preserve persistent cryptographic device identity.
- Protect private keys using Windows-supported credential protection.
- Verify trusted-device identity during reconnection.
- Reject unexpected identity changes.
- Require explicit approval for new trusted devices.
- Support trusted-device revocation.
- Disconnect revoked devices.
- Clear associated session permissions.
- Prevent automatic reconnection to revoked devices.
- Prevent sensitive credentials from entering logs.
- Do not expose private keys through frontend IPC.

## 33. Pairing security

Verify and strengthen:

- Cryptographically secure pairing-code generation.
- Six-digit pairing codes.
- Five-minute code expiration.
- Maximum five failed attempts per code.
- Cross-connection rate limiting.
- Single-use pairing codes.
- Explicit COM 1 approval.
- Pairing replay protection.
- Authenticated peer identity binding.
- Secure pairing-state cleanup.

Do not implement custom cryptographic algorithms.

Do not disable certificate verification.

Do not accept arbitrary self-signed certificates without the established identity verification mechanism.

## 34. Session authorization security

Verify independent permissions for:

- COM 1 screen sharing.
- COM 1 audio sharing.
- COM 2 application window sharing.
- COM 1 screen recording.
- COM 1 audio recording.
- COM 2 window recording.
- Remote diagnostic sharing.
- Remote performance monitoring.
- Approved device configuration.

Requirements:

- Default sensitive permissions to denied.
- Scope permissions to the authenticated session.
- Enforce permissions in native Rust services.
- Do not rely solely on frontend state.
- Support immediate revocation.
- Clear session permissions after disconnection.
- Do not restore active permissions after application restart.
- Prevent permission escalation.
- Reject unauthorized requests.

Historical authorization metadata must never be treated as active consent.

## 35. Native IPC security

Review all Tauri commands and capabilities.

Requirements:

- Apply least-privilege permissions.
- Validate command arguments.
- Validate role restrictions.
- Validate session identifiers.
- Validate resource ownership.
- Validate file paths.
- Limit input sizes.
- Return structured errors.
- Sanitize error messages.
- Prevent arbitrary shell execution.
- Prevent unrestricted filesystem access.
- Prevent unrestricted network operations.
- Prevent unrestricted Windows API access.
- Preserve a restrictive Content Security Policy.
- Review unnecessary plugins and permissions.
- Remove unused capabilities.

Do not disable CSP or other application security controls to resolve implementation errors.

## 36. Filesystem and recording security

Requirements:

- Restrict recording operations to managed recording directories.
- Restrict log operations to managed diagnostic directories.
- Validate export destinations.
- Prevent path traversal.
- Prevent unsafe symbolic-link and junction traversal.
- Prevent accidental overwrites.
- Prevent deletion of unrelated files.
- Protect local recordings with appropriate Windows filesystem permissions.
- Protect database files.
- Preserve recording authorization boundaries.
- Preserve recovery data until successful finalization.
- Prevent unauthorized recording access through remote management commands.

Do not claim encryption at rest unless it is implemented and verified.

## 37. Dependency security

Review existing frontend and Rust dependencies.

Requirements:

- Identify unused dependencies.
- Identify known security advisories.
- Identify outdated dependencies requiring security fixes.
- Review dependency licenses.
- Remove unnecessary dependencies where safe.
- Apply compatible security updates.
- Preserve lockfiles.
- Avoid unnecessary major-version upgrades.
- Run relevant tests after dependency changes.

Use available package auditing tools.

Document unresolved advisories and their actual relevance.

Do not claim the application is vulnerability-free based only on automated scans.

## 38. Windows network security

Requirements:

- Preserve LAN-only communication.
- Restrict listeners to intended local interfaces where practical.
- Use authenticated encrypted communication.
- Review Windows firewall requirements.
- Prefer narrowly scoped private-network firewall rules.
- Require approval before changing firewall settings.
- Do not disable Windows Firewall.
- Do not disable antivirus.
- Do not disable Smart App Control.
- Do not automatically configure router port forwarding.
- Do not use UPnP to expose services publicly.
- Do not introduce external relay infrastructure.

Provide actionable troubleshooting information when local network policies prevent communication.

## 39. Phase 9.10 — Connection and media reliability

Review and improve the existing recovery architecture.

Handle:

- Network adapter changes.
- IP address changes.
- Temporary network interruption.
- Control-channel failure.
- Media transport failure.
- Graphics device loss.
- Audio endpoint changes.
- Recording interruptions.
- Storage failures.
- Application sleep and wake.
- Windows session lock.
- Viewer initialization failure.

Requirements:

- Preserve the existing 60-second reconnection timeout.
- Revalidate authenticated peer identity.
- Revalidate each affected authorization.
- Recover healthy subsystems independently.
- Avoid duplicate initialization.
- Avoid infinite retry loops.
- Preserve valid recording segments.
- Preserve local diagnostic logs.
- Display accurate recovery status.
- Stop recovery after intentional disconnection.
- Stop recovery after authorization revocation.

## 40. Failure isolation

Implement or verify subsystem failure isolation.

| Failure                      | Expected behavior                            |
| ---------------------------- | -------------------------------------------- |
| COM 1 video capture fails    | Preserve healthy audio and COM 2 video       |
| COM 2 window capture fails   | Preserve healthy COM 1 video and audio       |
| Audio capture fails          | Preserve healthy video streams               |
| Viewer fails                 | Preserve authorized recording where possible |
| Recording fails              | Preserve healthy live streaming              |
| Disk space becomes low       | Finalize affected recordings safely          |
| Log synchronization fails    | Preserve local logs                          |
| Performance collection fails | Display unavailable metrics                  |
| Configuration request fails  | Preserve previous valid configuration        |
| Update check fails           | Preserve normal application functionality    |
| Authentication fails         | Reject the affected connection               |
| Authorization revoked        | Stop the affected activity                   |
| Control session terminates   | Stop affected media and finalize recordings  |

Do not allow noncritical management failures to terminate the entire application unnecessarily.

## 41. Phase 9.11 — Application performance optimization

Optimize the existing implementation based on actual measurements.

Focus areas:

- Application startup.
- Native process memory.
- WebView2 process memory.
- Frontend bundle size.
- Role-based initialization.
- React rendering.
- Video capture.
- GPU frame processing.
- Video encoding.
- Video decoding.
- Audio processing.
- WebRTC transport.
- Recording.
- SQLite queries.
- Diagnostic logging.
- Management traffic.
- Resource cleanup.

Preserve all existing functionality and security requirements.

Do not remove essential features merely to reduce measured resource usage.

## 42. COM 1 optimization

COM 1 must remain lightweight.

Requirements:

- Load only COM 1-specific frontend modules.
- Do not initialize COM 2 management pages.
- Do not initialize the recording engine.
- Do not initialize recording-library databases.
- Initialize screen capture only when authorized.
- Initialize audio capture only when authorized.
- Initialize incoming video decoding only when required.
- Avoid unnecessary preview rendering.
- Avoid unnecessary WebView instances.
- Avoid unnecessary performance polling.
- Use bounded media queues.
- Prefer hardware video encoding.
- Prefer GPU-resident frame processing.
- Release inactive media resources.
- Keep diagnostic logging lightweight.

Verify that COM 1 performs no recording-specific processing or file writing.

## 43. COM 2 optimization

Requirements:

- Lazy-load management pages.
- Initialize recording only when authorized.
- Reuse encoded video for recording where compatible.
- Avoid duplicate video decoders.
- Avoid duplicate video encoders.
- Avoid unnecessary audio transcoding.
- Use asynchronous recording writes.
- Use bounded recording queues.
- Use paginated SQLite queries.
- Use indexed log queries.
- Avoid continuous storage scans.
- Avoid unnecessary thumbnail generation.
- Limit performance chart history.
- Stop inactive dashboard subscriptions.
- Avoid unnecessary React re-renders.

Preserve simultaneous streaming and recording functionality.

## 44. Frontend optimization

Review:

- Bundle composition.
- Route-level code splitting.
- Role-based lazy loading.
- Material UI imports.
- Icon imports.
- Unused dependencies.
- Zustand store subscriptions.
- React component rendering.
- Theme creation.
- Event listener lifecycle.
- Chart rendering.
- Large recording lists.
- Large diagnostic log lists.

Requirements:

- Avoid loading COM 2 management features on COM 1.
- Avoid unnecessary shared-state updates.
- Use memoization where measurement demonstrates benefit.
- Use stable component keys.
- Use pagination or virtualization for large lists.
- Dispose subscriptions.
- Remove unused code.
- Preserve accessibility.
- Preserve light and dark themes.

Do not introduce premature or unnecessary optimization complexity.

## 45. Native Rust optimization

Review:

- Task lifecycle.
- Thread usage.
- Async cancellation.
- Frame allocations.
- Audio buffer allocations.
- Media queue sizes.
- Lock contention.
- Serialization.
- File writing.
- Database access.
- Native handle ownership.
- Graphics resource lifetime.

Requirements:

- Avoid unnecessary allocations.
- Avoid unnecessary memory copies.
- Avoid blocking async executor threads.
- Use bounded channels.
- Avoid unbounded task creation.
- Avoid excessive serialization.
- Reuse compatible buffers.
- Release native handles.
- Preserve structured error handling.
- Preserve memory safety.
- Avoid unnecessary unsafe code.

Do not use forced working-set trimming or artificial memory manipulation to improve benchmark numbers.

## 46. Media pipeline optimization

Requirements:

- Prefer hardware encoding where supported.
- Prefer hardware decoding where supported.
- Prefer GPU-resident frame processing.
- Minimize GPU-to-CPU copies.
- Reuse graphics textures.
- Avoid duplicate capture pipelines.
- Avoid duplicate video encoding.
- Avoid duplicate playback.
- Drop stale video frames.
- Preserve valid audio timing.
- Use bounded audio queues.
- Reuse existing WebRTC congestion control.
- Preserve recording compatibility.
- Preserve authorized media consumers.
- Avoid unnecessary stream renegotiation.

Validate actual hardware acceleration rather than relying solely on capability detection.

## 47. Performance engineering targets

Preserve the existing project targets.

| Metric                        | Target                                                          |
| ----------------------------- | --------------------------------------------------------------- |
| Startup time                  | ≤2 seconds                                                      |
| Idle CPU usage                | ≤1%                                                             |
| Native idle working set       | ≤50 MB                                                          |
| Total idle application memory | ≤150 MB original target                                         |
| Default video quality         | 1080p / 30 FPS                                                  |
| LAN end-to-end media latency  | ≤150 ms                                                         |
| Active application CPU        | ≤20% with hardware acceleration, subject to hardware capability |
| Installer size                | ≤15 MB excluding external runtime                               |
| Continuous operation          | 8 hours                                                         |
| Log synchronization interval  | 30 seconds                                                      |
| Reconnection timeout          | 60 seconds                                                      |
| Minimum recording free space  | 2 GB                                                            |

Requirements:

- Treat these as engineering targets, not verified results.
- Define measurement units and methodology.
- Distinguish native memory from WebView2 memory.
- Distinguish working set from private committed memory.
- Distinguish application usage from aggregate device usage.
- Measure COM 1 and COM 2 separately.
- Document hardware-dependent limitations.
- Do not silently revise existing targets.

The original 150 MB total idle memory target remains unresolved unless actual measurements demonstrate compliance or the user explicitly approves a revised target.

## 48. Targeted performance validation

Phase 9 is the designated optimization phase.

Perform focused measurements to identify and resolve actual bottlenecks.

Measure representative scenarios:

| Scenario                     | Measurements                       |
| ---------------------------- | ---------------------------------- |
| Application startup          | Time to usable interface           |
| COM 1 idle                   | CPU and memory                     |
| COM 2 idle                   | CPU and memory                     |
| Connected without media      | Connection overhead                |
| COM 1 screen streaming       | CPU, GPU, memory, FPS and bitrate  |
| Bidirectional streaming      | Both device resource usage         |
| Video and audio streaming    | Media resource usage               |
| Streaming and recording      | CPU, GPU, memory and disk activity |
| Performance dashboard active | Monitoring overhead                |
| Log synchronization active   | Management overhead                |
| Viewer closed                | Resource release                   |
| Session disconnected         | Resource cleanup                   |

Requirements:

- Use comparable release configurations.
- Record actual hardware and Windows versions.
- Use representative authorized test media.
- Measure before and after significant optimizations.
- Investigate meaningful regressions.
- Avoid unnecessary repeated benchmarking.
- Avoid mandatory 30-second, 1-minute, 5-minute and 15-minute sampling schedules.
- Avoid extended soak tests during intermediate implementation.
- Defer comprehensive eight-hour endurance testing to Phase 10.

Do not fabricate performance results.

## 49. Memory optimization investigation

Investigate the unresolved total-memory target.

Measure separately:

- Native DualConnect process working set.
- Native private memory.
- Associated WebView2 browser process.
- Associated WebView2 renderer processes.
- Associated WebView2 GPU process.
- Associated WebView2 utility processes.
- Aggregate application private memory.
- Aggregate process-tree working set.

Requirements:

- Compare against the existing Phase 2 baseline where comparable.
- Identify application-controlled memory allocations.
- Identify runtime-related memory overhead.
- Review unnecessary WebView instances.
- Review route-level initialization.
- Review inactive viewer resources.
- Review event listener retention.
- Review recording and media buffer sizes.
- Review resource release after disconnect.

If the original memory target cannot be achieved with the current architecture:

- Document measured results.
- Explain the technical limitation.
- Document optimization attempts.
- Propose realistic alternatives.
- Explain architectural trade-offs.
- Request explicit approval before revising the target or replacing the existing desktop framework.

## 50. Phase 9.12 — Update management

Implement or complete secure application update checking.

Preferred implementation:

- Tauri Updater.
- GitHub Releases.
- Signed update artifacts.

Requirements:

- Check for updates once per application launch.
- Check only when internet access is available.
- Use asynchronous update checking.
- Do not block application startup.
- Display current application version.
- Display available update version.
- Display update information.
- Support manual update checking.
- Require user approval before downloading or installing updates.
- Do not restart during an active session.
- Do not interrupt active recordings.
- Verify update signatures.
- Reject invalid update signatures.
- Handle unavailable update servers.
- Preserve normal offline LAN functionality.

If signed update infrastructure is not configured, report the feature as unavailable rather than accepting unsigned updates.

Do not publish a production release during Phase 9.

## 51. About and application information

Complete the existing About page.

Display:

- Application name.
- Application version.
- Build information.
- Protocol version.
- Windows compatibility.
- MIT license.
- GitHub repository link.
- Update status.
- Supported media capabilities.
- Hardware acceleration availability.

Use actual application metadata.

Do not display fabricated version or build information.

## 52. Native IPC integration

Suggested commands:

```text
get_local_device_information
get_remote_device_information
get_device_health

get_local_performance_snapshot
start_performance_monitoring
stop_performance_monitoring
get_remote_performance_snapshot
get_media_statistics

get_diagnostic_logs
get_remote_diagnostic_logs
get_log_sync_status
request_diagnostic_sharing
revoke_diagnostic_sharing
export_diagnostic_logs

get_device_configuration
request_device_configuration_change
approve_device_configuration_change
reject_device_configuration_change

get_security_status
get_trusted_devices
forget_trusted_device

check_for_updates
get_update_status
```

Suggested native events:

```text
device-health-changed
performance-monitoring-started
performance-snapshot-updated
remote-performance-updated
performance-monitoring-stopped

diagnostic-log-received
log-sync-started
log-sync-completed
log-sync-failed
critical-diagnostic-event

configuration-requested
configuration-approved
configuration-rejected
configuration-applied

security-status-changed
trusted-device-revoked

update-check-started
update-available
update-check-completed
update-check-failed
```

Requirements:

- Implement only necessary commands and events.
- Reuse existing contracts where possible.
- Validate all inputs.
- Keep Rust authoritative.
- Use event-driven updates.
- Preserve least-privilege capabilities.
- Dispose frontend subscriptions.
- Avoid unnecessary polling.
- Do not expose unrestricted native functionality.

## 53. Mock service replacement

Replace remaining relevant mock services.

```text
ConnectionService       → Actual Native Implementation
ScreenCaptureService    → Actual Native Implementation
WindowCaptureService    → Actual Native Implementation
AudioCaptureService     → Actual Native Implementation
BidirectionalMedia      → Actual Native Implementation
WindowService           → Actual Native Implementation
RecordingService        → Actual Native Implementation
RecordingStorageService → Actual Native Implementation
RecordingLibraryService → Actual Native Implementation
RecordingRecoveryService→ Actual Native Implementation

DeviceManagementService → Actual Native Implementation
PerformanceService      → Actual Native Implementation
RemoteMetricsService    → Actual Native Implementation
DiagnosticLogService    → Actual Native Implementation
RemoteLogService        → Actual Native Implementation
ConfigurationService    → Actual Native Implementation
SecurityService         → Actual Native Implementation
UpdateService           → Actual Secure Implementation
```

Preserve deterministic mocks for automated tests.

Remove simulated production data.

Unsupported or unimplemented functionality must be clearly marked unavailable.

## 54. COM 2 final dashboard integration

Complete the centralized management dashboard.

```text
┌──────────────────────────────────────────────────────────────┐
│ DualConnect — Management Console               Connected ●  │
├──────────────┬───────────────────────────────────────────────┤
│ Dashboard    │ COM 1 Device             COM 2 Device        │
│ Connection   │ PRIMARY-PC               COMPANION-PC        │
│ Media        │ Healthy                  Healthy             │
│ Recordings   ├───────────────────────────────────────────────┤
│ Performance  │ Incoming Screen          Outgoing Window     │
│ Logs         │ [ Live Video ]           [ Live Preview ]    │
│ Settings     ├───────────────────────────────────────────────┤
│              │ Audio Status             Recording Status    │
│              │ Active                   ● Recording         │
│              ├───────────────────────────────────────────────┤
│              │ Storage                  Connection Health   │
│              │ 128 GB Available         Healthy             │
│              ├───────────────────────────────────────────────┤
│              │ Recent Diagnostics                           │
│              │ Actual application events                    │
└──────────────┴───────────────────────────────────────────────┘
```

Requirements:

- Display actual device health.
- Display actual connection state.
- Display actual media state.
- Display actual recording state.
- Display actual storage information.
- Display recent authorized diagnostic events.
- Provide quick access to management pages.
- Avoid continuous detailed performance collection on the dashboard.
- Preserve lightweight rendering.
- Preserve accessible controls.

## 55. Final settings integration

Complete the existing Settings sections:

```text
General
Appearance
Connection
Display and Media
Audio
Recording and Storage
Device Configuration
Privacy and Security
Notifications
Keyboard Shortcuts
Developer Diagnostics
About
```

Requirements:

- Preserve manual Save and Cancel behavior.
- Validate configuration values.
- Persist approved preferences.
- Support safe schema migrations.
- Display pending configuration changes.
- Preserve existing recordings and logs when resetting preferences.
- Require confirmation before destructive actions.
- Preserve local permission boundaries.
- Display actual security and capability information.
- Remove remaining simulated settings behavior.

## 56. Suggested project organization

Adapt the existing Cargo workspace.

```text
crates/
├── core/
├── connection/
│   └── src/
│       ├── protocol/
│       ├── management/
│       ├── configuration/
│       └── recovery/
├── diagnostics/
│   └── src/
│       ├── performance/
│       ├── process_metrics/
│       ├── system_metrics/
│       ├── media_metrics/
│       ├── logging/
│       ├── synchronization/
│       └── export/
├── security/
│   └── src/
│       ├── identity/
│       ├── authorization/
│       ├── trust/
│       ├── validation/
│       └── credentials/
├── storage/
│   └── src/
│       ├── database/
│       ├── migrations/
│       ├── log_repository/
│       └── preferences/
├── screen/
├── audio/
├── media/
├── recording/
└── windows-native/
```

Frontend:

```text
src/
├── features/
│   ├── primary-client/
│   ├── management-console/
│   ├── connection/
│   ├── media/
│   ├── viewer/
│   ├── recording/
│   ├── performance/
│   │   ├── PerformanceDashboard.tsx
│   │   ├── DeviceMetricsCard.tsx
│   │   ├── PerformanceCharts.tsx
│   │   └── MediaStatistics.tsx
│   ├── logs/
│   │   ├── CentralizedLogs.tsx
│   │   ├── LogFilters.tsx
│   │   ├── LogDetails.tsx
│   │   └── LogExport.tsx
│   ├── settings/
│   │   ├── DeviceConfiguration.tsx
│   │   ├── SecuritySettings.tsx
│   │   └── DiagnosticsSettings.tsx
│   └── updates/
├── services/
│   ├── contracts/
│   ├── ipc/
│   └── mocks/
├── stores/
└── types/
```

Reuse existing files and naming conventions.

Do not unnecessarily restructure the project.

## 57. Security and privacy requirements

Mandatory:

- Authenticated encrypted device communication.
- Encrypted media transport.
- Explicit local capture authorization.
- Explicit recording authorization.
- Approved diagnostic-sharing scope.
- Approved remote configuration scope.
- Visible sharing indicators.
- Visible recording indicators.
- Accessible local stop controls.
- Independent permission revocation.
- Restricted native IPC.
- Restricted filesystem access.
- Sanitized diagnostic logs.
- Secure credential storage.
- Signed application updates.
- No hidden capture.
- No hidden recording.
- No application concealment.
- No screen-sharing exclusion.
- No meeting-platform detection bypass.
- No remote keyboard control.
- No remote mouse control.
- No unrestricted remote administration.
- No arbitrary command execution.
- No unauthorized process inspection.
- No cloud uploads.
- No automatic external diagnostic reporting.

COM 2 must never override COM 1 local permissions.

## 58. Resource management

Release:

- Performance monitoring subscriptions.
- Remote metric subscriptions.
- Native performance counter handles.
- Log synchronization tasks.
- Log batch queues.
- Configuration requests.
- Database transactions.
- Update-check tasks.
- Event subscriptions.
- Timers.
- Canceled management operations.
- Inactive media resources.

Requirements:

- Avoid orphaned tasks.
- Avoid duplicate subscriptions.
- Avoid unbounded management queues.
- Avoid unbounded performance history.
- Avoid unnecessary database polling.
- Avoid unnecessary log synchronization.
- Stop management operations after disconnection.
- Stop affected operations after permission revocation.
- Release all resources during application exit.

## 59. Feature-first development validation

During intermediate implementation:

- Implement required features.
- Run TypeScript validation.
- Run ESLint.
- Run relevant frontend tests.
- Run Rust compilation.
- Run relevant Rust tests.
- Perform basic desktop functionality checks.
- Fix implementation errors.
- Commit completed features.

Do not perform:

- Repeated installer generation.
- Mandatory idle sampling schedules.
- Repeated full-system benchmarking after every feature.
- Extended intermediate soak testing.
- Unnecessary screenshot generation.
- Extensive intermediate documentation.

Perform targeted optimization measurements during the dedicated Phase 9 optimization step.

Defer comprehensive production validation to Phase 10.

## 60. Automated tests

Add relevant tests covering:

- Device information collection.
- Unsupported hardware metrics.
- CPU metric calculations.
- Performance subscription lifecycle.
- Remote monitoring authorization.
- Monitoring cancellation.
- Stale metric handling.
- Bounded metric history.
- Diagnostic log sanitization.
- Log rotation.
- Log retention.
- Log batch creation.
- Log deduplication.
- Log acknowledgment.
- Log synchronization recovery.
- Critical-error rate limiting.
- Configuration validation.
- Configuration approval.
- Configuration rejection.
- Configuration version conflicts.
- Unauthorized management requests.
- Session authorization enforcement.
- Trusted-device revocation.
- Invalid protocol messages.
- Oversized payload rejection.
- Filesystem path validation.
- Resource cleanup.
- Update signature verification.
- Existing media and recording regression behavior.

Preserve existing frontend and Rust tests.

Use deterministic mocks and temporary directories where appropriate.

## 61. Actual functional validation

Use two authorized Windows computers connected to the same LAN where available.

### Scenario A — Remote performance monitoring

1. Launch COM 1 and COM 2.
2. Establish the authenticated connection.
3. Approve diagnostic sharing.
4. Open COM 2 Performance page.
5. Verify actual COM 1 metrics.
6. Verify actual COM 2 metrics.
7. Start authorized video streaming.
8. Verify media statistics.
9. Start authorized audio streaming.
10. Verify audio statistics.
11. Start authorized recording.
12. Verify recording statistics.
13. Close the Performance page.
14. Verify detailed monitoring stops.

### Scenario B — Centralized logs

1. Establish an authenticated session.
2. Approve diagnostic log sharing.
3. Generate normal application events on COM 1.
4. Verify local log creation.
5. Verify batch synchronization within the configured interval.
6. Generate a controlled critical diagnostic event.
7. Verify prioritized synchronization.
8. Verify COM 2 combined log view.
9. Verify filtering and search.
10. Verify diagnostic export.
11. Interrupt the network.
12. Verify local logs remain available.
13. Reconnect.
14. Verify authorized synchronization resumes without duplicate entries.

### Scenario C — Device configuration

1. Open COM 2 Device Configuration.
2. Retrieve actual COM 1 configuration.
3. Request a supported video quality change.
4. Verify authorization validation.
5. Verify effective configuration.
6. Request an unsupported value.
7. Verify rejection.
8. Request a change requiring fresh local authorization.
9. Verify COM 1 approval dialog.
10. Reject the request.
11. Verify existing configuration remains unchanged.

### Scenario D — Security validation

- Verify unauthorized management requests are rejected.
- Verify expired session requests are rejected.
- Verify malformed messages are rejected.
- Verify oversized payloads are rejected.
- Verify revoked trusted devices cannot reconnect automatically.
- Verify recording revocation stops recording.
- Verify diagnostic-sharing revocation stops synchronization.
- Verify monitoring revocation stops collection.
- Verify sensitive values do not appear in logs.
- Verify filesystem operations remain scoped.

### Scenario E — Complete application workflow

1. Establish an authenticated connection.
2. Start authorized COM 1 screen sharing.
3. Start authorized COM 1 audio sharing.
4. Start authorized COM 2 application window sharing.
5. Open COM 1 fullscreen viewer.
6. Approve recording.
7. Verify both recording pipelines.
8. Open COM 2 Performance page.
9. Verify actual device and media statistics.
10. Open centralized Logs page.
11. Verify actual synchronized logs.
12. Apply an approved quality configuration.
13. Interrupt and restore the network.
14. Verify authorized recovery.
15. Stop recording.
16. Verify finalized MP4 files.
17. Disconnect.
18. Verify media and management resource cleanup.

Do not claim physical two-device validation if only localhost testing was performed.

## 62. Final quality checks

Execute existing script equivalents:

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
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

Additionally:

- Run available dependency security checks.
- Perform a basic native desktop run.
- Verify actual centralized management functionality.
- Verify existing media functionality.
- Verify actual recording playback.
- Verify resource cleanup.
- Verify targeted performance measurements.

Record actual results and unresolved failures.

## 63. Documentation

Create or update only necessary documentation:

```text
docs/
├── PHASE_9_REPORT.md
├── PHASE_9_PERFORMANCE_REPORT.md
├── PHASE_9_SECURITY_REPORT.md
├── PHASE_10_READINESS.md
├── DEVICE_MANAGEMENT_ARCHITECTURE.md
├── PERFORMANCE_MONITORING.md
├── LOG_SYNCHRONIZATION.md
├── DEVICE_CONFIGURATION.md
├── CONTROL_PROTOCOL.md
├── SECURITY_DESIGN.md
├── DATABASE_SCHEMA.md
├── UPDATE_ARCHITECTURE.md
└── KNOWN_LIMITATIONS.md
```

Document:

- Centralized management architecture.
- Actual performance collection.
- Remote monitoring.
- Log synchronization.
- Device configuration.
- Security findings and fixes.
- Connection reliability improvements.
- Performance optimization results.
- Remaining performance limitations.
- Update implementation.
- Actual functional test results.
- Phase 10 prerequisites.

Target Phase 9 milestone version: `0.8.0`.

Preserve the existing project versioning strategy.

## 64. Acceptance criteria

### Centralized management

- [ ] Existing Phase 8 functionality preserved.
- [ ] Actual device information implemented.
- [ ] Actual device health implemented.
- [ ] Local performance monitoring implemented.
- [ ] Authorized remote performance monitoring implemented.
- [ ] Application-level metrics implemented.
- [ ] Aggregate device metrics implemented.
- [ ] Supported GPU metrics implemented.
- [ ] On-demand monitoring implemented.
- [ ] Actual media statistics implemented.
- [ ] COM 2 Performance dashboard completed.

### Centralized logging

- [ ] Structured diagnostic logging implemented.
- [ ] Local logs retained on both devices.
- [ ] Daily log rotation implemented.
- [ ] 30-day diagnostic retention implemented.
- [ ] 30-second batch synchronization implemented.
- [ ] Prioritized critical-error synchronization implemented.
- [ ] Log deduplication implemented.
- [ ] Synchronization recovery implemented.
- [ ] Centralized Logs page completed.
- [ ] Manual diagnostic export implemented.

### Device configuration

- [ ] Actual remote configuration retrieval implemented.
- [ ] Approved configuration changes implemented.
- [ ] Local authorization requirements enforced.
- [ ] Configuration persistence implemented.
- [ ] Configuration rejection handled.
- [ ] Requested and effective configuration displayed.

### Security and reliability

- [ ] Device identity security reviewed.
- [ ] Pairing security reviewed.
- [ ] Trusted-device revocation validated.
- [ ] Session authorization enforced natively.
- [ ] Native IPC security reviewed.
- [ ] Filesystem security reviewed.
- [ ] Dependency security reviewed.
- [ ] Sensitive log sanitization validated.
- [ ] Failure isolation validated.
- [ ] Authorized reconnection validated.
- [ ] Resource cleanup validated.

### Optimization and closure

- [ ] COM 1 lightweight architecture preserved.
- [ ] COM 2 management console completed.
- [ ] Frontend optimization completed.
- [ ] Native resource optimization completed.
- [ ] Media pipeline optimization completed.
- [ ] Targeted performance measurements completed.
- [ ] Original performance targets evaluated.
- [ ] Remaining performance limitations documented.
- [ ] Secure update checking implemented or explicitly marked blocked.
- [ ] Remaining production mock services replaced.
- [ ] Existing tests preserved.
- [ ] Relevant new tests passed.
- [ ] Actual two-device validation completed or marked pending.
- [ ] Phase 10 readiness assessed.

## 65. Out of scope

Do not implement:

- Cloud infrastructure.
- Cloud recording storage.
- External monitoring servers.
- Automatic diagnostic uploads.
- Unrestricted remote administration.
- Remote keyboard or mouse control.
- Arbitrary remote command execution.
- Hidden capture.
- Hidden recording.
- Application concealment.
- Screen-sharing exclusion.
- Meeting-platform restriction bypass.
- AI transcription.
- AI recording summaries.
- Internal video editing.
- Final public production release.
- Comprehensive eight-hour endurance testing.
- Final production installer distribution.

Final release validation and distribution belong to Phase 10.

## 66. Final report

Provide a concise report containing:

- Features completed.
- Important files modified.
- Dependencies added or removed.
- Centralized management implementation.
- Performance monitoring implementation.
- Remote log synchronization implementation.
- Device configuration implementation.
- Security findings.
- Security fixes.
- Connection reliability improvements.
- Performance optimization changes.
- Before-and-after performance measurements.
- Original target compliance.
- Remaining performance limitations.
- Update implementation status.
- Actual frontend and Rust test results.
- Actual two-device validation results.
- Git commit information.
- Remaining blockers.
- Implementation decisions.
- Phase 10 prerequisites.

Select exactly one final status:

```text
READY FOR PHASE 10

PARTIALLY READY — ACTION REQUIRED

BLOCKED — PREREQUISITES REQUIRED
```

Do not fabricate implementation, security or performance results.

## 67. Final instructions

- Continue from the existing DualConnect repository.
- Verify Phase 8 prerequisites.
- Implement actual centralized device management.
- Implement actual remote performance monitoring.
- Collect detailed metrics only on demand.
- Implement centralized diagnostic log synchronization.
- Preserve the 30-second synchronization interval.
- Preserve immediate critical-error delivery with rate limiting.
- Preserve 30-day diagnostic log retention.
- Implement approved device configuration.
- Preserve local permission boundaries.
- Complete security hardening.
- Improve connection and media reliability.
- Optimize COM 1 and COM 2 resource consumption.
- Investigate unresolved performance targets.
- Replace remaining relevant production mock services.
- Complete secure update checking where prerequisites are available.
- Preserve all existing media and recording functionality.
- Keep COM 1 lightweight.
- Keep advanced management functionality on COM 2.
- Prioritize feature completion.
- Avoid unnecessary repetitive benchmarking.
- Complete all Phase 9 steps sequentially.
- Stop before Phase 10.

**Start DualConnect Phase 9 development now.**
