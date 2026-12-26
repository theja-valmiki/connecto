# DualConnect — Phase 10: Final Testing, Windows Compatibility, Production Build & Release

## 1. Objective

- Act as a Senior Software Architect, Rust Developer, Windows Application Engineer, QA Engineer, Security Engineer and Release Engineer.
- Continue development of the existing DualConnect application.
- Verify all functionality implemented during Phases 1–9.
- Identify and resolve remaining implementation defects.
- Remove remaining production mock functionality.
- Validate complete end-to-end communication between COM 1 and COM 2.
- Validate Windows compatibility.
- Complete security and performance validation.
- Generate production-ready EXE and MSI installers.
- Configure GitHub Actions release automation.
- Complete secure application update infrastructure.
- Prepare DualConnect v1.0.0 for production distribution.
- Preserve the existing architecture and approved requirements.

## 2. GitHub repository

Repository URL: https://github.com/theja-valmiki/connecto

Branch strategy:

```text
main
develop
feature/*
bugfix/*
release/v1.0.0
```

Requirements:

- Inspect existing repository status.
- Verify Phase 9 implementation.
- Continue from the verified Phase 9 integration commit.
- Create the release preparation branch.
- Preserve existing Git history.
- Preserve the MIT license.
- Preserve unrelated user changes.
- Commit fixes separately.
- Do not force-push.
- Do not merge into main without approval.
- Do not publish production releases without approval.

## 3. Existing implementation review

Review the complete source code and available documentation.

```text
docs/
├── PROJECT_BLUEPRINT.md
├── ARCHITECTURE.md
├── PHASE_1_REPORT.md
├── PHASE_2_REPORT.md
├── PHASE_3_REPORT.md
├── PHASE_4_REPORT.md
├── PHASE_5_REPORT.md
├── PHASE_6_REPORT.md
├── PHASE_7_REPORT.md
├── PHASE_8_REPORT.md
├── PHASE_9_REPORT.md
├── PHASE_9_PERFORMANCE_REPORT.md
├── PHASE_9_SECURITY_REPORT.md
├── PHASE_10_READINESS.md
└── KNOWN_LIMITATIONS.md
```

Requirements:

- Verify actual implementation rather than relying solely on previous reports.
- Identify incomplete features.
- Identify placeholder implementations.
- Identify remaining production mocks.
- Identify unresolved defects.
- Identify security concerns.
- Identify performance regressions.
- Identify unsupported Windows capabilities.
- Resolve essential release blockers.

Do not rewrite completed features unnecessarily.

## 4. Final technology stack

Preserve the existing architecture.

| Layer                 | Technology                     |
| --------------------- | ------------------------------ |
| Desktop framework     | Tauri 2                        |
| Frontend              | React + TypeScript             |
| Build system          | Vite                           |
| UI framework          | Material UI                    |
| State management      | Zustand                        |
| Native backend        | Rust                           |
| Async runtime         | Tokio                          |
| Windows integration   | windows-rs                     |
| Screen capture        | Windows Graphics Capture       |
| Graphics processing   | Direct3D 11                    |
| Video encoding        | H.264                          |
| Audio capture         | WASAPI                         |
| Streaming audio       | Opus                           |
| Recording audio       | AAC                            |
| Media transport       | WebRTC                         |
| Recording format      | MP4                            |
| Database              | SQLite                         |
| Credential protection | Windows DPAPI                  |
| Discovery             | mDNS                           |
| Logging               | tracing + tracing-appender     |
| Frontend testing      | Vitest + React Testing Library |
| Native testing        | Cargo Test                     |
| CI/CD                 | GitHub Actions                 |
| Installers            | NSIS EXE + MSI                 |
| License               | MIT                            |

Do not introduce a new application framework or major architectural changes without approval.

## 5. Phase 10 development roadmap

| Step  | Feature                                 |
| ----- | --------------------------------------- |
| 10.1  | Complete implementation audit           |
| 10.2  | Frontend and native regression testing  |
| 10.3  | Two-device end-to-end validation        |
| 10.4  | Windows compatibility validation        |
| 10.5  | Media and recording validation          |
| 10.6  | Network and recovery validation         |
| 10.7  | Final security validation               |
| 10.8  | Final performance validation            |
| 10.9  | Production configuration and versioning |
| 10.10 | EXE and MSI installer generation        |
| 10.11 | GitHub Actions and secure updates       |
| 10.12 | Documentation and release readiness     |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Final application architecture

```text
                 DualConnect v1.0.0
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
          ├── Connection                ├── Dashboard
          ├── Screen Sharing            ├── Connection
          ├── Audio Sharing             ├── Media
          ├── Incoming Viewer           ├── Recordings
          ├── Local Permissions         ├── Performance
          └── Local Diagnostics         ├── Logs
                                        └── Settings
          |                             |
          └──── Authenticated LAN ──────┘
                         |
              Bidirectional Video
              COM 1 Audio → COM 2
              Approved Configuration
              Authorized Diagnostics
                         |
                  COM 2 Local Storage
                         |
                 Separate MP4 Files
```

Requirements:

- Single application.
- Single source code repository.
- Single installer for both roles.
- Role-based initialization.
- No mandatory cloud infrastructure.
- No external media relay.
- No separate backend server.
- No remote keyboard or mouse control.
- No recording engine on COM 1.
- No recording files on COM 1.
- All advanced management functionality on COM 2.

## 7. Phase 10.1 — Complete implementation audit

Verify every production feature.

| Feature                        | Expected implementation      |
| ------------------------------ | ---------------------------- |
| Application shell              | Actual                       |
| Role selection                 | Actual                       |
| Preferences persistence        | Actual                       |
| LAN discovery                  | Actual                       |
| Manual IP connection           | Actual                       |
| Secure pairing                 | Actual                       |
| Trusted devices                | Actual                       |
| Encrypted control channel      | Actual                       |
| COM 1 screen streaming         | Actual                       |
| COM 2 window streaming         | Actual                       |
| COM 1 audio streaming          | Actual                       |
| Fullscreen viewer              | Actual                       |
| Detached viewer                | Actual                       |
| Windows desktop compatibility  | Actual                       |
| Multiple monitor support       | Actual                       |
| Automatic authorized recording | Actual                       |
| MP4 generation                 | Actual                       |
| Recording library              | Actual                       |
| SQLite metadata                | Actual                       |
| Crash recovery                 | Actual                       |
| Performance monitoring         | Actual                       |
| Remote log synchronization     | Actual                       |
| Approved device configuration  | Actual                       |
| Security controls              | Actual                       |
| Update management              | Actual or explicitly blocked |

Requirements:

- Remove production placeholder data.
- Remove simulated connection success.
- Remove simulated media statistics.
- Remove simulated recording files.
- Remove simulated remote device information.
- Remove simulated update availability.
- Preserve deterministic mocks exclusively for testing and explicitly identified development environments.
- Mark unsupported capabilities accurately.

Do not present incomplete features as production-ready.

## 8. Production dependency review

Review all dependencies.

Requirements:

- Remove unused frontend packages.
- Remove unused Rust dependencies.
- Remove unnecessary development-only runtime dependencies.
- Review known security advisories.
- Review dependency licenses.
- Preserve dependency lockfiles.
- Verify reproducible dependency installation.
- Avoid unnecessary major-version upgrades.
- Verify third-party codec and redistribution requirements.
- Include required third-party notices.

The project's MIT license does not automatically grant redistribution rights for every third-party dependency or media codec.

## 9. Phase 10.2 — Frontend regression testing

Validate:

- First-launch onboarding.
- COM 1 role selection.
- COM 2 role selection.
- Remembered device role.
- Role switching.
- Device name persistence.
- Custom title bar.
- Native window controls.
- Light theme.
- Dark theme.
- System theme.
- Collapsible sidebar.
- Navigation.
- Settings persistence.
- Save and Cancel.
- Unsaved changes confirmation.
- Dialog accessibility.
- Keyboard navigation.
- Error boundaries.
- Loading states.
- Empty states.
- Notifications.
- Viewer controls.
- Recording library.
- Performance dashboard.
- Centralized logs.
- Device configuration.
- Application exit confirmation.

Requirements:

- Preserve existing tests.
- Fix failing tests.
- Add missing regression tests.
- Remove obsolete tests only when justified.
- Do not modify tests merely to conceal implementation defects.

## 10. Native Rust regression testing

Validate:

- Device identity.
- Discovery.
- Pairing.
- Authentication.
- Trusted-device storage.
- Control protocol.
- Session lifecycle.
- Authorization.
- Screen capture lifecycle.
- Window capture lifecycle.
- Video encoding.
- Video decoding.
- Audio capture.
- Audio playback.
- Media transport.
- Recording coordination.
- MP4 finalization.
- SQLite migrations.
- Storage management.
- Crash recovery.
- Log synchronization.
- Performance collection.
- Device configuration.
- Native window management.
- Resource cleanup.

Requirements:

- Verify error handling.
- Verify cancellation.
- Verify bounded queues.
- Verify native handle cleanup.
- Verify task termination.
- Verify unsupported capability handling.
- Verify malformed input rejection.

## 11. Final automated quality checks

Execute existing script equivalents.

Frontend:

```bash
npm.cmd ci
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

Security checks:

```bash
npm.cmd audit
cargo audit
```

Use installed or approved equivalent dependency-auditing tools.

Requirements:

- Record actual results.
- Resolve compilation errors.
- Resolve relevant lint failures.
- Resolve failing tests.
- Investigate dependency advisories.
- Do not suppress warnings without documented justification.
- Do not fabricate successful test results.

## 12. Phase 10.3 — Actual two-device validation

Use two authorized physical Windows computers connected to the same LAN.

```text
COM 1
Windows Computer A
DualConnect Primary Client
          |
      Wi-Fi / LAN
          |
COM 2
Windows Computer B
DualConnect Management Console
```

Use self-generated or otherwise authorized test content.

Requirements:

- Install or launch the same application version on both computers.
- Configure COM 1 and COM 2 independently.
- Verify actual communication between devices.
- Verify actual media transmission.
- Verify actual recording files.
- Verify actual centralized management.
- Verify independent resource cleanup.

Localhost testing is useful but does not replace physical two-device validation.

Mark unavailable hardware-dependent scenarios as pending.

## 13. End-to-end connection testing

Validate:

1. Launch DualConnect on COM 1.
2. Select COM 1 role.
3. Launch DualConnect on COM 2.
4. Select COM 2 role.
5. Create a connection session on COM 1.
6. Discover COM 1 from COM 2.
7. Enter the pairing code.
8. Approve pairing on COM 1.
9. Establish the authenticated connection.
10. Verify actual device information.
11. Approve trusted-device persistence.
12. Disconnect.
13. Restart both applications.
14. Verify authorized trusted-device reconnection.
15. Test manual IP connection.
16. Revoke the trusted device.
17. Verify automatic reconnection is rejected.

Also validate:

- Incorrect pairing code.
- Expired pairing code.
- Maximum failed attempts.
- Rejected pairing.
- Unavailable device.
- Invalid IP address.
- Connection timeout.
- Protocol-version incompatibility.
- Duplicate connection attempts.

## 14. COM 1 screen streaming validation

Validate:

- Authorized display capture.
- Authorized application window capture.
- Actual COM 2 video playback.
- 720p streaming.
- 1080p streaming.
- Higher resolutions where supported.
- Supported frame-rate changes.
- Source resizing.
- Source closure.
- Monitor disconnection.
- Hardware encoding.
- Supported software fallback.
- Adaptive quality.
- Manual quality selection.
- Local sharing revocation.
- Stream termination.

Requirements:

- Preserve visible sharing indicators.
- Preserve explicit source authorization.
- Do not capture unauthorized sources.
- Do not silently switch capture sources.

## 15. COM 2 application window streaming validation

Validate:

- Local application window selection.
- Explicit capture authorization.
- Actual COM 1 incoming video.
- COM 1 fullscreen playback.
- Embedded and detached viewer behavior.
- Window resizing.
- Source closure.
- Pause and resume.
- Viewer reopening.
- Monitor selection.
- Independent stream termination.

Requirements:

- Capture only the authorized COM 2 application window.
- Do not fall back automatically to full-desktop capture.
- Preserve COM 1 outgoing media when COM 2 streaming stops.
- Do not forward remote keyboard or mouse input.

## 16. Bidirectional streaming validation

Validate simultaneous media transmission.

```text
COM 1 Screen ────────────────► COM 2 Viewer

COM 1 Authorized Audio ──────► COM 2 Playback

COM 1 Viewer ◄──────────────── COM 2 Window
```

Requirements:

- Both video directions operate simultaneously.
- COM 1 audio operates alongside both video streams.
- Each media stream maintains independent lifecycle state.
- Stopping one stream does not terminate unrelated authorized streams.
- Viewer closure does not terminate unrelated outgoing media.
- Media errors are isolated where possible.
- Recording consumers remain independent from viewer playback.

## 17. Audio validation

Validate:

- Supported application-specific audio capture.
- Authorized system audio capture.
- COM 2 audio playback.
- Audio volume adjustment.
- Playback mute.
- Audio capture stop.
- Audio authorization revocation.
- Audio endpoint changes.
- Audio device disconnection.
- Audio interruption recovery.
- Audio and video synchronization.

Requirements:

- No microphone capture.
- No unauthorized fallback to system-wide audio.
- No accidental capture of COM 2 playback.
- Display actual audio capabilities.
- Document Windows-version-specific audio limitations.
- Preserve video when audio fails.

## 18. Phase 10.4 — Windows compatibility validation

Target platforms:

| Platform            | Target support          |
| ------------------- | ----------------------- |
| Windows 10 22H2 x64 | Compatibility target    |
| Windows 11 x64      | Supported releases      |
| Windows 32-bit      | Out of scope            |
| Windows ARM64       | Out of scope for v1.0.0 |

Requirements:

- Test actual Windows versions where available.
- Verify installation.
- Verify application launch.
- Verify WebView2 compatibility.
- Verify native Windows APIs.
- Verify screen capture.
- Verify supported audio capture.
- Verify graphics acceleration.
- Verify networking.
- Verify recording.
- Verify application shutdown.

Windows 10 standard support ended on October 14, 2025. Document its operating-system security and compatibility limitations.

Do not claim Windows 10 compatibility without actual validation.

## 19. Hardware compatibility

Validate available hardware configurations.

| Component | Compatibility considerations                          |
| --------- | ----------------------------------------------------- |
| CPU       | Intel and AMD x64                                     |
| GPU       | Intel integrated, AMD and NVIDIA where available      |
| Memory    | Representative lower-memory and higher-memory devices |
| Network   | Wi-Fi and Ethernet                                    |
| Storage   | SSD and other supported local drives                  |
| Displays  | Single and multiple monitors                          |

Requirements:

- Detect hardware capabilities accurately.
- Prefer supported hardware encoding and decoding.
- Validate software fallback.
- Display unavailable hardware features accurately.
- Document hardware configurations actually tested.
- Do not claim compatibility with untested hardware.

## 20. Windows desktop integration validation

Validate:

- Custom title bar.
- Window dragging.
- Minimize.
- Maximize.
- Restore.
- Resize.
- Standard Windows Snap.
- Fullscreen.
- Detached viewer.
- Multiple monitors.
- Monitor disconnection.
- Window position restoration.
- Windows Task View.
- Standard virtual desktop switching.
- Application-scoped keyboard shortcuts.
- Windows notifications.

Test available DPI configurations:

- 100%.
- 125%.
- 150%.
- 175%.
- 200%.

Requirements:

- Preserve readable UI.
- Preserve accessible controls.
- Prevent inaccessible window positions.
- Preserve authorized media during ordinary desktop switching where supported.
- Respect standard Windows behavior.

Virtual desktops are workspace organization features, not security boundaries or screen-sharing exclusion mechanisms.

## 21. Phase 10.5 — Automatic recording validation

Validate actual recording on COM 2.

```text
Documents/
└── DualConnect/
    └── Recordings/
        └── YYYY-MM-DD/
            └── Session_0001/
                ├── COM1_Screen.mp4
                ├── COM2_Window.mp4
                └── session.json
```

Requirements:

- Recording starts automatically only after explicit session-specific consent.
- COM 1 screen recording starts independently.
- Authorized COM 1 audio is included.
- COM 2 window recording starts independently.
- Separate MP4 files are generated.
- Recording files remain on COM 2.
- COM 1 does not initialize recording functionality.
- COM 1 does not generate recording files.
- Recording indicators remain visible.
- COM 1 can revoke recording permission.
- COM 2 can stop individual recordings.
- Recording stops when relevant authorization is revoked.

## 22. MP4 recording quality validation

Validate generated recordings using available trusted media inspection tools and actual external playback.

Verify:

- Valid MP4 container.
- Supported H.264 video.
- Supported AAC audio where authorized.
- Correct video dimensions.
- Correct frame timing.
- Valid timestamps.
- Accurate recording duration.
- Audio and video synchronization.
- Playback from beginning to end.
- Seeking.
- External Windows media player compatibility.
- Video-only recording.
- Recording with authorized audio.
- Recording interruption boundaries.
- Finalized file integrity.

Do not treat file existence alone as proof of successful recording.

## 23. Recording library validation

Validate:

- Grid view.
- List view.
- Session search.
- Date filtering.
- Device filtering.
- Status filtering.
- Sorting.
- Recording details.
- Session display-label changes.
- External playback.
- Open Folder.
- Recording export.
- Session export.
- Recording deletion.
- Session deletion.
- Missing-file handling.
- Metadata consistency.

Requirements:

- Confirm destructive operations.
- Prevent deletion of active recordings.
- Preserve original files during export.
- Prevent unsafe filesystem traversal.
- Preserve manual recording retention.

## 24. Storage and recovery validation

Validate:

- Default recording location.
- Custom recording location.
- Directory permissions.
- Available disk-space reporting.
- Minimum 2 GB free-space protection.
- Storage interruption.
- Recording finalization failure.
- SQLite metadata failure.
- Unexpected recording interruption.
- Recoverable media fragments.
- Automatic crash recovery.
- Partial recording recovery.
- Recovery failure reporting.

Use controlled test environments and simulated storage failures.

Do not deliberately exhaust the actual system drive.

Requirements:

- Preserve previously recorded data.
- Preserve recovery fragments until successful finalization.
- Do not automatically delete existing recordings.
- Do not resume live recording after application restart without fresh authorization.

## 25. Centralized management validation

Validate actual COM 2 management functionality.

### Performance monitoring

- COM 1 application CPU.
- COM 1 application memory.
- COM 1 aggregate device resources.
- COM 2 application CPU.
- COM 2 application memory.
- COM 2 aggregate device resources.
- Supported GPU statistics.
- Media statistics.
- Recording statistics.
- Connection statistics.
- On-demand monitoring.
- Monitoring cancellation.
- Stale data handling.

### Centralized logs

- Local logs on COM 1.
- Local logs on COM 2.
- Authorized remote log synchronization.
- 30-second batch interval.
- Prioritized critical-error delivery.
- Log deduplication.
- Synchronization recovery.
- Log filtering.
- Diagnostic export.
- 30-day log retention.

### Device configuration

- Actual remote configuration retrieval.
- Approved configuration changes.
- Local approval dialogs.
- Unsupported configuration rejection.
- Configuration persistence.
- Configuration version conflicts.
- Permission revocation.

Do not collect unrelated application activity or unrestricted system information.

## 26. Phase 10.6 — Network compatibility and recovery

Validate:

- Same Wi-Fi network.
- Ethernet connection.
- Wi-Fi-to-Ethernet communication.
- Automatic discovery.
- Manual IP connection.
- Temporary Wi-Fi interruption.
- IP address changes.
- Network adapter changes.
- Control-channel interruption.
- Media transport interruption.
- Packet loss.
- Reduced available bandwidth.
- Device unavailability.

Requirements:

- Preserve the 60-second reconnection timeout.
- Verify authenticated peer identity.
- Revalidate affected authorizations.
- Resume only authorized media.
- Preserve recoverable recording data.
- Preserve local logs.
- Resume authorized diagnostic synchronization.
- Prevent duplicate media initialization.
- Stop recovery after intentional disconnection.
- Stop recovery after permission revocation.

Document limitations involving router client isolation, firewall policies and unsupported network configurations.

## 27. Adaptive quality validation

Validate:

- Automatic quality reduction.
- Automatic quality restoration.
- Manual quality override.
- Supported resolution changes.
- Supported frame-rate changes.
- Bitrate adjustment.
- Hardware encoder fallback.
- Media transport recovery.

Requirements:

- Avoid frequent quality oscillation.
- Preserve requested and effective quality information.
- Preserve valid recording segments.
- Handle codec or resolution changes safely.
- Do not fabricate missing frames or performance measurements.

## 28. Failure isolation validation

| Failure                     | Expected result                              |
| --------------------------- | -------------------------------------------- |
| COM 1 screen capture fails  | Preserve healthy unrelated streams           |
| COM 2 window capture fails  | Preserve COM 1 video and audio               |
| Audio capture fails         | Preserve video                               |
| Viewer fails                | Preserve authorized recording where possible |
| Recording fails             | Preserve healthy live streaming              |
| Storage becomes unavailable | Preserve recoverable recording data          |
| Database operation fails    | Preserve media files                         |
| Remote monitoring fails     | Display unavailable metrics                  |
| Log synchronization fails   | Preserve local logs                          |
| Configuration fails         | Preserve previous valid configuration        |
| Update server unavailable   | Preserve normal application functionality    |
| Authentication fails        | Reject connection                            |
| Authorization revoked       | Stop affected activity                       |
| Application exits           | Release resources and finalize recordings    |

Fix failures that unnecessarily terminate healthy subsystems.

## 29. Windows system lifecycle validation

Validate:

- Windows session lock.
- Windows session unlock.
- Sleep.
- Wake.
- Hibernation where available.
- Display configuration changes.
- Audio endpoint changes.
- Graphics device loss where safely reproducible.
- Graceful application exit.
- Controlled unexpected application termination.

Requirements:

- Do not capture Windows login interfaces.
- Do not capture secure desktops.
- Suspend affected capture when session validity cannot be established.
- Revalidate authorization after recovery.
- Preserve recoverable recording data.
- Release native resources.
- Prevent orphaned media tasks.

## 30. Phase 10.7 — Final security validation

Perform a release-focused security review.

Review:

- Device identity.
- Cryptographic key storage.
- Secure pairing.
- TLS authentication.
- WebRTC encryption.
- Signaling validation.
- Session authorization.
- Trusted-device revocation.
- Recording authorization.
- Remote diagnostic authorization.
- Remote configuration authorization.
- Tauri IPC capabilities.
- Content Security Policy.
- Filesystem access.
- SQLite access.
- Dependency security.
- Update signatures.
- Release workflow security.

Resolve release-blocking vulnerabilities.

Do not weaken operating-system or application security to achieve compatibility.

## 31. Security regression scenarios

Verify rejection of:

- Unauthorized connection attempts.
- Invalid peer identities.
- Expired pairing codes.
- Reused pairing codes.
- Excessive pairing attempts.
- Malformed control messages.
- Oversized protocol messages.
- Unauthorized media requests.
- Unauthorized recording requests.
- Unauthorized diagnostic requests.
- Unauthorized configuration changes.
- Requests from revoked devices.
- Requests from expired sessions.
- Invalid filesystem paths.
- Unsafe directory traversal.
- Invalid update signatures.

Perform security testing only against controlled DualConnect test environments.

## 32. Privacy validation

Mandatory requirements:

- Explicit screen-sharing authorization.
- Explicit audio-sharing authorization.
- Explicit recording authorization.
- Explicit diagnostic-sharing authorization.
- Approved device configuration.
- Visible sharing indicators.
- Visible recording indicators.
- Accessible local stop controls.
- Immediate permission revocation.
- Local recording storage.
- No automatic cloud uploads.
- No automatic external diagnostic reporting.
- No credentials in logs.
- No captured media in logs.
- No microphone capture.
- No hidden capture.
- No hidden recording.
- No application concealment.
- No meeting-platform detection bypass.
- No screen-sharing exclusion.
- No remote keyboard or mouse control.

For meetings and third-party content, preserve appropriate participant permission and organizational policy requirements.

## 33. Phase 10.8 — Final performance validation

Evaluate the approved project targets.

| Metric                        | Target                                              |
| ----------------------------- | --------------------------------------------------- |
| Startup time                  | ≤2 seconds                                          |
| Idle CPU usage                | ≤1%                                                 |
| Native idle working set       | ≤50 MB                                              |
| Total idle application memory | ≤150 MB original target                             |
| Default streaming quality     | 1080p / 30 FPS                                      |
| LAN end-to-end media latency  | ≤150 ms                                             |
| Active application CPU        | ≤20% with hardware acceleration, hardware dependent |
| Installer size                | ≤15 MB excluding external runtime                   |
| Continuous operation          | 8 hours                                             |
| Log synchronization interval  | 30 seconds                                          |
| Reconnection timeout          | 60 seconds                                          |
| Minimum recording free space  | 2 GB                                                |

Requirements:

- Use actual release configurations.
- Measure COM 1 and COM 2 separately.
- Record hardware and Windows versions.
- Define measurement units.
- Distinguish application usage from aggregate system usage.
- Distinguish native memory from WebView2 memory.
- Distinguish working set from private committed memory.
- Measure actual end-to-end latency rather than substituting network RTT.
- Report actual target compliance.
- Document hardware-dependent limitations.

Do not silently revise performance targets.

## 34. Final performance scenarios

Perform focused measurements for:

| Scenario                | Measurements                      |
| ----------------------- | --------------------------------- |
| COM 1 startup           | Startup duration                  |
| COM 2 startup           | Startup duration                  |
| COM 1 idle              | CPU and memory                    |
| COM 2 idle              | CPU and memory                    |
| Connected without media | Connection overhead               |
| Single video stream     | CPU, GPU, memory, FPS and latency |
| Bidirectional video     | Both devices' resource usage      |
| Video and audio         | Media resource usage              |
| Streaming and recording | CPU, GPU, memory and disk usage   |
| Centralized monitoring  | Monitoring overhead               |
| Session disconnected    | Resource cleanup                  |

Requirements:

- Reuse comparable Phase 9 measurements where appropriate.
- Investigate meaningful regressions.
- Avoid unnecessary repetitive benchmarking.
- Do not require arbitrary 30-second, 1-minute, 5-minute and 15-minute sampling schedules.
- Do not artificially manipulate process memory.
- Do not terminate unrelated Windows processes.
- Do not disable security software.

## 35. Final continuous-operation validation

The existing continuous-operation target is eight hours.

Prepare a controlled endurance validation scenario covering:

- Authenticated LAN connection.
- Authorized bidirectional video.
- Authorized COM 1 audio.
- Authorized COM 2 recording.
- Normal log synchronization.
- Periodic user interaction.
- Recording storage availability.
- Connection recovery.
- Resource cleanup.

Requirements:

- Use authorized test content.
- Obtain approval before starting a long-running test.
- Ensure sufficient recording storage.
- Preserve the minimum 2 GB free-space threshold.
- Avoid unnecessary repeated endurance tests.
- Record actual results if executed.
- Mark the eight-hour target unverified if the test is skipped.

Do not block feature fixes while waiting for an optional or unavailable endurance-test environment.

Do not mark untested endurance requirements as passed.

## 36. Unresolved performance targets

If a target remains unmet:

- Record the actual measured result.
- Explain the technical cause where established.
- Document optimization attempts.
- Identify hardware or runtime limitations.
- Explain the practical user impact.
- Propose realistic alternatives.
- Request explicit approval for any target revision.

Pay particular attention to the original 150 MB total idle memory target.

Previous measurements identified significant WebView2 runtime overhead.

Do not replace Tauri or silently approve a revised memory budget.

## 37. Phase 10.9 — Production configuration

Review the production application configuration.

Requirements:

- Disable development-only UI.
- Disable production mock services.
- Disable unnecessary developer tooling.
- Preserve on-demand Developer Diagnostics.
- Remove unnecessary console output.
- Preserve sanitized production logging.
- Verify restrictive CSP.
- Verify least-privilege Tauri capabilities.
- Verify production application identifier.
- Verify application name.
- Verify application icons.
- Verify Windows executable metadata.
- Verify license information.
- Verify version information.

Production builds must not contain test credentials, private signing keys or machine-specific secrets.

## 38. Final application versioning

Target production version:

```text
DualConnect v1.0.0
```

Update relevant version references:

```text
package.json
package-lock.json
src-tauri/Cargo.toml
src-tauri/tauri.conf.json
Cargo.lock
README.md
CHANGELOG.md
Application About Page
Release Workflow
```

Requirements:

- Keep version numbers consistent.
- Preserve protocol-version compatibility handling.
- Preserve database schema versions.
- Preserve preference schema versions.
- Use semantic versioning.
- Do not reset existing database or preference schemas.
- Do not overwrite existing release tags.

Use a release candidate such as `1.0.0-rc.1` during final validation if appropriate.

Promote to v1.0.0 only after release blockers are resolved or explicitly accepted.

## 39. Application branding

Complete production branding.

Requirements:

- Application name: DualConnect.
- Consistent application icon.
- Windows taskbar icon.
- Installer icon.
- Application executable icon.
- About page branding.
- GitHub repository branding.
- Consistent light and dark themes.
- Consistent installer publisher information.

Reuse existing approved branding assets.

Do not invent a verified publisher identity or company name.

## 40. Phase 10.10 — Production build

Generate the actual Windows x64 release build.

Use the existing project build command.

Example:

```bash
npm.cmd run tauri:build
```

Or the existing equivalent Tauri build command.

Requirements:

- Use release compilation.
- Preserve dependency lockfiles.
- Verify production frontend assets.
- Verify native executable generation.
- Verify installer generation.
- Verify executable version metadata.
- Verify expected architecture.
- Record actual build results.
- Record actual artifact sizes.
- Resolve build failures.

Do not claim successful production builds without generated artifacts.

## 41. Windows installer generation

Generate both installer formats.

| Format   | Purpose                                   |
| -------- | ----------------------------------------- |
| NSIS EXE | Standard interactive Windows installation |
| MSI      | Windows Installer-based deployment        |

Expected output naming:

```text
DualConnect_1.0.0_x64-setup.exe
DualConnect_1.0.0_x64_en-US.msi
```

Use actual generated artifact names.

Requirements:

- Single installer supports both COM 1 and COM 2.
- Role selection occurs during first application launch.
- Do not generate separate COM 1 and COM 2 applications.
- Preserve standard Windows installation behavior.
- Include required application resources.
- Preserve application metadata.
- Preserve uninstall support.
- Verify installer architecture.
- Verify actual installer sizes.

## 42. WebView2 runtime management

Verify WebView2 runtime requirements.

Requirements:

- Detect supported WebView2 runtime availability.
- Preserve the approved runtime installation strategy.
- Handle systems without WebView2.
- Display actionable installation errors.
- Document whether internet access is required during installation.
- Document offline installation limitations.
- Do not assume every Windows computer already contains a compatible runtime.

The application should operate over LAN without internet access after installation, except for optional update checking and explicitly documented external dependencies.

If an offline runtime installer is offered, report its size separately from the standard installer target.

## 43. Installer functional validation

Use a controlled Windows test environment.

Obtain approval before installing or uninstalling software on the user's actual system.

Validate:

1. Install using the NSIS EXE.
2. Verify successful installation.
3. Verify application launch.
4. Verify first-launch onboarding.
5. Verify COM 1 role.
6. Verify COM 2 role.
7. Verify application restart.
8. Verify persisted preferences.
9. Verify standard Windows application listing.
10. Verify uninstall behavior.
11. Repeat relevant checks using the MSI installer.

Requirements:

- Verify installer errors are actionable.
- Verify no unexpected background services are installed.
- Verify no unnecessary startup entries are created.
- Preserve manual application launch.
- Verify installed application version.
- Verify application resources are available.

Do not bypass Windows security warnings.

## 44. Upgrade and data migration validation

Validate upgrading from an available previous DualConnect build.

Requirements:

- Preserve approved device preferences.
- Preserve trusted-device information where compatible.
- Preserve recording files.
- Preserve SQLite recording metadata.
- Preserve diagnostic logs according to retention rules.
- Apply database migrations safely.
- Apply preference migrations safely.
- Handle incompatible schemas.
- Preserve recoverable recording data.
- Prevent accidental data loss.
- Document rollback limitations.

Do not silently delete application data to resolve migration failures.

Use backups and controlled test data during migration validation.

## 45. Uninstall behavior

Requirements:

- Remove installed application binaries.
- Remove installer-created shortcuts.
- Remove installer-created application registration.
- Remove installer-created resources where appropriate.
- Stop active application processes safely.
- Preserve user recordings by default.
- Preserve user data according to documented uninstall behavior.
- Require explicit confirmation before optional user-data deletion.
- Do not delete custom recording directories automatically.
- Do not delete unrelated files.

Document exactly what the installer and uninstaller modify.

## 46. Code signing

Review Windows executable and installer signing requirements.

Distinguish:

- Windows Authenticode signing.
- Tauri updater artifact signing.

Requirements:

- Use a legitimate code-signing certificate if available.
- Protect signing credentials.
- Do not commit certificates or private keys.
- Do not expose signing secrets in CI logs.
- Verify executable signatures.
- Verify installer signatures.
- Verify update artifact signatures separately.

If a Windows code-signing certificate is unavailable:

- Clearly mark generated installers as unsigned.
- Document potential Windows trust warnings.
- Document distribution limitations.
- Do not claim verified publisher status.
- Do not disable SmartScreen, Smart App Control or antivirus.
- Do not publish unsigned production installers without explicit approval.

Windows code signing may involve additional cost.

Do not purchase certificates or services without approval.

## 47. Release artifact integrity

Generate SHA-256 checksums for release artifacts.

Suggested PowerShell command:

```powershell
Get-FileHash -Algorithm SHA256 <artifact-path>
```

Expected release assets:

```text
DualConnect_1.0.0_x64-setup.exe
DualConnect_1.0.0_x64_en-US.msi
SHA256SUMS.txt
```

Include signed updater artifacts and signature files only when correctly generated.

Requirements:

- Record actual artifact filenames.
- Record actual file sizes.
- Record actual SHA-256 hashes.
- Verify checksums after artifact generation.
- Do not publish stale or mismatched artifacts.
- Do not expose private signing information.

## 48. Phase 10.11 — GitHub Actions CI

Complete the existing continuous integration workflow.

Suggested workflow:

```text
.github/workflows/ci.yml
```

CI stages:

```text
Checkout Repository
        |
Install Node.js and Rust
        |
Install Dependencies
        |
Frontend Type Checking
        |
Frontend Linting
        |
Frontend Tests
        |
Rust Formatting
        |
Rust Compilation
        |
Rust Clippy
        |
Rust Tests
        |
Frontend Production Build
        |
CI Result
```

Requirements:

- Use supported GitHub Actions versions.
- Use appropriate Windows runners.
- Use dependency caching where beneficial.
- Preserve lockfiles.
- Apply least-privilege workflow permissions.
- Avoid exposing secrets to untrusted pull requests.
- Verify actual hosted workflow results where available.

Do not claim CI success based solely on local command execution.

## 49. GitHub Actions release workflow

Complete the release workflow.

Suggested workflow:

```text
.github/workflows/release.yml
```

Release pipeline:

```text
Approved Release Trigger
          |
Validate Version
          |
Run Quality Checks
          |
Build Windows x64 Application
          |
Generate EXE and MSI
          |
Sign Artifacts Where Configured
          |
Generate SHA-256 Checksums
          |
Upload Workflow Artifacts
          |
Create Draft GitHub Release
          |
Manual Review and Approval
          |
Publish Release
```

Requirements:

- Support manual release preparation.
- Support approved version-tag triggers.
- Prevent accidental production publication.
- Use GitHub Actions secrets for signing credentials.
- Restrict release permissions.
- Generate actual build artifacts.
- Create draft releases where approved.
- Require approval before public publication.
- Do not overwrite existing release tags or assets.

## 50. Secure application updates

Complete the existing Tauri updater implementation.

Requirements:

- Use signed update artifacts.
- Use trusted update endpoints.
- Verify updater public-key configuration.
- Protect the updater private signing key.
- Generate valid update metadata.
- Check for updates once per application launch.
- Support manual update checking.
- Display available version information.
- Require user approval before download or installation.
- Reject invalid signatures.
- Prevent unintended downgrade.
- Preserve normal offline LAN operation.
- Do not restart during an active session.
- Do not interrupt active recordings.
- Handle failed update downloads.
- Handle failed update installation.

If signing infrastructure is unavailable, disable actual update installation and report the blocker.

Do not accept unsigned updates.

## 51. Update validation

Validate using a controlled release or update environment.

Scenarios:

- No update available.
- Newer signed version available.
- Update server unavailable.
- Internet connection unavailable.
- Invalid update metadata.
- Invalid signature.
- Interrupted download.
- User rejects update.
- Active media session.
- Active recording session.
- Successful approved update.
- Preferences preserved after update.
- Recording metadata preserved after update.

Do not publish artificial production versions solely to test the updater.

Use an approved test release channel where practical.

## 52. GitHub repository finalization

Review repository contents.

Suggested structure:

```text
dualconnect/
├── .github/
│   └── workflows/
├── src/
├── src-tauri/
├── crates/
├── tests/
├── scripts/
├── docs/
├── Cargo.toml
├── Cargo.lock
├── package.json
├── package-lock.json
├── README.md
├── CHANGELOG.md
├── LICENSE
├── SECURITY.md
├── CONTRIBUTING.md
└── .gitignore
```

Requirements:

- Preserve existing project organization.
- Remove unnecessary generated files from version control.
- Exclude build output.
- Exclude node_modules.
- Exclude Rust target directories.
- Exclude local databases.
- Exclude recordings.
- Exclude diagnostic logs.
- Exclude recovery fragments.
- Exclude credentials.
- Exclude signing keys.
- Exclude machine-specific configuration.
- Review tracked files for accidental sensitive information.

Do not rewrite Git history without explicit approval.

## 53. Secret and privacy scanning

Review the repository before release.

Check for:

- API keys.
- Access tokens.
- Passwords.
- Private cryptographic keys.
- Updater signing keys.
- Code-signing certificates.
- Personal filesystem paths.
- Local IP addresses in test artifacts.
- Device identifiers.
- Diagnostic exports.
- Captured media.
- Recording files.
- Local database contents.

Requirements:

- Remove accidental sensitive artifacts safely.
- Use environment variables or protected secret storage.
- Document unresolved findings.
- Do not claim complete absence of secrets based solely on automated scanning.

## 54. Phase 10.12 — Final documentation

Create or update necessary documentation.

```text
docs/
├── PROJECT_BLUEPRINT.md
├── ARCHITECTURE.md
├── INSTALLATION_GUIDE.md
├── USER_GUIDE.md
├── COM1_USER_GUIDE.md
├── COM2_USER_GUIDE.md
├── CONNECTION_GUIDE.md
├── MEDIA_PIPELINE.md
├── RECORDING_GUIDE.md
├── STORAGE_MANAGEMENT.md
├── TROUBLESHOOTING.md
├── SECURITY_DESIGN.md
├── WINDOWS_COMPATIBILITY.md
├── PERFORMANCE_REPORT.md
├── TEST_REPORT.md
├── RELEASE_GUIDE.md
├── KNOWN_LIMITATIONS.md
├── PHASE_10_REPORT.md
└── RELEASE_READINESS.md
```

Reuse and consolidate existing documentation.

Avoid unnecessary duplicate documents.

## 55. README requirements

Complete the main GitHub README.

Include:

- Application overview.
- Application purpose.
- Main features.
- COM 1 responsibilities.
- COM 2 responsibilities.
- Architecture diagram.
- Windows requirements.
- Hardware considerations.
- Installation instructions.
- First-launch setup.
- Connection instructions.
- Media-sharing authorization.
- Recording authorization.
- Recording storage.
- Centralized management.
- Keyboard shortcuts.
- Development setup.
- Build instructions.
- Known limitations.
- Security and privacy information.
- MIT license.

Use actual screenshots only where useful.

Do not include fabricated screenshots or unsupported capability claims.

## 56. User installation guide

Document the complete installation workflow.

```text
Step 1 — Download the approved installer.

Step 2 — Install DualConnect on both Windows computers.

Step 3 — Launch DualConnect on Computer A.

Step 4 — Select COM 1.

Step 5 — Launch DualConnect on Computer B.

Step 6 — Select COM 2.

Step 7 — Connect both computers to the same LAN.

Step 8 — Create a connection on COM 1.

Step 9 — Discover COM 1 from COM 2.

Step 10 — Complete secure pairing.

Step 11 — Approve required media permissions.

Step 12 — Start authorized media sharing.

Step 13 — Approve recording if required.

Step 14 — Manage the session from COM 2.
```

Explain:

- WebView2 requirements.
- Firewall considerations.
- Network discovery limitations.
- Manual IP fallback.
- Recording consent.
- Recording storage location.
- Disconnect behavior.
- Uninstall behavior.

## 57. Troubleshooting guide

Document actionable solutions.

| Problem                     | Troubleshooting area                         |
| --------------------------- | -------------------------------------------- |
| Application does not launch | Runtime and Windows compatibility            |
| COM 1 not discovered        | LAN, mDNS and firewall configuration         |
| Manual connection fails     | IP address and listener availability         |
| Pairing rejected            | Code expiration and device approval          |
| Screen sharing unavailable  | Windows capture capability and authorization |
| Video is slow               | Hardware encoding and network quality        |
| Audio unavailable           | WASAPI and Windows build compatibility       |
| Viewer unavailable          | Media transport and window lifecycle         |
| Recording does not start    | Consent, stream availability and storage     |
| Recording cannot finalize   | Storage and recovery state                   |
| Logs not synchronized       | Diagnostic authorization and connection      |
| Metrics unavailable         | Supported Windows counters                   |
| Update unavailable          | Internet, update endpoint and signing        |
| Installer warning           | Actual publisher and signing status          |

Do not recommend disabling Windows security features.

## 58. Release notes

Prepare release notes for DualConnect v1.0.0.

Include only implemented and validated features.

Suggested categories:

- Application foundation.
- Role-based architecture.
- Secure LAN connectivity.
- Bidirectional video.
- Authorized audio streaming.
- Windows desktop integration.
- Fullscreen and detached viewers.
- Automatic authorized recording.
- Separate MP4 files.
- Recording recovery.
- Local storage management.
- Centralized performance monitoring.
- Centralized diagnostic logs.
- Approved device configuration.
- Security improvements.
- Performance improvements.
- Windows installers.
- Known limitations.

Clearly identify unavailable or unverified functionality.

## 59. Final acceptance criteria

### Application foundation

- [ ] Single installer architecture.
- [ ] COM 1 and COM 2 role selection.
- [ ] Role-based lazy initialization.
- [ ] Persistent preferences.
- [ ] Production application shell.
- [ ] Light, dark and system themes.
- [ ] Native window controls.

### Connection

- [ ] Actual LAN discovery.
- [ ] Manual IP connection.
- [ ] Secure pairing.
- [ ] Authenticated encrypted communication.
- [ ] Trusted-device management.
- [ ] Trusted-device revocation.
- [ ] Authorized reconnection.

### Media

- [ ] Actual COM 1 screen streaming.
- [ ] Actual COM 2 application window streaming.
- [ ] Simultaneous bidirectional video.
- [ ] Authorized COM 1 audio streaming.
- [ ] Supported hardware acceleration.
- [ ] Supported encoding fallback.
- [ ] Adaptive quality.
- [ ] Independent media lifecycle.

### Windows integration

- [ ] Fullscreen viewer.
- [ ] Detached viewer.
- [ ] Multiple monitor support.
- [ ] Standard virtual desktop compatibility.
- [ ] Application-scoped shortcuts.
- [ ] Window restoration.
- [ ] System lifecycle handling.

### Recording

- [ ] Explicit recording authorization.
- [ ] Automatic authorized recording.
- [ ] Separate MP4 files.
- [ ] COM 2-only recording processing.
- [ ] SQLite metadata.
- [ ] Recording library.
- [ ] Custom storage location.
- [ ] Minimum 2 GB free-space protection.
- [ ] Automatic crash recovery.
- [ ] External playback.
- [ ] Recording export and deletion.
- [ ] Manual recording retention.

### Centralized management

- [ ] Actual device information.
- [ ] Actual device health.
- [ ] On-demand performance monitoring.
- [ ] Remote COM 1 metrics.
- [ ] Actual media statistics.
- [ ] Centralized diagnostic logs.
- [ ] 30-second log synchronization.
- [ ] Prioritized critical-error delivery.
- [ ] 30-day log retention.
- [ ] Approved remote configuration.

### Security

- [ ] Secure credential storage.
- [ ] Native authorization enforcement.
- [ ] Visible sharing indicators.
- [ ] Visible recording indicators.
- [ ] Accessible local stop controls.
- [ ] Restricted IPC.
- [ ] Restricted filesystem access.
- [ ] Sanitized logs.
- [ ] Dependency security review.
- [ ] Signed update verification.

### Quality and performance

- [ ] Frontend checks passed.
- [ ] Rust checks passed.
- [ ] Automated regression tests passed.
- [ ] Physical two-device validation completed.
- [ ] Windows compatibility assessed.
- [ ] Actual MP4 playback validated.
- [ ] Network recovery validated.
- [ ] Resource cleanup validated.
- [ ] Performance targets evaluated.
- [ ] Continuous-operation target evaluated or marked unverified.
- [ ] Remaining limitations documented.

### Release

- [ ] Production version consistent.
- [ ] Production executable generated.
- [ ] NSIS EXE generated.
- [ ] MSI generated.
- [ ] Installer sizes recorded.
- [ ] SHA-256 checksums generated.
- [ ] Installer validation completed.
- [ ] Upgrade behavior validated.
- [ ] Uninstall behavior validated.
- [ ] Signing status documented.
- [ ] GitHub Actions CI configured.
- [ ] Release workflow configured.
- [ ] Secure updater configured or explicitly blocked.
- [ ] README completed.
- [ ] Release notes prepared.
- [ ] Final release readiness assessed.

## 60. Final deliverables

Prepare the following release deliverables.

```text
DualConnect-v1.0.0/
├── DualConnect_1.0.0_x64-setup.exe
├── DualConnect_1.0.0_x64_en-US.msi
├── SHA256SUMS.txt
├── RELEASE_NOTES.md
├── INSTALLATION_GUIDE.md
├── USER_GUIDE.md
├── TEST_REPORT.md
├── PERFORMANCE_REPORT.md
├── SECURITY_REPORT.md
├── KNOWN_LIMITATIONS.md
└── RELEASE_READINESS.md
```

Include updater artifacts only when valid signing infrastructure is configured.

Requirements:

- Use actual generated files.
- Record actual artifact paths.
- Record actual artifact sizes.
- Record actual checksums.
- Clearly identify signed and unsigned artifacts.
- Do not create placeholder installer files.
- Do not publish incomplete artifacts as production releases.

## 61. Final production readiness report

Provide a concise final report containing:

### Project information

- Application name.
- Final version.
- Git branch.
- Git commit.
- Supported architecture.
- Windows versions actually tested.

### Implementation

- Completed features.
- Incomplete features.
- Removed production mocks.
- Important defects fixed.
- Dependencies added or removed.

### Validation

- Frontend test results.
- Rust test results.
- Physical two-device test results.
- Windows compatibility results.
- Media validation results.
- Recording playback results.
- Network recovery results.
- Security validation results.

### Performance

- Startup time.
- Idle CPU usage.
- Native memory usage.
- Total application memory usage.
- Streaming CPU and GPU usage.
- Actual media latency.
- Effective streaming quality.
- Continuous-operation validation status.
- Original target compliance.

### Distribution

- Production executable path.
- NSIS installer path.
- MSI installer path.
- Artifact sizes.
- SHA-256 checksums.
- Signing status.
- Installer validation status.
- GitHub Actions status.
- Update infrastructure status.

### Remaining issues

- Release blockers.
- Known limitations.
- Hardware-dependent limitations.
- Unverified requirements.
- Required user approvals.
- Recommended post-release improvements.

## 62. Release readiness classification

Select exactly one final status:

```text
READY FOR v1.0.0 RELEASE

PARTIALLY READY — ACTION REQUIRED

BLOCKED — RELEASE PREREQUISITES REQUIRED
```

### READY FOR v1.0.0 RELEASE

Use only when:

- Essential functionality is implemented.
- Required security controls are enforced.
- Critical regression tests pass.
- Required physical two-device validation passes.
- Production installers are generated and validated.
- No unresolved release-blocking defects remain.
- Distribution requirements are satisfied.
- Unmet noncritical targets have documented user approval.

### PARTIALLY READY — ACTION REQUIRED

Use when:

- Essential implementation is substantially complete.
- Some compatibility tests remain pending.
- Performance targets remain unresolved.
- Signing infrastructure is unavailable.
- Required user approvals remain pending.
- Other release requirements remain incomplete.

### BLOCKED — RELEASE PREREQUISITES REQUIRED

Use when:

- Essential functionality fails.
- Critical security defects remain.
- Production builds fail.
- Required media or recording functionality is unavailable.
- Release prerequisites cannot be satisfied.

Do not fabricate readiness.

## 63. Release approval gate

Before public release:

- Present the final readiness report.
- Present actual installer information.
- Present actual test results.
- Present actual security findings.
- Present unresolved performance limitations.
- Present signing status.
- Present Windows compatibility limitations.
- Present remaining risks.
- Request explicit release approval.

Only after approval:

- Merge the approved release branch into main.
- Create the approved version tag.
- Prepare the final GitHub release.
- Attach approved release artifacts.
- Publish release notes.
- Publish checksums.
- Enable the verified signed update channel.

Do not automatically publish a production release.

## 64. Post-release maintenance strategy

Preserve semantic versioning.

```text
v1.0.0 — Initial production release
v1.0.1 — Bug fixes
v1.0.2 — Stability and security fixes
v1.1.0 — Backward-compatible features
v2.0.0 — Major architectural changes
```

Maintain:

- GitHub Issues.
- Bug-fix branches.
- Security updates.
- Dependency updates.
- Compatibility improvements.
- Performance improvements.
- Release notes.
- Signed update distribution.

Do not implement additional product features during Phase 10 unless required to resolve existing release blockers.

## 65. Cost and infrastructure requirements

Preserve the local-first architecture.

| Component            | Infrastructure requirement |
| -------------------- | -------------------------- |
| Device communication | Existing LAN               |
| Media streaming      | Peer-to-peer LAN           |
| Recording storage    | COM 2 local storage        |
| Database             | Local SQLite               |
| Diagnostics          | Local files and SQLite     |
| Application source   | GitHub repository          |
| CI/CD                | GitHub Actions             |
| Distribution         | GitHub Releases            |
| Updates              | Signed release artifacts   |
| Cloud server         | Not required               |

Requirements:

- Do not introduce mandatory paid cloud infrastructure.
- Do not introduce external media servers.
- Do not introduce subscription services.
- Verify applicable GitHub usage limits.
- Identify optional code-signing costs.
- Identify third-party licensing costs if applicable.
- Request approval before purchasing any service.

Do not guarantee zero distribution or maintenance costs without evaluating actual requirements.

## 66. Final out-of-scope requirements

Do not implement:

- Cloud media streaming.
- Internet-based remote desktop control.
- External relay servers.
- Cloud recording storage.
- Automatic recording uploads.
- Remote keyboard control.
- Remote mouse control.
- Arbitrary remote command execution.
- Unrestricted remote administration.
- Hidden screen capture.
- Hidden audio capture.
- Hidden recording.
- Application concealment.
- Screen-sharing exclusion.
- Meeting-platform detection bypass.
- Kernel drivers.
- AI transcription.
- AI recording summaries.
- Internal video editing.
- Mobile applications.
- macOS applications.
- Linux applications.

## 67. Final execution instructions

- Continue from the existing DualConnect repository.
- Verify all Phases 1–9 implementations.
- Preserve the approved project blueprint.
- Resolve remaining essential implementation defects.
- Remove production mock functionality.
- Complete frontend and Rust regression testing.
- Complete actual two-device validation.
- Validate supported Windows environments.
- Validate actual video and audio streaming.
- Validate automatic authorized recording.
- Validate actual MP4 files.
- Validate centralized management.
- Validate security controls.
- Evaluate final performance targets.
- Avoid unnecessary repetitive testing.
- Perform extended validation only where justified and approved.
- Preserve the lightweight COM 1 architecture.
- Preserve advanced management on COM 2.
- Preserve local recording storage.
- Preserve local permission boundaries.
- Prepare the production configuration.
- Generate Windows x64 EXE and MSI installers.
- Generate SHA-256 checksums.
- Complete GitHub Actions workflows.
- Complete secure updater configuration where prerequisites are available.
- Complete necessary documentation.
- Prepare DualConnect v1.0.0 release deliverables.
- Provide the final release readiness report.
- Obtain explicit approval before public release.

**Start DualConnect Phase 10 development now. Complete the production release preparation without introducing unnecessary features or architectural changes.**
