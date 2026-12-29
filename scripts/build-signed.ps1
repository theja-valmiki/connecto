[CmdletBinding()]
param(
    [string]$Thumbprint=$env:DUALCONNECT_SIGNER,
    [string]$TimestampUrl=$env:DUALCONNECT_TIMESTAMP_URL,
    [string]$InputZip,
    [string]$InputSha256,
    [string]$SourceCommit
)
$ErrorActionPreference='Stop'
. "$PSScriptRoot/signing-tools.ps1"
$originalPath = $env:Path
Push-Location "$PSScriptRoot/.."
try {
    if (![Environment]::Is64BitProcess) { throw 'Use Windows x64 PowerShell.' }
    $null = Find-DualConnectSignTool
    $pin = & "$PSScriptRoot/generate-certificate.ps1" -Thumbprint $Thumbprint -RequireExisting:([bool]$env:GITHUB_ACTIONS)
    $version = (Get-Content package.json -Raw | ConvertFrom-Json).version
    if ($version -notmatch '^\d+\.\d+\.\d+(-rc\.\d+)?$' -or $version -ne (Get-Content src-tauri/tauri.conf.json -Raw | ConvertFrom-Json).version) { throw 'Check application version' }
    $run = [guid]::NewGuid().ToString('N')
    $work = (New-Item -ItemType Directory "target/signing-work/$run" -Force).FullName
    $stage = (New-Item -ItemType Directory "$work/verified").FullName
    if ($InputZip) {
        if ($env:GITHUB_ACTIONS) { throw 'CI must build from checked out source' }
        if ($SourceCommit -notmatch '^[a-f0-9]{40}$' -or $InputSha256 -notmatch '^[a-f0-9]{64}$' -or (Get-FileHash -LiteralPath $InputZip).Hash -ne $InputSha256) { throw 'Require approved workflow archive hash and source commit' }
        git diff --quiet $SourceCommit -- LICENSE src-tauri/tauri.conf.json
        if ($LASTEXITCODE) { throw "Checkout matching license and Tauri configuration before packaging." }
        $build = "$work/inputs"
        Expand-Archive -LiteralPath $InputZip -DestinationPath $build
        if ((Get-Content "$build/commit.txt" -Raw).Trim() -ne $SourceCommit) { throw 'Unexpected build commit' }
    } else {
        if ($env:CARGO_TARGET_DIR -or $env:CARGO_BUILD_TARGET) { throw 'Use default Cargo target directory and native x64 target.' }
        if (!(Get-Command cmake.exe -ErrorAction SilentlyContinue)) {
            $cmake = Get-ChildItem 'C:/Program Files*/Microsoft Visual Studio/*/*/Common7/IDE/CommonExtensions/Microsoft/CMake/CMake/bin/cmake.exe' | Select-Object -First 1
            if (!$cmake) { throw 'Install CMake for libopus.' }
            $env:Path = "$($cmake.DirectoryName);$env:Path"
        }
        npm.cmd run tauri build
        if ($LASTEXITCODE) { throw 'Tauri release compilation failed.' }
        $root = (Resolve-Path 'target/release').Path
        $build = (New-Item -ItemType Directory "$work/inputs").FullName
        foreach ($item in 'dualconnect.exe','nsis','wix','resources') {
            Copy-Item -LiteralPath "$root/$item" -Destination $build -Recurse
        }
        $root | Set-Content "$build/build-root.txt" -Encoding UTF8
        (Resolve-Path src-tauri).Path | Set-Content "$build/tauri-root.txt" -Encoding UTF8
    }
    $app = (Get-Item -LiteralPath "$build/dualconnect.exe").FullName
    $meta = (Get-Item $app).VersionInfo
    if ($meta.ProductName -ne 'DualConnect' -or $meta.ProductVersion -ne $version) { throw 'Unexpected application metadata.' }
    if ((Get-AuthenticodeSignature -LiteralPath $app).Status -ne 'NotSigned') { throw 'Require unsigned Tauri input.' }
    # Tauri changes three bytes per format. Set these before signing each private copy.
    $bytes = [IO.File]::ReadAllBytes($app)
    $markers = [regex]::Matches([Text.Encoding]::ASCII.GetString($bytes),'__TAURI_BUNDLE_TYPE_VAR_(MSI|NSS|UNK)')
    if ($markers.Count -ne 1) { throw 'Unexpected Tauri bundle marker. Review bundler version.' }
    $offset = $markers[0].Groups[1].Index
    $nsisApp = Join-Path (New-Item -ItemType Directory "$build/nsis-app").FullName 'dualconnect.exe'
    [Text.Encoding]::ASCII.GetBytes('NSS').CopyTo($bytes,$offset)
    [IO.File]::WriteAllBytes($nsisApp,$bytes)
    [Text.Encoding]::ASCII.GetBytes('MSI').CopyTo($bytes,$offset)
    [IO.File]::WriteAllBytes($app,$bytes)
    $sign = @{Thumbprint=$pin; TimestampUrl=$TimestampUrl}
    & "$PSScriptRoot/sign-build.ps1" -Path $app,$nsisApp @sign | Out-Host
    $before = (Get-FileHash $app,$nsisApp).Hash
    & "$PSScriptRoot/bundle-development.ps1" -Build $build -Version $version
    if (Compare-Object $before (Get-FileHash $app,$nsisApp).Hash) { throw 'Application changed during packaging.' }
    Copy-Item -LiteralPath $app -Destination $stage
    $installers = foreach ($name in "nsis/DualConnect_${version}_x64-setup.exe","msi/DualConnect_${version}_x64_en-US.msi") {
        (Copy-Item -LiteralPath "$build/bundle/$name" -Destination $stage -PassThru).FullName
    }
    & "$PSScriptRoot/sign-build.ps1" -Path $installers @sign | Out-Host
    & "$PSScriptRoot/export-public-certificate.ps1" -Destination $stage -Thumbprint $pin
    & "$PSScriptRoot/generate-checksums.ps1" -Directory $stage -Thumbprint $pin
    $parent = New-Item -ItemType Directory -Force target/signed-development
    $dest = Join-Path $parent.FullName "$version-$run"
    Move-Item -LiteralPath $stage -Destination $dest
    Get-ChildItem $dest -File | Format-List FullName,Length
    if ($env:GITHUB_OUTPUT) { "directory=$dest" | Out-File -FilePath $env:GITHUB_OUTPUT -Encoding utf8 -Append }
    $global:LASTEXITCODE = 0
} finally {
    $env:Path = $originalPath
    Pop-Location
}
