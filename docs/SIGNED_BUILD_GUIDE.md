# Build signed Windows development artifacts

Use a reviewed checkout, Windows x64, Windows PowerShell 5.1, Node 22, npm, Rust stable MSVC, Visual Studio C++ tools, CMake, WebView2 and Windows 10/11 SDK with x64 SignTool in Windows Kits. See [development setup](DEVELOPMENT_SETUP.md) and [signer selection](DEVELOPMENT_SIGNING_GUIDE.md). Install locked dependencies once with `npm.cmd ci`.

```powershell
.\scripts\build-signed.ps1
```

Equivalent npm command is `npm.cmd run tauri:build:signed`. Use a clean native x64 build directory. Tauri first generates the release binary and its packaging templates. In an isolated directory the script applies Tauri’s format marker (NSS for NSIS, MSI for Windows Installer) before signing each executable. It rebuilds both packages from those templates, checks that both signed inputs remained unchanged, then signs and verifies both installers. The standalone executable is the MSI payload. The NSIS payload remains available under `target/signing-work/<run-id>/inputs/nsis-app/` for comparison. Only complete sets appear under `target/signed-development/<version>-<run-id>/`. Intermediate files under `target/signing-work` and ordinary `target/release/bundle` are unsuitable for distribution. Keep ordinary unsigned builds separate. Set `DUALCONNECT_TIMESTAMP_URL` only for an approved HTTPS RFC 3161 endpoint. Without one, re-sign before certificate expiration.

## Split build

Where local compilation is unavailable, an authorized maintainer can run **Release Windows Installers** on the reviewed branch with `signing_inputs` enabled and `draft` disabled. Require a successful run and compare the exact source commit and archive digest against authenticated GitHub Actions metadata. Download `unsigned-development-inputs`. These templates are executable build instructions. Review them and the source before signing. Never use untrusted PR archives. Use the same source license, Tauri NSIS 3.13, NSIS plugins and WiX 3.14.1 under the local Tauri cache. The script remaps template locations and compiles both installers locally around the signed binary.

```powershell
$commit = Read-Host 'Reviewed 40-character source commit'
$digest = Read-Host 'Approved 64-character artifact SHA256 without prefix'
.\scripts\build-signed.ps1 -InputZip .\target\unsigned11.zip -InputSha256 $digest -SourceCommit $commit
```

## Verify independently

```powershell
$dir = Read-Host 'Exact signed output folder'
$pin = Read-Host 'Independently verified developer thumbprint'
$files = @(Get-ChildItem -LiteralPath $dir -File | Where-Object Extension -in '.exe','.msi')
if ($files.Count -ne 3) { throw 'Incomplete build' }
.\scripts\verify-signature.ps1 -Path $files.FullName -Thumbprint $pin
. .\scripts\signing-tools.ps1
$tool = Find-DualConnectSignTool
foreach ($file in $files) {
    Get-AuthenticodeSignature -LiteralPath $file.FullName
    & $tool verify /pa /v $file.FullName
}
$manifest = Get-Content (Join-Path $dir SHA256SUMS.txt)
$items = @($files.FullName) + (Join-Path $dir DualConnect-Development.cer)
if ($manifest.Count -ne 4) { throw 'Incomplete manifest' }
foreach ($item in $items) {
    $hash = (Get-FileHash -LiteralPath $item -Algorithm SHA256).Hash
    if ($manifest -notcontains "$hash  $(Split-Path $item -Leaf)") { throw "Mismatch $item" }
}
```

Compare with the independent build record. Development verification distinguishes an exact pinned signature with an untrusted root from Windows trust. For [approved trust testing](CERTIFICATE_TRUST_GUIDE.md) add `-RequireTrusted` and require SignTool exit 0. Use `-RequireTimestamp` when timestamping is required.

If SDK lookup fails install the SDK signing component. For missing or ambiguous keys check the account, validity and approved pin. For a timestamp failure check the approved service. A digest mismatch, unexpected signer, unsupported localized diagnostic or missing output requires investigation and a clean rebuild. Do not distribute partial files or retry unsigned. For application control errors retain the diagnostic and request policy review.

## Installer lifecycle test

Use authorized disposable Windows snapshots for each installer type. Back up test data first. Install the unsigned baseline, select a role, pair, save settings and create a recording and diagnostic history. Record install path, identity, peer trust, SQLite contents and file hashes. Close the app. Try the matching signed installer and check the installed executable signature, app launch and all saved data. The same version may offer maintenance or refuse reinstallation. Record this separately from a genuine upgrade to a higher version. Test clean install and ordinary uninstall on separate snapshots, keeping user data. Never force removal to make an upgrade test pass.
