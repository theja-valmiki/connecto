# DualConnect limitations

## 1.0.0-rc.1

This candidate is unsigned. Two pairing dependency advisories remain unresolved. Two-PC media, setup and migration, Windows 10, GPU reporting, end-to-end latency and endurance need validation. Signed updates are disabled. The original whole-application memory target was exceeded in earlier profiles. Later phases supersede historical implementation status below.

## Historical Phase 1 results

1. **Idle RAM Exceeds `<= 150 MB` Target With WebView2 Multi-Process Overhead:** On Windows 11 (`x86_64`), the release `dualconnect.exe` binary itself consumes `26.07–28.92 MB` working set (`5.06–5.12 MB` private), but Microsoft Edge WebView2 spawns 6 Chromium child processes bringing total idle memory to `399.32–402.49 MB` working set (`179.34–179.48 MB` private).
2. **Windows Smart App Control Sensitivity (`os error 4551`):** Local Rust compilation and unsigned binary execution require Smart App Control (`VerifiedAndReputablePolicyState`) to allow locally compiled developer binaries (`0` / Off on the verified host). Public Windows distribution will require Authenticode code signing.
3. **Windows 10 Untested:** Windows 10 compatibility is a target requirement, but only Windows 11 (`25H2` Build `26200.9974`) was tested in Phase 1.
4. **Installer Install/Uninstall Smoke Test Pending Approval:** NSIS (`1.48 MiB`) and MSI (`2.14 MiB`) installers were built and inspected, but live installation/uninstallation on the host awaits explicit user approval.
5. **Provisional Identifier & Licensing:** `com.dualconnect.desktop` is provisional, and `LICENSE` (proposed MIT) is pending explicit user approval.
6. **Code Signing Deferred:** Production Authenticode code signing is not configured in Phase 1 (`NotSigned`) and will be required prior to public Windows installer distribution.
7. **Future Phases Unimplemented:** LAN mDNS discovery, pairing, WGC screen capture, WASAPI audio capture, Direct3D 11, WebRTC streaming, SQLite storage, DPAPI protection, and COM 2 recording are skeleton libraries returning `NOT_IMPLEMENTED`.

## Phase 2.1 update, 25 December 2026

The preceding entries are historical. MIT is selected and the copyright holder remains unconfirmed. One of three complete release runs exceeded two seconds to IPC readiness. Summed working set exceeded the original RAM target in all twelve idle samples, including after 15 minutes. See the [minimal comparison and measurements](PHASE_2_BASELINE_REPORT.md). Windows 10, installer smoke tests and production signing remain outstanding.

## Phase 2.2 update

The remote MIT license resolves ownership for this repository. The idle RAM and startup exceptions remain unapproved. The shell was exercised at 125% on Windows 11. Additional Windows versions and scales are unverified. Three first-run child PIDs remained at the three-second shutdown check and disappeared later. Theme changes temporarily increased private memory. See [performance evidence](PHASE_2_2_PERFORMANCE_REPORT.md). CSP is now restricted. Native ping length limits, console redaction and unused opener registration still need review.

## Phase 2.3 update

Total idle RAM still exceeds 150 MB. No exception has been accepted. See the [benchmark report](PHASE_2_3_PERFORMANCE_REPORT.md) for first-launch variability and memory retained after interaction. Windows 10, additional scaling configurations, signing and live installer tests remain outstanding. Tests used a separate app identifier for data isolation.

Display names are editable local metadata. A stale window must reload if another instance saves different preferences. Recovery backups may contain private data. Settings and role guards do not authorize remote access. The opener plugin remains registered without additional privileges. Diagnostic ping length and production error redaction were tightened in this step.

## Phase 2 delivery · 0.2.0

No real pairing, synchronization, streaming, recording, remote control or update installation. Local library entries are simulated metadata. WebView storage can be cleared independently of native preferences. See [validation](PHASE_2_TEST_REPORT.md) and [readiness](PHASE_3_READINESS.md).

## Phase 3 · 0.3.0

Physical two-device multicast, adapter changes, sleep and wake, firewall prompts, and trusted reconnection across real Wi-Fi loss remain pending. Current trust supports one counterpart per profile. Remember on each device. A changed identity requires local verification and explicit removal. Matching application versions are required. No production security assessment, media transport or remote control is included. The Phase 2 memory and startup findings remain open.

## Phase 4 screen sharing

Two-device playback, actual hardware selection, driver fallback, DPI and resize behavior, detached transitions and sleep or adapter changes require Windows device validation. A stalled native transform may delay worker exit. UDP filtering or unavailable H.264 Main support can prevent playback. Audio, outgoing companion video and recording remain outside this phase.

## Phase 5 application windows

COM 2 preview refreshes on encoded keyframes during delivery. It requires WebCodecs and may lag the remote picture. The local list is limited to 128 windows and omits untitled or inaccessible applications. If the title changes before selection, refresh the list. Windows may suppress protected frames. Two-machine simultaneous bandwidth and hardware performance remain unverified.

## Phase 6 audio

Process capture depends on Windows build and activation support. An application may render through an unrelated broker outside the selected process tree. Protected or inactive content can produce silence. Output selection depends on WebView2 permissions. Independent jitter buffers can introduce residual A/V skew.

## Windows integration

Desktop membership depends on documented COM support and window events. A lock or suspend ends the active session. Windows may suppress native notifications. Physical-device validation is tracked in [Phase 8 readiness](PHASE_8_READINESS.md).

## Phase 8 recording

The earlier simulation notes describe older milestones. The 0.7.0 library reads native recording metadata. Browser H.264 and AAC availability depends on WebView2. Changes in format or interruption can create separate parts. An incomplete tail, including data still inside the codec at abrupt revocation, may be lost. A partial without a complete fragment cannot be played. Cloud directory detection covers common names and OneDrive environment paths, not every third-party sync tool. Verify the selected output folder. See [validation](PHASE_8_REPORT.md).

## Phase 9

Detailed telemetry requires an active console. GPU counters, complete device network rates and capture-to-display latency remain unverified or unavailable. Logs use logical UTC day buckets and a 10,000-row cap per profile. The console shows the latest 500 records. Unacknowledged history follows the primary profile across approved peers. Remote configuration currently covers only monitoring cadence. Signed updates are disabled. See [readiness](PHASE_10_READINESS.md).
