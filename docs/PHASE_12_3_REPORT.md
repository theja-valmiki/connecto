# Phase 12.3 and 12.4 · Validation and signed builds

Verified application commit `2e65cc4b234a53a0796a663d725580e2c34555d1` on 29 December 2026. Documentation-only follow-up changes do not change the application. See the [subphase report](PHASE_12_REPORT.md) for implementation details.

| Check                                                                                          | Result                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local                                                                                          | TypeScript, ESLint, frontend production build, Rust formatting and 75 Vitest tests passed across 18 files.                                                                                                                                   |
| Local native build                                                                             | The existing Cargo cache reported missing crates. An independent clean check hit Windows Application Control error 4551 executing a proc-macro2 build script. No policy change was made.                                                     |
| [Windows CI 52571223903](https://github.com/theja-valmiki/connecto/actions/runs/52571223903)   | Passed. Locked workspace check, Clippy, 75 frontend tests, 56 Rust tests and debug Tauri build. The initial two Clippy findings were fixed.                                                                                                  |
| Native test scope                                                                              | Real TLS and OPAQUE loopback, wrong-code rejection, approval, permission and pin reuse, trusted reconnect, DPAPI persistence and selective revocation, candidate filtering and route input checks. No router or physical network was tested. |
| [Artifact run 52571291626](https://github.com/theja-valmiki/connecto/actions/runs/52571291626) | Passed. Release checks, Windows x64 compilation, NSIS and MSI generation. Downloaded unsigned inputs matched the commit and archive SHA-256 `570f01d19925e90bcaceadf3ec0d61321508ce80528affca1b4e497fc3fa0f92`.                              |
| Runtime and deployment                                                                         | A separate debug instance was running. It was left untouched. Signed app startup, install, upgrade and Windows trust are pending. No signed package was published.                                                                           |

## Signed development set

Used `scripts/build-signed.ps1` with the verified archive, digest and source commit as described in the [split build guide](SIGNED_BUILD_GUIDE.md). Reused `CN=DualConnect Development` in CurrentUser Personal, fingerprint `5B55040FBA26061BD1B941844FBBF3E980742D3C`, valid until 2028-12-29 15:57:08 UTC. No timestamp. No key export. Application identifier `com.dualconnect.desktop`, WiX version `0.99.1` and upgrade code `d398037b-ecf9-56d3-a0d6-e5ea1f5f3094` are unchanged.

The local output folder is `target/signed-development/1.0.0-rc.1-97d49a8489bc412a8f5667af1fa257f4/`.

| File                                 |    Bytes | SHA-256                                                            |
| ------------------------------------ | -------: | ------------------------------------------------------------------ |
| dualconnect.exe                      | 14271760 | `28b38a2b153b8eba2db85809741916665b4d45b41ddc568640bee423b7acc65b` |
| DualConnect_1.0.0-rc.1_x64-setup.exe |  5175896 | `a99e85a26fff533d6e8e393c5e3267418b6d46cbbd72408a3a19e0e72fffde24` |
| DualConnect_1.0.0-rc.1_x64_en-US.msi |  7086080 | `61a62aca39ab6665b86e7f3e6c18acc4e9833b448d6f24064726a43fde784f7f` |
| DualConnect-Development.cer          |     1048 | `052befb555cd5df8c884be938f5e6294789939116f0cddf1aaec7410de0b78a8` |
| SHA256SUMS.txt                       |      386 | `c4d56e9b6c0659eb27dffe96a80be752e7aac36f06cd6fe2753abdc3cbf6df1e` |

Recalculated all four manifest hashes. The extracted MSI application matched the standalone executable exactly. The NSIS stream contained the exact 14271760-byte signed NSS variant in `target/signing-work/97d49a8489bc412a8f5667af1fa257f4/inputs/nsis-app/dualconnect.exe` with SHA-256 `2a4dddd0b13bab8ec42d9805969c880e7e76f7eb0ff988e45a352a05a30a21de`.

Both application variants and both installers have the expected SHA-256 Authenticode signer. Windows chain verification reported UntrustedRoot, with PowerShell UnknownError. Strict Windows trust did not pass. Follow the [trust guide](CERTIFICATE_TRUST_GUIDE.md) on approved test computers. Installer behavior, LAN and WAN acceptance, and actual TURN fallback remain open in the [test matrix](PHASE_13_READINESS.md).
