[CmdletBinding()]
param([string]$Thumbprint = $env:DUALCONNECT_SIGNER, [switch]$RequireExisting)
$ErrorActionPreference = 'Stop'
$subject = 'CN=DualConnect Development'
if ($Thumbprint -and $Thumbprint -notmatch '^[a-fA-F0-9]{40}$') { throw 'Invalid signer thumbprint' }
$certs = @(Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert | Where-Object Subject -eq $subject)
$now = Get-Date
$available = @($certs | Where-Object {
    $_.HasPrivateKey -and $_.Issuer -eq $subject -and $_.NotBefore -le $now -and $_.NotAfter -gt $now -and
    $_.SignatureAlgorithm.Value -eq '1.2.840.113549.1.1.11' -and $_.PublicKey.Key.KeySize -ge 3072 -and
    ($_.EnhancedKeyUsageList.ObjectId -contains '1.3.6.1.5.5.7.3.3') -and
    (!$Thumbprint -or $_.Thumbprint -eq $Thumbprint)
})
if ($available.Count -gt 1) { throw 'Multiple development signers. Set DUALCONNECT_SIGNER to the approved thumbprint.' }
if (!$available.Count) {
    if ($Thumbprint -or $RequireExisting -or $certs.Count) {
        throw 'No matching usable key. Review existing development certificates before renewal.'
    }
    $cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject $subject -CertStoreLocation Cert:\CurrentUser\My -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 -KeyExportPolicy NonExportable -NotAfter $now.AddYears(2) -Provider 'Microsoft Software Key Storage Provider'
    return (& $PSCommandPath -Thumbprint $cert.Thumbprint -RequireExisting)
}
$cert = $available[0]
Write-Host "Development signer $($cert.Thumbprint) expires $($cert.NotAfter.ToUniversalTime().ToString('u'))"
$cert.Thumbprint
