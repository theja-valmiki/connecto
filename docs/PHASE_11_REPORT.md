# Phase 11 · Windows development signing

**PARTIALLY READY — ACTION REQUIRED**

DualConnect `1.0.0-rc.1` · `feature/phase-11-development-signing` from develop `1bc1e03`. Windows x64, Windows PowerShell, Windows SDK 10.0.26100.0 and hosted Windows MSVC. The [build record](PHASE_11_SIGNING_REPORT.md) identifies the exact source commit, certificate, hashes, pending validation and artifact directory.

## Implementation

- [Baseline review](PHASE_11_BASELINE_REPORT.md) covers the existing UI, Tauri commands, Rust modules and retained data. [Migration plan](PHASE_12_READINESS.md) covers Phases 12–19. Phase 12 has not started.
- Added `scripts/generate-certificate.ps1`, `export-public-certificate.ps1`, `signing-tools.ps1`, `sign-build.ps1`, `verify-signature.ps1`, `bundle-development.ps1`, `generate-checksums.ps1` and `build-signed.ps1`. Updated package.json, .gitignore, release.yml, documentation, indexes and the supplied phase prompt. Added manual development-signing.yml.
- Existing Tauri commands, application code, install identity `com.dualconnect.desktop`, version, MSI version `0.99.1`, dependencies and data schemas remain unchanged. Signing uses a dedicated certificate independent of the installer manufacturer and future Tauri update keys. The original unsigned RC remains available under its original hashes.
- [Build and verify](SIGNED_BUILD_GUIDE.md), [manage signing credentials](DEVELOPMENT_SIGNING_GUIDE.md) and [review test device trust](CERTIFICATE_TRUST_GUIDE.md). No private credential is in the repository. No production release, paid service, updater or trust-store change.

## Validation

Both installers contain the correct signed payload. Windows rejected the self-signed chain and Application Control blocked startup. The preferences file hash remained unchanged. See the [signing report](PHASE_11_SIGNING_REPORT.md) for the test scope.

| Check                              | Evidence                                                                                                                                                                                                                                                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local frontend and Rust formatting | Typecheck, lint, production frontend build, Prettier and cargo fmt passed. 26 tests across App, Preferences and Shell passed, including COM 1 and COM 2 onboarding, saved role routing and settings validation.                                                                                             |
| Local Windows toolchain            | Application Control prevented loading Tauri's native CLI and executing a Cargo build script (4551). Local cargo check also reported E0463 for muxide. Security settings stayed in place.                                                                                                                    |
| Hosted Windows                     | [CI for the source commit](https://github.com/theja-valmiki/connecto/actions/runs/52557897853) passed locked workspace check, Clippy, frontend and Rust tests and debug compilation. [Artifact build](https://github.com/theja-valmiki/connecto/actions/runs/52557897643) ran the release gates separately. |
| Negative tests                     | Rejected a modified executable (HashMismatch), missing signature, unexpected signer, untrusted root under strict mode and mismatched workflow archive digest.                                                                                                                                               |
| Outstanding                        | Signed startup blocked by Application Control, authorized trust and installer lifecycle checks, interactive role selection on signed hardware, separate hosted signing credentials and full two-device acceptance. See the [phase checklist](PHASE_WISE_FINAL_TESTING.md).                                  |

Before an installation or uninstall on the owner's PC, obtain explicit approval. Use isolated snapshots to verify same-version maintenance and a future real upgrade, including saved role, identity, trusted peers, databases, recordings and logs. Public release remains subject to the [release decision](RELEASE_READINESS.md).
