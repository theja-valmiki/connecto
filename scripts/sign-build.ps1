[CmdletBinding()]
param([Parameter(Mandatory)][string[]]$Path, [string]$Thumbprint=$env:DUALCONNECT_SIGNER,
      [string]$TimestampUrl=$env:DUALCONNECT_TIMESTAMP_URL)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/signing-tools.ps1"
$tool = Find-DualConnectSignTool
$pin = & "$PSScriptRoot/generate-certificate.ps1" -Thumbprint $Thumbprint -RequireExisting
$options = @('sign','/s','My','/sha1',$pin,'/fd','SHA256')
if ($TimestampUrl) {
    $uri = [uri]$TimestampUrl
    if ($uri.Scheme -ne 'https' -or !$uri.Host -or $uri.UserInfo) { throw 'Use an approved HTTPS RFC 3161 URL.' }
    $options += @('/tr',$TimestampUrl,'/td','SHA256')
}
foreach ($inputPath in $Path) {
    $file = Get-DualConnectArtifact $inputPath
    $existing = Get-AuthenticodeSignature -LiteralPath $file.FullName
    if ($existing.Status -eq 'NotSigned' -and !$existing.SignerCertificate) {
        & $tool @options $file.FullName | Out-Host
        if ($LASTEXITCODE) { throw "SignTool could not sign $file" }
    }
    & "$PSScriptRoot/verify-signature.ps1" -Path $file.FullName -Thumbprint $pin -RequireTimestamp:([bool]$TimestampUrl)
}
