# DualConnect — Phase 11: Existing Implementation Audit, Self-Signing & Development Readiness

## 1. Objective

- Act as a Senior Software Architect, Rust Developer, Windows Application Engineer, Security Engineer and Release Engineer.
- Continue development of the existing DualConnect application.
- Review all functionality implemented during Phases 1–10.
- Establish the existing implementation baseline for upcoming development phases.
- Identify reusable functionality, dependencies and architectural limitations.
- Implement Windows self-signed Authenticode signing.
- Automate signed Windows executable and installer generation.
- Establish a consistent development signing identity.
- Prepare the application for Phase 12 development.
- Preserve existing functionality and application data.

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
feature/phase-11-development-signing
```

Requirements:

- Inspect existing repository status.
- Verify Phase 10 implementation.
- Identify the latest verified integration commit.
- Continue from the existing verified codebase.
- Preserve existing Git history.
- Preserve the MIT license.
- Preserve unrelated user changes.
- Commit implementation changes separately.
- Do not force-push.
- Do not merge into main without approval.
- Do not overwrite existing release tags.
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
├── PHASE_10_REPORT.md
├── RELEASE_READINESS.md
├── RELEASE_GUIDE.md
├── SECURITY_DESIGN.md
└── KNOWN_LIMITATIONS.md
```

Review actual available documents.

Requirements:

- Verify actual implementation rather than relying solely on previous reports.
- Identify completed features.
- Identify partially implemented features.
- Identify reusable modules.
- Identify production mocks and placeholder implementations.
- Identify existing architectural limitations.
- Identify unresolved defects.
- Identify existing signing configurations.
- Identify existing installer configurations.
- Identify existing updater configurations.
- Identify dependencies requiring changes during upcoming phases.

Do not rewrite completed features unnecessarily.

## 4. Existing technology stack

Preserve the existing architecture.

| Layer                   | Technology                           |
| ----------------------- | ------------------------------------ |
| Desktop framework       | Tauri 2                              |
| Frontend                | React + TypeScript                   |
| Build system            | Vite                                 |
| UI framework            | Material UI                          |
| State management        | Zustand                              |
| Native backend          | Rust                                 |
| Async runtime           | Tokio                                |
| Windows integration     | windows-rs                           |
| Screen capture          | Windows Graphics Capture             |
| Graphics processing     | Direct3D 11                          |
| Video encoding          | H.264                                |
| Audio capture           | WASAPI                               |
| Streaming audio         | Opus                                 |
| Recording audio         | AAC                                  |
| Media transport         | WebRTC                               |
| Recording format        | MP4                                  |
| Database                | SQLite                               |
| Credential protection   | Windows DPAPI                        |
| Discovery               | mDNS                                 |
| Logging                 | tracing + tracing-appender           |
| Frontend testing        | Vitest + React Testing Library       |
| Native testing          | Cargo Test                           |
| CI/CD                   | GitHub Actions                       |
| Installers              | NSIS EXE + MSI                       |
| Windows signing         | Authenticode                         |
| Development certificate | Self-signed code-signing certificate |
| Signing tools           | PowerShell + Windows SignTool        |
| License                 | MIT                                  |

Do not introduce a new application framework or major architectural changes without approval.

## 5. Phase 11 development roadmap

| Step  | Feature                                       |
| ----- | --------------------------------------------- |
| 11.1  | Existing implementation audit                 |
| 11.2  | Upcoming architecture and migration planning  |
| 11.3  | Existing signing infrastructure review        |
| 11.4  | Development certificate generation            |
| 11.5  | Secure certificate and private-key management |
| 11.6  | Windows executable signing                    |
| 11.7  | NSIS and MSI installer signing                |
| 11.8  | Automated signed build scripts                |
| 11.9  | Development computer certificate trust setup  |
| 11.10 | GitHub Actions signing preparation            |
| 11.11 | Essential functional validation               |
| 11.12 | Documentation and Phase 12 readiness          |

Implement all steps sequentially.

Do not stop after every intermediate step unless a genuine blocker requires user input.

## 6. Phase 11.1 — Existing implementation audit

Review the following modules.

| Module              | Review requirements                   |
| ------------------- | ------------------------------------- |
| Application shell   | Existing UI and navigation            |
| Role management     | COM 1 and COM 2 initialization        |
| Preferences         | Persistence and migration             |
| Device identity     | Existing identity generation          |
| Discovery           | mDNS and manual IP                    |
| Networking          | Existing connection architecture      |
| Signaling           | Existing WebRTC negotiation           |
| Pairing             | Code verification and authentication  |
| Security            | Encryption and authorization          |
| Screen capture      | Windows capture implementation        |
| Audio capture       | WASAPI implementation                 |
| Media transport     | WebRTC implementation                 |
| Recording           | Existing recording pipeline           |
| Storage             | SQLite and filesystem                 |
| Diagnostics         | Existing logging infrastructure       |
| Windows integration | Native Windows functionality          |
| Installer           | Existing NSIS and MSI configuration   |
| Updater             | Existing Tauri updater implementation |
| CI/CD               | Existing GitHub Actions workflows     |

Requirements:

- Identify actual module paths.
- Identify dependencies between modules.
- Identify existing public interfaces.
- Identify reusable implementations.
- Identify required modifications for upcoming phases.
- Preserve existing application behavior.
- Do not remove functionality during the audit.
- Document unsupported capabilities accurately.

## 7. Phase 11.2 — Upcoming architecture and migration planning

Prepare the implementation plan for upcoming development phases.

```text
Phase 11 — Existing Implementation Audit and Self-Signing
    |
Phase 12 — Role-Based UI and Self-Hosted P2P Connectivity
    |
Phase 13 — Screen and System Audio Streaming
    |
Phase 14 — Chat & Suggestions
    |
Phase 15 — Authorized Remote Mouse and Keyboard Control
    |
Phase 16 — Recording Engine
    |
Phase 17 — Media Management
    |
Phase 18 — Auto-Update and Mandatory Update Policy
    |
Phase 19 — Final Integration and Deployment
```

### Upcoming architecture

```text
                  DualConnect
                       |
                Single Installer
                       |
              First Launch Role Setup
                       |
          ┌────────────┴────────────┐
          |                         |
        COM 1                     COM 2
     Primary Client          Management Console
          |                         |
          ├── Username              ├── Home
          ├── Waiting Screen        ├── Chat & Suggestions
          ├── Read-only Chat        ├── Media
          ├── Settings              ├── Logs
          └── Connection Status     ├── Settings
                                    ├── Embedded Signaling
                                    └── Connection Status
          |                         |
          └────── Secure WebRTC ────┘
                       |
             LAN / Different Networks
                       |
                COM 2 Local Storage
                       |
                  MP4 Recordings
```

Review the existing architecture against the upcoming requirements:

- COM 2 embedded WebSocket signaling server.
- Removal of mandatory external Render signaling dependency.
- LAN and cross-network connectivity.
- Zero-cost infrastructure target.
- Direct WebRTC connectivity.
- STUN integration.
- TURN fallback where required.
- Permanent authenticated device pairing.
- COM 2 device selection.
- Single active session.
- COM 1 simplified role-based UI.
- COM 2 centralized management.
- Read-only Chat & Suggestions on COM 1.
- Authorized remote mouse and keyboard control.
- COM 2-only recording.
- 480p MP4 recording.
- Username-based recording filenames.
- Date-wise recording storage.
- Connection status indicators.
- Centralized connection logs.
- Mandatory application updates within five days of verified download, subject to active-recording protection.

These are upcoming development requirements.

Identify the implementation impact only.

Do not implement these features during Phase 11.

## 8. Phase 11.3 — Existing signing infrastructure review

Review existing signing-related configuration.

```text
src-tauri/
├── Cargo.toml
├── tauri.conf.json
├── capabilities/
└── icons/

.github/
└── workflows/

scripts/

package.json
.gitignore
```

Requirements:

- Inspect existing Windows Authenticode configuration.
- Inspect existing Tauri updater signing configuration.
- Inspect existing certificate references.
- Inspect existing publisher information.
- Inspect existing installer signing configuration.
- Inspect existing GitHub Actions signing configuration.
- Identify missing signing prerequisites.
- Identify available Windows SDK and SignTool installations.
- Identify existing signed and unsigned artifacts.
- Reuse existing valid signing infrastructure where available.

Distinguish between:

| Signing mechanism     | Purpose                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| Windows Authenticode  | Windows executable and installer integrity and publisher identification |
| Tauri updater signing | Verification of application update artifacts                            |
| SHA-256 checksums     | Artifact integrity verification                                         |

Do not treat these mechanisms as interchangeable.

## 9. Phase 11.4 — Development certificate generation

Implement a dedicated self-signed Windows code-signing certificate for DualConnect internal development.

Requirements:

- Use Windows-supported certificate generation mechanisms.
- Use PowerShell `New-SelfSignedCertificate` or an approved equivalent.
- Generate a certificate suitable for code signing.
- Use SHA-256.
- Use RSA 3072-bit or another supported secure configuration.
- Include the Code Signing Extended Key Usage.
- Use consistent DualConnect development publisher information.
- Configure an appropriate certificate validity period.
- Record the certificate thumbprint.
- Record the certificate expiration date.
- Reuse the same valid certificate across subsequent development builds.
- Detect an existing valid development certificate before generating another certificate.
- Do not regenerate the certificate on every build.
- Do not impersonate a verified company or publisher.

Suggested certificate identity:

```text
CN=DualConnect Development
```

Suggested certificate location:

```text
Cert:\CurrentUser\My
```

Use an existing approved certificate identity if already configured.

## 10. Phase 11.5 — Certificate and private-key management

Maintain secure separation between public certificate information and private signing credentials.

| File or resource       | Purpose                                                         |
| ---------------------- | --------------------------------------------------------------- |
| Public CER certificate | Authorized development computer trust setup                     |
| Private signing key    | Signing executable and installer artifacts                      |
| PFX certificate        | Optional protected signing certificate backup or CI integration |
| Certificate thumbprint | Certificate selection                                           |
| Certificate password   | Protected secret where applicable                               |

Requirements:

- Store private signing keys securely.
- Prefer non-exportable private keys for local-only signing where practical.
- Use protected exportable certificates only when required for approved backup or CI signing.
- Store exported private signing credentials outside the repository.
- Protect PFX files with strong passwords.
- Do not store passwords in source code.
- Do not store passwords in build scripts.
- Do not expose signing credentials in terminal output.
- Do not expose signing credentials in GitHub Actions logs.
- Do not distribute private signing keys to COM 1 or COM 2 test computers.
- Export only the public certificate for development computer trust setup.
- Document certificate backup, expiration, renewal and replacement.
- Document certificate compromise recovery procedures.

Add appropriate exclusions to `.gitignore`.

```gitignore
*.pfx
*.p12
*.key
*.pvk
*.snk
*.pem
.env
.env.*
```

Preserve explicitly approved public certificates and updater public keys where required.

Do not remove existing valid security configuration.

## 11. Phase 11.6 — Windows executable signing

Implement Windows Authenticode signing using Windows SignTool or a supported equivalent.

Requirements:

- Detect Windows SignTool availability.
- Use an installed Windows SDK.
- Select the configured certificate using its thumbprint.
- Use SHA-256 file digest.
- Use SHA-256 timestamp digest when timestamping is configured.
- Support an approved RFC 3161 timestamp service where available.
- Sign the actual release application executable.
- Sign applicable project-owned native executable and DLL artifacts.
- Preserve existing valid third-party signatures.
- Do not modify executable contents after signing.
- Verify signatures after signing.
- Report actual signing results.
- Fail the signed build process if required signing fails.

Example signing command:

```powershell
signtool.exe sign `
  /sha1 $CertificateThumbprint `
  /s My `
  /fd SHA256 `
  $ExecutablePath
```

Use the actual certificate store and artifact paths.

Timestamping must be configurable. Document limitations when trusted timestamping is unavailable.

## 12. Phase 11.7 — NSIS and MSI installer signing

Generate and sign both Windows installer formats.

| Format   | Purpose                                   |
| -------- | ----------------------------------------- |
| NSIS EXE | Standard interactive Windows installation |
| MSI      | Windows Installer-based deployment        |

Requirements:

- Preserve existing Tauri bundling configuration.
- Sign the application executable before packaging.
- Ensure installers contain the signed application executable.
- Sign the final NSIS installer.
- Sign the final MSI installer.
- Integrate signing into the existing Tauri build and bundling lifecycle.
- Use supported Tauri signing hooks or equivalent build integration.
- Verify the final installer signatures.
- Preserve application version metadata.
- Preserve application branding.
- Preserve application identifier.
- Preserve installer upgrade behavior.
- Preserve standard Windows installation behavior.
- Maintain a single installer architecture for both COM 1 and COM 2.
- Do not generate separate role-specific applications.

Expected artifacts:

```text
DualConnect_<version>_x64-setup.exe
DualConnect_<version>_x64_en-US.msi
```

Use the actual generated filenames.

Do not overwrite existing published release artifacts.

## 13. Phase 11.8 — Automated signed build scripts

Create or update reusable PowerShell scripts.

Suggested structure:

```text
scripts/
├── generate-certificate.ps1
├── sign-build.ps1
├── verify-signature.ps1
├── export-public-certificate.ps1
├── build-signed.ps1
└── generate-checksums.ps1
```

Reuse equivalent existing scripts where available.

### generate-certificate.ps1

Requirements:

- Detect an existing valid development certificate.
- Generate a certificate only when required.
- Validate code-signing suitability.
- Return the certificate thumbprint.
- Report certificate expiration.
- Prevent accidental certificate replacement.

### sign-build.ps1

Requirements:

- Locate the configured signing certificate.
- Locate Windows SignTool.
- Accept actual artifact paths.
- Sign supported artifacts.
- Preserve existing third-party signatures.
- Return actionable errors.
- Fail when required signing fails.

### verify-signature.ps1

Requirements:

- Verify Authenticode signatures.
- Verify signer identity.
- Verify expected certificate thumbprint.
- Verify artifact integrity.
- Distinguish cryptographic signature validity from certificate trust.
- Report timestamp information where available.
- Reject missing or unexpected signatures.

### export-public-certificate.ps1

Requirements:

- Export the public development certificate.
- Do not export the private signing key.
- Generate a public CER file.
- Display the expected certificate thumbprint.

### generate-checksums.ps1

Requirements:

- Generate SHA-256 checksums.
- Use final signed artifacts.
- Record actual filenames.
- Record actual hashes.
- Generate `SHA256SUMS.txt`.

### build-signed.ps1

Requirements:

- Validate signing prerequisites.
- Locate or initialize the approved development certificate.
- Execute the existing frontend and Tauri build commands.
- Sign project-owned application binaries before bundling.
- Generate NSIS and MSI installers.
- Sign final installers.
- Verify final signatures.
- Generate SHA-256 checksums.
- Display actual artifact paths.
- Display actual artifact sizes.
- Return a nonzero exit code when a required step fails.

Expected build command:

```powershell
.\scripts\build-signed.ps1
```

Optionally expose the same workflow through `package.json`.

```bash
npm.cmd run tauri:build:signed
```

Do not replace existing build commands unnecessarily.

## 14. Signed development build workflow

Implement the following workflow.

```text
Source Code Changes
        |
        v
Validate Signing Prerequisites
        |
        v
Locate Existing Development Certificate
        |
        v
Frontend Production Build
        |
        v
Rust Release Compilation
        |
        v
Sign Application Executable
        |
        v
Generate NSIS and MSI Installers
        |
        v
Sign Final Installers
        |
        v
Verify Authenticode Signatures
        |
        v
Generate SHA-256 Checksums
        |
        v
Signed Development Artifacts
```

Requirements:

- Use the same development signing identity across upcoming phases.
- Avoid manual signing after every development build.
- Do not report a successful signed build when required signatures are missing.
- Preserve the existing unsigned development workflow where appropriate.
- Clearly distinguish signed and unsigned artifacts.
- Do not silently fall back to unsigned installers.

## 15. Phase 11.9 — Development computer certificate trust setup

Prepare the public certificate for authorized internal development computers.

```text
Development Computer
        |
        ├── Private Signing Certificate
        |
        ├── Signed DualConnect Installers
        |
        └── Public Development Certificate
                       |
             ┌─────────┴─────────┐
             |                   |
           COM 1               COM 2
       Public Certificate  Public Certificate
       Approved Trust      Approved Trust
```

Requirements:

- Export the public development certificate.
- Document the certificate thumbprint.
- Document how to independently verify the certificate identity.
- Document the one-time Windows certificate trust setup.
- Use the appropriate Windows certificate stores for the self-signed development certificate.
- Require explicit administrator approval before modifying machine-wide certificate trust.
- Explain the security implications of trusting a self-signed certificate.
- Do not silently install trusted certificates.
- Do not automatically modify certificate trust during application installation.
- Do not distribute the private signing key.
- Document how to remove the development certificate from trusted stores.
- Document certificate replacement and expiration handling.

The development certificate is intended for authorized internal development and testing only.

## 16. Windows Defender and SmartScreen compatibility

Requirements:

- Use legitimate Windows Authenticode signing.
- Maintain consistent development publisher information.
- Preserve normal Windows security behavior.
- Review unnecessary installer actions that may cause compatibility problems.
- Review actual security warnings where encountered.
- Record the actual Windows security detection or warning.
- Use official Microsoft false-positive submission procedures when necessary.
- Preserve Windows Defender protection.
- Preserve SmartScreen protection.
- Preserve Smart App Control protection.

Do not implement:

- Automatic antivirus exclusions.
- Antivirus disabling.
- Security policy weakening.
- SmartScreen bypass.
- Security detection evasion.
- Silent certificate trust installation.
- Application concealment.

Self-signing does not guarantee Windows Defender acceptance, SmartScreen reputation or publicly verified publisher status.

Document actual limitations.

## 17. Phase 11.10 — GitHub Actions signing preparation

Review existing GitHub Actions workflows.

```text
.github/workflows/
├── ci.yml
└── release.yml
```

Requirements:

- Preserve existing CI functionality.
- Preserve existing release workflows.
- Prepare reusable signing integration.
- Support Windows runners.
- Support approved certificate provisioning.
- Use GitHub Actions secrets for private signing credentials where CI signing is authorized.
- Prevent signing secrets from being exposed to untrusted pull requests.
- Apply least-privilege workflow permissions.
- Remove temporary private signing credentials after workflow completion.
- Verify final artifact signatures.
- Generate checksums after signing.
- Preserve manual release approval.
- Do not publish a production release.

Suggested secret names, if required:

```text
WINDOWS_SIGNING_PFX_BASE64
WINDOWS_SIGNING_PFX_PASSWORD
WINDOWS_SIGNING_CERT_THUMBPRINT
```

If CI signing credentials are unavailable:

- Complete local signing functionality.
- Prepare the workflow configuration.
- Document missing prerequisites.
- Mark hosted signing validation as pending.

Do not fabricate GitHub Actions execution results.

## 18. Future Tauri updater compatibility

Prepare the signing architecture for Phase 18.

Requirements:

- Preserve existing Tauri updater configuration.
- Identify existing updater public-key configuration.
- Identify existing updater private-key management.
- Keep Windows Authenticode and Tauri updater signing separate.
- Ensure final Windows artifact signing occurs before generating corresponding updater signatures.
- Do not modify updater artifacts after their updater signatures are generated.
- Preserve existing signed update verification.
- Preserve application version compatibility.
- Preserve existing release metadata.

Do not implement the five-day mandatory update policy during Phase 11.

Do not accept unsigned update artifacts.

## 19. Application versioning

Review current application version references.

```text
package.json
package-lock.json
src-tauri/Cargo.toml
src-tauri/tauri.conf.json
Cargo.lock
README.md
CHANGELOG.md
Release Workflow
```

Requirements:

- Identify the actual existing application version.
- Preserve existing semantic versioning.
- Keep version references consistent.
- Preserve existing application identifiers.
- Preserve database schema versions.
- Preserve preference schema versions.
- Preserve protocol-version handling.
- Do not reset existing application data.
- Do not overwrite existing version tags.
- Do not introduce a new production version without approval.

Use an appropriate development or prerelease version only where required and compatible with the existing versioning strategy.

## 20. Phase 11.11 — Essential functional validation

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

Signed application build:

```powershell
.\scripts\build-signed.ps1
```

Signature inspection:

```powershell
Get-AuthenticodeSignature -FilePath $ArtifactPath
```

Signature verification:

```powershell
signtool.exe verify /pa /v $ArtifactPath
```

Checksum verification:

```powershell
Get-FileHash -Algorithm SHA256 $ArtifactPath
```

Requirements:

- Verify actual application compilation.
- Verify actual application executable generation.
- Verify actual NSIS installer generation.
- Verify actual MSI installer generation.
- Verify application executable signature.
- Verify NSIS installer signature.
- Verify MSI installer signature.
- Verify expected signer identity.
- Verify artifact integrity.
- Verify certificate trust on an authorized development computer where available.
- Verify the application launches successfully.
- Verify existing role selection remains functional.
- Verify existing application settings remain intact.
- Record actual validation results.

Run relevant existing regression tests when signing-related changes affect application functionality.

Do not perform:

- Idle resource sampling.
- Soak testing.
- Eight-hour endurance testing.
- Repetitive performance benchmarking.
- Complete two-device media regression testing.

Mark unavailable hardware-dependent validation as pending.

## 21. Installer and upgrade compatibility

Validate the signed development installer using a controlled Windows environment.

Requirements:

- Preserve existing installation paths.
- Preserve existing application identifier.
- Preserve existing installer upgrade behavior.
- Preserve role preferences.
- Preserve device identity.
- Preserve trusted-device information.
- Preserve SQLite databases.
- Preserve recording files.
- Preserve diagnostic logs.
- Preserve existing application settings.
- Preserve standard uninstall behavior.
- Prevent accidental data loss.
- Document compatibility limitations when upgrading from an unsigned installation.

Obtain approval before installing or uninstalling software on the user's actual system.

Do not silently remove existing installations or application data.

## 22. Release artifact integrity

Generate SHA-256 checksums for final signed development artifacts.

Expected output:

```text
Signed Development Artifacts/
├── DualConnect_<version>_x64-setup.exe
├── DualConnect_<version>_x64_en-US.msi
├── DualConnect-Development.cer
└── SHA256SUMS.txt
```

Requirements:

- Use actual generated files.
- Record actual artifact paths.
- Record actual artifact sizes.
- Record actual SHA-256 hashes.
- Record actual signing status.
- Record certificate thumbprint.
- Record certificate expiration.
- Do not include private signing credentials.
- Do not generate placeholder installer files.
- Do not publish incomplete artifacts.

## 23. Phase 11.12 — Documentation and Phase 12 readiness

Create or update necessary documentation.

```text
docs/
├── PHASE_11_BASELINE_REPORT.md
├── DEVELOPMENT_SIGNING_GUIDE.md
├── CERTIFICATE_TRUST_GUIDE.md
├── SIGNED_BUILD_GUIDE.md
├── PHASE_11_SIGNING_REPORT.md
├── PHASE_11_REPORT.md
└── PHASE_12_READINESS.md
```

Reuse and consolidate existing documentation where appropriate.

### PHASE_11_BASELINE_REPORT.md

Include:

- Existing implementation status.
- Existing architecture.
- Existing module inventory.
- Reusable functionality.
- Existing networking implementation.
- Existing media implementation.
- Existing recording implementation.
- Existing signing configuration.
- Existing updater configuration.
- Known limitations.
- Required upcoming architectural changes.

### DEVELOPMENT_SIGNING_GUIDE.md

Include:

- Certificate generation.
- Certificate selection.
- Private-key management.
- Public certificate export.
- Certificate expiration.
- Certificate renewal.
- Certificate replacement.
- Certificate security limitations.

### CERTIFICATE_TRUST_GUIDE.md

Include:

- Authorized development computer prerequisites.
- Public certificate verification.
- Certificate thumbprint verification.
- Approved Windows trust setup.
- Administrator approval requirements.
- Certificate removal.
- Certificate replacement.
- Security considerations.

### SIGNED_BUILD_GUIDE.md

Include:

- Required development tools.
- Windows SDK requirements.
- SignTool requirements.
- Signed build command.
- Artifact output locations.
- Signature verification commands.
- Checksum verification commands.
- Common build and signing errors.

### PHASE_11_SIGNING_REPORT.md

Include:

- Certificate generation status.
- Certificate identity.
- Certificate thumbprint.
- Certificate expiration.
- Application signing status.
- NSIS signing status.
- MSI signing status.
- Signature verification results.
- Actual artifact paths.
- Actual artifact sizes.
- Actual SHA-256 checksums.
- GitHub Actions signing readiness.
- Known signing limitations.

### PHASE_12_READINESS.md

Include:

- Existing implementation baseline.
- Reusable networking modules.
- Reusable pairing modules.
- Existing WebRTC implementation.
- Existing UI architecture.
- Required COM 2 embedded WebSocket changes.
- Cross-network connectivity prerequisites.
- Zero-cost infrastructure limitations.
- Required Phase 12 modifications.
- Existing signing readiness.
- Remaining blockers.

## 24. Final acceptance criteria

### Existing implementation

- [ ] Existing repository reviewed.
- [ ] Phase 10 implementation reviewed.
- [ ] Existing architecture documented.
- [ ] Reusable modules identified.
- [ ] Existing networking implementation reviewed.
- [ ] Existing pairing implementation reviewed.
- [ ] Existing WebRTC implementation reviewed.
- [ ] Upcoming migration plan prepared.

### Development certificate

- [ ] Valid development code-signing certificate available.
- [ ] Consistent development publisher configured.
- [ ] Certificate thumbprint recorded.
- [ ] Certificate expiration recorded.
- [ ] Private signing credentials protected.
- [ ] Public certificate exported.
- [ ] Certificate trust procedure documented.

### Signing

- [ ] Application executable signed.
- [ ] Application executable signature verified.
- [ ] NSIS installer generated.
- [ ] NSIS installer signed.
- [ ] NSIS installer signature verified.
- [ ] MSI installer generated.
- [ ] MSI installer signed.
- [ ] MSI installer signature verified.
- [ ] Final SHA-256 checksums generated.

### Development automation

- [ ] Reusable signing scripts implemented.
- [ ] Single signed build command available.
- [ ] Existing build workflow preserved.
- [ ] Signing failures handled.
- [ ] GitHub Actions signing integration prepared.
- [ ] Future updater signing compatibility reviewed.

### Development readiness

- [ ] Existing application builds successfully.
- [ ] Existing application functionality preserved.
- [ ] Existing application data preserved.
- [ ] Essential validation completed.
- [ ] Known limitations documented.
- [ ] Phase 11 report completed.
- [ ] Phase 12 readiness report completed.

## 25. Final Phase 11 report

Provide a concise final report containing:

### Project information

- Application name.
- Current application version.
- Git branch.
- Git commit.
- Existing architecture.
- Development environment.

### Implementation

- Completed implementation audit.
- Reusable modules.
- Newly added scripts.
- Modified files.
- Dependencies added or removed.
- Signing infrastructure changes.

### Certificate information

- Certificate subject.
- Certificate thumbprint.
- Certificate expiration.
- Certificate storage location.
- Public certificate path.
- Timestamping status.
- Trust setup status.

Do not include private keys or certificate passwords.

### Build and signing results

- Application executable path.
- Application executable signing status.
- NSIS installer path.
- NSIS installer signing status.
- MSI installer path.
- MSI installer signing status.
- Actual artifact sizes.
- SHA-256 checksums.
- Signature verification results.

### Remaining issues

- Existing implementation limitations.
- Signing limitations.
- Unverified functionality.
- Missing prerequisites.
- Required user approvals.
- Phase 12 blockers.

## 26. Phase 11 readiness classification

Select exactly one final status:

```text
READY FOR PHASE 12

PARTIALLY READY — ACTION REQUIRED

BLOCKED — DEVELOPMENT PREREQUISITES REQUIRED
```

### READY FOR PHASE 12

Use only when:

- Existing implementation audit is complete.
- Existing application builds successfully.
- Development certificate is available.
- Signed development installers are generated.
- Required signatures are verified.
- Essential functionality remains intact.
- No unresolved critical development blockers remain.

### PARTIALLY READY — ACTION REQUIRED

Use when:

- Existing implementation audit is complete.
- Signing functionality is substantially implemented.
- Certificate trust setup remains pending.
- Hosted CI signing remains unverified.
- Installer validation remains pending.
- Other noncritical development prerequisites remain incomplete.

### BLOCKED — DEVELOPMENT PREREQUISITES REQUIRED

Use when:

- Existing application fails to build.
- Required signing tools are unavailable.
- Certificate generation fails.
- Required executable or installer signing fails.
- Required signatures cannot be verified.
- Critical existing implementation defects prevent further development.

Do not fabricate readiness.

## 27. Cost and infrastructure requirements

| Component                     | Requirement                            |
| ----------------------------- | -------------------------------------- |
| Application development       | Existing repository                    |
| Windows code signing          | Self-signed development certificate    |
| Certificate generation        | Windows PowerShell                     |
| Signing tools                 | Windows SDK SignTool                   |
| Build automation              | Existing local development environment |
| CI/CD                         | Existing GitHub Actions                |
| Paid code-signing certificate | Not required for internal development  |
| Cloud infrastructure          | Not required for Phase 11              |

Requirements:

- Target zero additional development signing cost.
- Do not purchase signing certificates.
- Do not introduce paid signing services.
- Do not introduce new cloud infrastructure.
- Verify applicable GitHub usage limits.
- Document optional future production signing costs.
- Request approval before purchasing any service.

## 28. Out-of-scope requirements

Do not implement during Phase 11:

- New role-based UI.
- COM 2 embedded WebSocket server.
- Render replacement.
- Cross-network connectivity.
- Cloudflare Tunnel integration.
- STUN/TURN enhancements.
- New pairing functionality.
- Chat & Suggestions.
- Remote mouse and keyboard control.
- New screen capture functionality.
- New recording functionality.
- New media management functionality.
- Mandatory five-day update policy.
- Major architectural changes.
- Unnecessary dependency upgrades.
- Production release publication.
- Antivirus exclusions.
- Security detection bypass.
- Extended performance testing.

## 29. Final execution instructions

- Continue from the existing DualConnect repository.
- Verify previously completed Phases 1–10.
- Preserve the existing architecture.
- Preserve existing application functionality.
- Complete the implementation audit.
- Prepare the upcoming development migration plan.
- Review existing signing infrastructure.
- Generate or reuse a valid development code-signing certificate.
- Implement Windows Authenticode signing.
- Secure private signing credentials.
- Implement automated signed development builds.
- Generate actual signed NSIS and MSI installers.
- Verify actual executable and installer signatures.
- Generate SHA-256 checksums.
- Document authorized development computer certificate trust setup.
- Prepare GitHub Actions signing integration.
- Preserve future Tauri updater compatibility.
- Perform only essential functional validation.
- Complete Phase 11 documentation.
- Generate the final Phase 11 readiness report.
- Do not proceed to Phase 12 automatically.
- Do not publish a production release without approval.

**Start DualConnect Phase 11 development now. Complete the existing implementation audit, Windows self-signing and automated signed development build infrastructure before proceeding to Phase 12.**
