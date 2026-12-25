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
