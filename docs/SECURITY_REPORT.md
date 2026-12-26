# Security review for 1.0.0-rc.1

## Dependency findings

The npm audit returned zero vulnerabilities. RustSec cargo-audit 0.23.0 reported three advisories initially. Upgrading rusqlite 0.37 to 0.44 moved bundled libsqlite3-sys from 0.35 to 0.41. The repeat lockfile scan no longer reported RUSTSEC-2026-0459. SQLite integer conversions now reject values outside representable ranges. No schema migration was introduced.

Two advisories remain open in the Windows dependency graph.

| Advisory          | Locked package         | RustSec patched range |
| ----------------- | ---------------------- | --------------------- |
| RUSTSEC-2026-0387 | crypto-bigint 0.5.5    | >=0.7.6               |
| RUSTSEC-2026-0620 | curve25519-dalek 4.1.3 | >=5.1.0               |

The affected versions are brought in through opaque-ke 4.0.1 and its dependencies. The next major opaque-ke found during review was a prerelease. No manual cryptographic changes or unreviewed protocol upgrade were made. These are unresolved release blockers. A lockfile finding alone does not establish application exploitability. Review a supported dependency upgrade, rerun the audit and verify pairing, pinning and revocation. The audit also reported unmaintained packages. Recheck the target-specific graph during the next review.

## Controls and scope

The session projections in production have no simulated approval methods. Native session and role checks remain authoritative. The error simulation is restricted to development or tests. The CSP keeps remote scripts disabled. COM 1 and the detached viewer do not gain console storage privileges. No raw media is included in the diagnostic protocol. Local databases depend on Windows profile protection.

A pattern scan of tracked files found no matching private-key headers or common GitHub and AWS token patterns. The reviewed tracked paths contained no installer, MP4, SQLite or signing-key files. This is limited coverage. History was not rewritten. No independent penetration testing was performed.

Windows Authenticode credentials and a trusted updater key and endpoint were unavailable. Leave in-app installation disabled. Verify the package source separately from SHA-256 and do not weaken Windows security controls.

## Distribution checks

GitHub Actions artifact digest and both installer SHA-256 checks passed. Authenticode reported NotSigned for the NSIS EXE, MSI and extracted application. No signed updater assets were issued. The installer job succeeded with draft creation skipped. No release tag was created.
