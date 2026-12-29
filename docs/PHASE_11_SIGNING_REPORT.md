# Development signing evidence · 29 December 2026

[Windows build 52557897643](https://github.com/theja-valmiki/connecto/actions/runs/52557897643) succeeded for `8942c1a811c53cb0067f6e7b9b100cdb56e66b71`. The unsigned input archive matched GitHub SHA-256 `42964a7751c9e31f0949f0b23562fddc2f09e72a05f0f560ee2cee334a554191` and the embedded commit. This was an artifact-only build. Signing and final packaging ran locally. No hosted signing secrets were provisioned.

## Identity and verification

Created `CN=DualConnect Development` under `Cert:\CurrentUser\My` with a non-exportable RSA 3072 private key, SHA-256 and Code Signing usage. Fingerprint `5B55040FBA26061BD1B941844FBBF3E980742D3C`. Expires 2028-12-29 15:57:08 UTC. Exported only the public certificate. No timestamp service configured.

SignTool signed both app variants before packaging and both final installers. Get-AuthenticodeSignature identified the pinned signer on all four. SignTool verification displayed SHA-256 digests and the expected certificate. **Windows trust failed** on all four. PowerShell reported UnknownError and SignTool /pa /v returned 1 for CERT_E_UNTRUSTEDROOT. The development check permits that specific result with the expected signer. Strict verification requires a trusted chain. No root or publisher was installed.

## Local outputs

All paths are relative to the project root. The verified set is in `target/signed-development/1.0.0-rc.1-c68dc634356d4143bd202e3454d9e620/`. No binaries or certificates are tracked.

| Artifact                             |    Bytes | SHA-256                                                            |
| ------------------------------------ | -------: | ------------------------------------------------------------------ |
| dualconnect.exe                      | 13953808 | `6e2c44c7f25fc191c03f0d1815192dc2da710e88b230320b7ea795f0072df4cd` |
| DualConnect_1.0.0-rc.1_x64-setup.exe |  5073680 | `babab73115a2d1941e3064e383799f192cf96ec0accc003e3cb0a9f700a11792` |
| DualConnect_1.0.0-rc.1_x64_en-US.msi |  6950912 | `9e66adddc1d452d055fa33da35bce557883fce38e0338713a4959b846d130ad3` |
| DualConnect-Development.cer          |     1048 | `052befb555cd5df8c884be938f5e6294789939116f0cddf1aaec7410de0b78a8` |
| SHA256SUMS.txt                       |      386 | `08cbbe3e9f573a3fb3998f6bc60cf9e6e011a2fd4ce542ce12257cdadcfbbb71` |

Recomputed all four manifest entries successfully. Read the MSI cabinet and extracted the application without installation. It matched the standalone binary exactly. Decoded the NSIS solid LZMA stream and found the complete signed NSIS variant byte for byte. Its Tauri marker is NSS instead of MSI. That variant is `target/signing-work/c68dc634356d4143bd202e3454d9e620/inputs/nsis-app/dualconnect.exe`, 13953808 bytes, SHA-256 `4a24186ba7d0a2f2331552ddb996a3bc81002c42ebd2be903d44a251e6548040`. No additional project DLL was included.

## Open validation

Windows Application Control blocked startup of the signed standalone EXE. The before and after preferences.json hashes matched. Signed runtime behavior and upgrade persistence remain unverified. No install, upgrade or uninstall attempted. Keep Windows protections enabled and request administrator review with the exact file hash and policy event. The [trust procedure](CERTIFICATE_TRUST_GUIDE.md) requires explicit authorization and does not guarantee execution. The all-local Tauri compile route and manual hosted signing workflow remain untested. The split build passed. See [Phase 11 report](PHASE_11_REPORT.md).
