[CmdletBinding()]
param([Parameter(Mandatory)][string]$Directory, [Parameter(Mandatory)][string]$Thumbprint)
$ErrorActionPreference='Stop'
$version = (Get-Content "$PSScriptRoot/../package.json" -Raw | ConvertFrom-Json).version
$names = @('dualconnect.exe',"DualConnect_${version}_x64-setup.exe","DualConnect_${version}_x64_en-US.msi")
$paths = @($names | ForEach-Object { (Get-Item -LiteralPath (Join-Path $Directory $_)).FullName })
& "$PSScriptRoot/verify-signature.ps1" -Path $paths -Thumbprint $Thumbprint | Format-List | Out-Host
$cer = (Get-Item -LiteralPath (Join-Path $Directory 'DualConnect-Development.cer')).FullName
$public = [Security.Cryptography.X509Certificates.X509Certificate2]::new($cer)
if ($public.HasPrivateKey -or $public.Thumbprint -ne $Thumbprint) { throw 'Invalid public certificate' }
$paths += $cer
$hashes = foreach ($file in $paths) {
    "$((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant())  $(Split-Path $file -Leaf)"
}
$hashes | Set-Content -LiteralPath (Join-Path $Directory 'SHA256SUMS.txt') -Encoding ascii
$hashes
