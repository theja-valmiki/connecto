# Security Policy

## Security Principles

DualConnect is designed around strict privacy, explicit user consent, and LAN-only operation:

- **LAN-Only Operation:** No mandatory cloud backend or internet connectivity during active sessions.
- **Explicit Consent:** No undisclosed screen capture, audio capture, or session recording.
- **No Security Bypass:** DualConnect must never bypass third-party DRM, application protections, or OS security controls.
- **Least-Privilege Tauri IPC:** Capabilities in `src-tauri/capabilities/default.json` grant only required window permissions (`core:default`), with no shell execution or unrestricted filesystem exposure.
- **Credential Protection:** Future device trust tokens and pairing secrets will use Windows DPAPI via `dualconnect-security`.

## Reporting a Vulnerability

Please do not open public issues with exploit details or sensitive host information. Contact the repository maintainers privately once the public GitHub repository and security contact channel are finalized.
