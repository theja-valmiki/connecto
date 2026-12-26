# Phase 10 · Windows candidate preparation

**PARTIALLY READY — ACTION REQUIRED**

The release/v1.0.0 branch starts at the verified Phase 9 integration 42b8e09. Production main at 2fc417f had the same tracked files at branch creation. The candidate version is 1.0.0-rc.1. Stable promotion, tagging and public distribution are withheld.

## Implementation review

- Isolated simulated pairing, grant and recording state transitions in test fixtures. Removed unused simulated sharing controls. Kept the real diagnostics page. The synthetic error control is development-only.
- Updated bundled SQLite, preserving the existing schema and checking numeric conversions. The audit still reports two pairing dependencies. See [security](SECURITY_REPORT.md).
- Set explicit NSIS and MSI targets, retained the application identifier and added the MIT license. The app and package use SemVer. MSI uses numeric 0.99.1 for this RC to keep stable 1.0.0 higher.
- Aligned the frontend version notice with the package. The release workflow validates source and version, runs checks, stages local artifacts with SHA-256 and stops at draft. Signing and the verified update channel remain unavailable.
- See [phase results](PHASE_WISE_FINAL_TESTING.md), [validation](TEST_REPORT.md), [Windows matrix](WINDOWS_COMPATIBILITY.md), [performance](PERFORMANCE_REPORT.md) and [readiness](RELEASE_READINESS.md).

No second physical PC was connected. The previous single-host loopback evidence is retained separately. The operator still needs to validate two-device media and consent, installation and migration, sustained operation and recovery. No live user recording or disruptive host changes were performed.

## Verification

The local clean dependency install, frontend production build, formatting, type checks, ESLint, Clippy, locked Cargo checks, 72 frontend tests and 54 Rust tests passed. The [Windows branch CI](https://github.com/theja-valmiki/connecto/actions/runs/52015068434) also passed on 67c809d. Two isolated Windows 11 x64 debug profiles verified pairing, fresh grants, performance, SQLite synchronization, configuration, disconnection and playback of the earlier synthetic MP4. See the test report for measurements. Both post-session memory targets were exceeded in debug mode.

## Verified installer artifacts

The [Windows installer run](https://github.com/theja-valmiki/connecto/actions/runs/52015069391) passed on commit 67c809d. The draft job was skipped. Its [internal artifact](https://github.com/theja-valmiki/connecto/actions/runs/52015069391/artifacts/17938273238) contains the build-time documents. The local folder `target/DualConnect-v1.0.0-rc.1` contains the same installer bytes and updated validation notes. The original local compilation used the superseded lockfile and was stopped. The verified packages came from the corrected GitHub Actions build.

| File                                 |     Bytes | Authenticode | SHA-256                                                            |
| ------------------------------------ | --------: | ------------ | ------------------------------------------------------------------ |
| DualConnect_1.0.0-rc.1_x64-setup.exe | 5,069,055 | NotSigned    | `bbb0838165b9ef6d9df6ba44f8b67e7cef56238ae92cf1aef1be456ad3586c53` |
| DualConnect_1.0.0-rc.1_x64_en-US.msi | 6,942,720 | NotSigned    | `d8be9f624473fe15e4c12271d2ae4ca797653611c22e00de9db21bf7d43a7fd2` |

Both installers met the 15 MB target. The download matched the GitHub artifact digest. Both installer hashes matched SHA256SUMS.txt. Read-only MSI inspection confirmed x64 and ProductVersion 0.99.1. The extracted `target/rc10-payload/dualconnect.exe` was 13,952,000 bytes, PE AMD64, product version 1.0.0-rc.1 and unsigned. It launched and closed on Windows 11. The smoke test did not install either package.
