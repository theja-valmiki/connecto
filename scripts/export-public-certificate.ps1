[CmdletBinding()]
param([Parameter(Mandatory)][string]$Destination, [string]$Thumbprint=$env:DUALCONNECT_SIGNER)
$ErrorActionPreference='Stop'
$pin = & "$PSScriptRoot/generate-certificate.ps1" -Thumbprint $Thumbprint -RequireExisting
$cer = Join-Path $Destination 'DualConnect-Development.cer'
if (Test-Path -LiteralPath $cer) { throw "Refusing to replace $cer" }
Export-Certificate -Cert "Cert:\CurrentUser\My\$pin" -Type CERT -FilePath $cer -NoClobber | Out-Null
$public = [Security.Cryptography.X509Certificates.X509Certificate2]::new((Resolve-Path $cer).Path)
if ($public.HasPrivateKey -or $public.Thumbprint -ne $pin) { throw 'Public certificate validation failed' }
Write-Host "Public certificate $cer ($pin)"
