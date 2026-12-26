# DualConnect — Security Design

## 1. Threat Model & Core Guarantees

- **LAN-Only Operation:** Sessions operate over local area network without mandatory cloud relay or internet access after installation.
- **Explicit Consent:** Screen capture, window capture, audio capture, and COM 2 local recording require explicit user authorization.
- **No Security Bypass:** Never bypass third-party screen-protection flags, DRM, UAC, Windows Defender, or Application Control policies.
- **Zero Secrets in Repository:** `.gitignore` excludes `.env*`, `*.pem`, `*.key`, `*.pfx`, `*.p12`, `*.db`, `*.sqlite*`, and `recordings/`.

## 2. Tauri 2 Capability Review (`src-tauri/capabilities/default.json`)

Phase 1 uses least-privilege window capabilities:

- Granted: `core:default` for window `"main"`.
- Excluded: No `shell:allow-execute`, no unrestricted `fs:*` scopes, no arbitrary command runners.

## 3. Rust Safety & IPC Hardening

- Workspace lints enforce `unsafe_code = "deny"`, `unwrap_used = "deny"`, `expect_used = "deny"`, and `panic = "deny"`.
- IPC commands accept strongly typed DTOs and return structured `CommandError` payloads (`code`, `message`, `recoverable`, `sourceModule`).
- Future pairing secrets and trust tokens will be encrypted at rest using Windows DPAPI (`dualconnect-security`).

## 4. Distribution & Installer Security Strategy

- **WebView2 Strategy:** Tauri 2 uses the Windows default WebView2 Evergreen Bootstrapper (`embedBootstrapper` / `downloadBootstrapper` depending on distribution config; the default Evergreen Bootstrapper requires internet access during installation only if Edge WebView2 Runtime is not already present on the target machine; offline fixed-runtime or offline bootstrapper strategies can be evaluated in Phase 10).
- **Code Signing:** Production Authenticode code signing (EV/OV certificate or Trusted Signing) is a **required future distribution milestone** before public Windows EXE/MSI distribution to satisfy Windows SmartScreen and Smart App Control trust checks. Windows security warnings and protections must never be disabled.

## Phase 2 delivery · 0.2.0

The recording picker requires an explicit selection. Playback accepts only a user-selected existing MP4 with a local drive path. The check rejects direct UNC and device paths. Drive mapping and junctions are not a storage sandbox. Diagnostic events exclude codes, captured material and file paths. Demo metadata is unencrypted and unsuitable for confidential data.

## Phase 3 · 0.3.0

The Windows application uses dpapi-store with its native Windows CurrentUser backend for one per-profile device credential and one optional peer pin. Private PKCS#8 keys are never sent over IPC. A local user account compromise remains outside this protection. Back up neither pairing codes nor decrypted key material in logs. A lost identity requires an explicit trust reset on the counterpart.

The self-signed device certificates are checked by rustls using per-connection trust roots, normal TLS 1.3 certificate and handshake signatures and exact certificate matching. An initial certificate received over TCP has no identity authority. Before any control frame, require both saved fingerprints or authenticate the six digits with [opaque-ke](https://github.com/meta/opaque-ke) 4.0.1. The server provisions its registration locally for the temporary password. Both sides use the ordered certificate fingerprints as OPAQUE identifiers and the TLS exporter as context. The implementation uses Ristretto255, TripleDH and SHA-512. See [RFC 9807](https://www.rfc-editor.org/rfc/rfc9807.html). The library reports a historical audit. That does not certify this application or this exact dependency version. Obtain an independent review of the composition before wider use.

The primary permits at most five fresh negotiation attempts per code and serializes failures with a one-second delay. The five-minute deadline covers approval. A successful pairing consumes the challenge. COM 1 must explicitly approve the fresh request. Local authorizations are separate and session-scoped. A trusted reconnect checks both identities again and clears grants. Revocation cancels the local task and clears the stored pin. Each device manages its own trust independently.

## Phase 4 screen sharing

Screen requests cannot start capture. The primary must select and confirm the source locally. Session teardown discards authorization. The Windows picker and capture indicator remain visible. Treat SDP as sensitive and keep it out of logs. An authorized recipient can independently copy visible information.

## Phase 5 application windows

Window titles and handles stay on COM 2. Only local window indices are selectable. An incoming offer cannot start capture before source confirmation or override the companion quality. The main WebView can request one encoded preview keyframe at a time. No preview is persisted. Both devices clear consent on session loss.

## Phase 6 audio

Only COM 1 can select and authorize a source. Pairing, saved trust, video and recording permissions do not grant audio. COM 2 may listen, suspend or request quality within a valid generation. The selected application scope includes child processes. System capture includes all sounds on the chosen render endpoint. No microphone, persistence of samples or automatic expansion of capture scope.

## Windows session boundaries

Local Windows lock, sleep or session detachment cancels LAN jobs. Recovery requires a fresh session and explicit sharing permission. The detached viewer can request local stops and cannot authorize capture. Notifications accept fixed event categories only.

## Phase 8 recording

Only COM 2 main-window commands may open the SQLite catalog or accept binary MP4 data. The recording gate checks role, session, source, independent scope and current token. Losing authorization invalidates queue admission. Grants are ephemeral. The recording library retains historical metadata and plain local media. Select a trusted local directory with appropriate Windows file permissions. No external servers are required. Obtain all necessary participant and organizational approvals before sharing or recording.

## Phase 9 boundaries

Management uses the established encrypted link, with independent session grants and local role checks. Paired identity alone grants no diagnostics. Native code checks the sender, envelope sequence, response ID, payload type, interval and event count. Raw messages never enter the diagnostic transport. Only the main window can request diagnostic storage. The console alone can import remote rows. Storage uses fixed paths and parameterized values. Local files inherit Windows profile protection. See [security review](PHASE_9_SECURITY_REPORT.md).
