[CmdletBinding()]
param([Parameter(Mandatory)][string[]]$Path,
      [Parameter(Mandatory)][ValidatePattern('^[a-fA-F0-9]{40}$')][string]$Thumbprint,
      [switch]$RequireTrusted, [switch]$RequireTimestamp)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/signing-tools.ps1"
$tool = Find-DualConnectSignTool
foreach ($inputPath in $Path) {
    $file = Get-DualConnectArtifact $inputPath
    $sig = Get-AuthenticodeSignature -LiteralPath $file.FullName
    $cert = $sig.SignerCertificate
    if (!$cert -or $cert.Thumbprint -ne $Thumbprint -or $cert.Subject -ne 'CN=DualConnect Development' -or
        $cert.Issuer -ne $cert.Subject -or $sig.SignatureType -ne 'Authenticode') {
        throw "Missing or unexpected development signer on $file"
    }
    $ErrorActionPreference = 'Continue'
    $details = (& $tool verify /pa /v $file.FullName 2>&1 | Out-String)
    $exit = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    $trusted = $sig.Status -eq 'Valid' -and $exit -eq 0
    # Accept only CERT_E_UNTRUSTEDROOT for a pinned development signature.
    $rootMessage = [ComponentModel.Win32Exception]::new([int]0x800B0109).Message
    $rootOnly = $exit -eq 1 -and $sig.Status -in 'UnknownError','NotTrusted' -and
        $sig.StatusMessage.Trim().TrimEnd('.') -eq $rootMessage.Trim().TrimEnd('.')
    if ((!$trusted -and ($RequireTrusted -or !$rootOnly)) -or
        $details -notmatch '(?i)\(sha256\):\s*[a-f0-9]{64}' -or $details -notmatch $Thumbprint -or
        ($RequireTimestamp -and !$sig.TimeStamperCertificate)) {
        throw "Verification failed for $file ($($sig.Status)): $($sig.StatusMessage) $details"
    }
    [pscustomobject]@{File=$file.Name; Bytes=$file.Length; Signer=$cert.Subject; Thumbprint=$cert.Thumbprint;
        Trust=if($trusted){'Trusted'}else{'UntrustedRoot'}; WindowsStatus=$sig.Status;
        TimestampAuthority=$sig.TimeStamperCertificate.Subject}
}
