# DualConnect 1.0.0-rc.1 validation log

The initial frontend run passed 72 tests in 17 files, type checking and ESLint. New regression tests verify that the production session has no synthetic connection, grant or media shortcuts and that a new native session clears management permissions. Older deterministic pairing and recording models now run in test fixtures.

The initial SQLite dependency upgrade exposed incompatible direct unsigned database conversions. Recording sizes and event timestamps now use checked integer conversions. See PHASE_10_REPORT.md for the final workspace run and packaging evidence.

Earlier 0.8.0 evidence covers same-host profile pairing, session grants, diagnostic synchronization, configuration persistence, and playback of a 12.99-second test MP4. These are baseline observations. Physical two-PC acceptance, live media quality, signed updates and installation lifecycle tests remain pending. Use PHASE_WISE_FINAL_TESTING.md to record each manual result.

## Final local regression on Windows 11 x64

- Clean npm ci installed 296 packages. TypeScript, ESLint, Prettier, the production Vite build and 72 frontend tests passed. A scan of built assets found none of the previous synthetic pairing, simulated error button or mock telemetry strings.
- Cargo formatting, locked workspace check, Clippy with warnings denied, 54 Rust tests and doc-test execution passed with the updated SQLite bindings.
- Two independently configured 1.0.0-rc.1 debug profiles connected on loopback. All nine grants were initially false. A heartbeat arrived. COM 2 obtained the approved sample and acknowledged three diagnostic events. Rejection kept the period at 3 seconds. Approval changed it to 5 seconds. Two readings arrived 4.996 seconds apart. Revocation cleared the remote sample. Leaving Performance cleared its data. Both clients disconnected and the test applications and server were shut down.
- WebView2 played an existing synthetic 31,924-byte MP4 at 356 × 366. Playback advanced 1.50 seconds into 12.99 seconds with seven decoded frames at inspection. This verifies playback of the earlier file only. No new live recording was made.
- The [Windows CI run](https://github.com/theja-valmiki/connecto/actions/runs/52015068434) passed on 67c809d. See the Phase 10 report for the separate installer result.

## Verified installer artifacts

The [Windows installer run](https://github.com/theja-valmiki/connecto/actions/runs/52015069391) passed on commit 67c809d. The draft job was skipped. Its [internal artifact](https://github.com/theja-valmiki/connecto/actions/runs/52015069391/artifacts/17938273238) contains the build-time documents. The local folder `target/DualConnect-v1.0.0-rc.1` contains the same installer bytes and updated validation notes. The original local compilation used the superseded lockfile and was stopped. The verified packages came from the corrected GitHub Actions build.

| File                                 |     Bytes | Authenticode | SHA-256                                                            |
| ------------------------------------ | --------: | ------------ | ------------------------------------------------------------------ |
| DualConnect_1.0.0-rc.1_x64-setup.exe | 5,069,055 | NotSigned    | `bbb0838165b9ef6d9df6ba44f8b67e7cef56238ae92cf1aef1be456ad3586c53` |
| DualConnect_1.0.0-rc.1_x64_en-US.msi | 6,942,720 | NotSigned    | `d8be9f624473fe15e4c12271d2ae4ca797653611c22e00de9db21bf7d43a7fd2` |

Both installers met the 15 MB target. The download matched the GitHub artifact digest. Both installer hashes matched SHA256SUMS.txt. Read-only MSI inspection confirmed x64 and ProductVersion 0.99.1. The extracted `target/rc10-payload/dualconnect.exe` was 13,952,000 bytes, PE AMD64, product version 1.0.0-rc.1 and unsigned. It launched and closed on Windows 11. The smoke test did not install either package.
