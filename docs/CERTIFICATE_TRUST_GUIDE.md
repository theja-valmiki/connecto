# Trust on authorized COM 1 and COM 2 test computers

The build exports a public certificate. Neither the installer nor the scripts configure Windows trust. A self-signed publisher cannot establish public reputation. [Microsoft's SmartScreen guidance](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation) explains why warnings can persist. Leave SmartScreen, Defender and application control enabled. Stop on a detection or policy block and ask the security administrator to review the exact file, source and signing evidence.

## Inspect before approval

Obtain the expected fingerprint and SHA-256 manifest from the build owner through a separate authenticated channel. Compare with [this build record](PHASE_11_SIGNING_REPORT.md). Run from the verified output folder on each authorized test PC.

```powershell
$cer = [Security.Cryptography.X509Certificates.X509Certificate2]::new((Resolve-Path .\DualConnect-Development.cer).Path)
$cer | Format-List Subject,Issuer,Thumbprint,NotBefore,NotAfter,HasPrivateKey,EnhancedKeyUsageList
Get-FileHash .\DualConnect-Development.cer -Algorithm SHA256
```

Require the approved thumbprint, matching SHA-256, `CN=DualConnect Development` as subject and issuer, current validity, Code Signing usage and HasPrivateKey False. Verify each package hash and signer as described in the [build guide](SIGNED_BUILD_GUIDE.md). A matching local manifest alone cannot authenticate the download.

## One-time trust decision

1. Get the device owner's and security administrator's approval for the exact fingerprint, scope and removal date. Trusting a root changes which signatures Windows accepts. Other code signed with this key may also be trusted. Prefer an isolated test profile and the smallest authorized scope.
2. Only if policy permits, open `certmgr.msc` for the current user. Under **Trusted Root Certification Authorities → Certificates**, use **All Tasks → Import** to select the verified public CER. Confirm the thumbprint and store before accepting. The self-signed certificate is its own trust anchor. If publisher allowlisting is separately required, ask the administrator to review **Trusted Publishers** for the same certificate. Publisher approval alone does not establish root trust.
3. Machine-wide changes require explicit administrator approval and an administrator using `certlm.msc` under the organization's policy. Never import the private key onto test devices. If trust is prohibited, keep this check pending.
4. Rerun verification with `-RequireTrusted`. Require Windows Valid and SignTool success for all three files. Record the device, scope, fingerprint and result. A SmartScreen warning may remain.

After testing, expiry, rotation or compromise, have the authorized operator match the exact fingerprint in each approved store and remove only that entry. Check both scopes and any centrally managed policy. Preserve the signing account's Personal key unless its owner has approved retirement. Reverify trust status and repeat the full approval procedure for any replacement.
