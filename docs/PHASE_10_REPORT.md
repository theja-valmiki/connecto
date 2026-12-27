# Phase 10 · Windows candidate preparation

**PARTIALLY READY — ACTION REQUIRED**

The release/v1.0.0 branch starts at the verified Phase 9 integration 42b8e09. Production main at 2fc417f had the same tracked files at branch creation. The candidate version is 1.0.0-rc.1. [PR #10](https://github.com/theja-valmiki/connecto/pull/10) merged the candidate into main. Stable tagging and public distribution remain pending.

## Implementation review

- Isolated simulated pairing, grant and recording state transitions in test fixtures. Removed unused simulated sharing controls. Kept the real diagnostics page. The synthetic error control is development-only.
- Updated bundled SQLite, preserving the existing schema and checking numeric conversions. The audit still reports two pairing dependencies. See [security](SECURITY_REPORT.md).
- Set explicit NSIS and MSI targets, retained the application identifier and added the MIT license. The app and package use SemVer. MSI uses numeric 0.99.1 for this RC to keep stable 1.0.0 higher.
- Aligned the frontend version notice with the package. The release workflow validates source and version, runs checks, stages local artifacts with SHA-256 and stops at draft. Signing and the verified update channel remain unavailable.
- See [phase results](PHASE_WISE_FINAL_TESTING.md), [validation](TEST_REPORT.md), [Windows matrix](WINDOWS_COMPATIBILITY.md), [performance](PERFORMANCE_REPORT.md) and [readiness](RELEASE_READINESS.md).

No second physical PC was connected. The previous single-host loopback evidence is retained separately. The operator still needs to validate two-device media and consent, installation and migration, sustained operation and recovery. No live user recording or disruptive host changes were performed.

## Verification

See [test results and installer hashes](TEST_REPORT.md#verified-installer-artifacts) for the verified builds and [release readiness](RELEASE_READINESS.md) for the outstanding decisions.
