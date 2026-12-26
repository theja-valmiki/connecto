param(
    [string]$Bundle = 'target/release/bundle',
    [string]$Destination
)
$ErrorActionPreference = 'Stop'
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
if ($version -cnotmatch '^\d+\.\d+\.\d+(-rc\.[1-9]\d*)?$') { throw 'Invalid package version' }
if (!$Destination) { $Destination = "target/DualConnect-v$version" }
if (Test-Path -LiteralPath $Destination) { throw "Choose an unused staging folder to preserve existing artifacts" }
$inputs = @(
    "$Bundle/nsis/DualConnect_${version}_x64-setup.exe"
    "$Bundle/msi/DualConnect_${version}_x64_en-US.msi"
)
foreach ($doc in 'RELEASE_NOTES','INSTALLATION_GUIDE','USER_GUIDE','TEST_REPORT','PERFORMANCE_REPORT','SECURITY_REPORT','KNOWN_LIMITATIONS','RELEASE_READINESS','PHASE_WISE_FINAL_TESTING') {
    $inputs += "docs/$doc.md"
}
foreach ($file in $inputs) {
    if ((Get-Item -LiteralPath $file).Length -le 0) { throw "Empty file $file" }
}
New-Item -ItemType Directory -Path $Destination | Out-Null
$manifest = foreach ($file in $inputs) {
    $copy = Copy-Item -LiteralPath $file -Destination $Destination -PassThru
    $hash = (Get-FileHash -LiteralPath $copy.FullName -Algorithm SHA256).Hash
    if ($hash -ne (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash) { throw 'Staging checksum mismatch' }
    if ($copy.Extension -in '.exe','.msi') {
        $signature = (Get-AuthenticodeSignature -LiteralPath $copy.FullName).Status
        if ($signature -notin 'Valid','NotSigned') { throw "Invalid signature on $file" }
        Write-Host "$($copy.Name) $($copy.Length) bytes $signature"
        "$($hash.ToLowerInvariant())  $($copy.Name)"
    }
}
$manifest | Set-Content -LiteralPath (Join-Path $Destination 'SHA256SUMS.txt') -Encoding ascii
$manifest
