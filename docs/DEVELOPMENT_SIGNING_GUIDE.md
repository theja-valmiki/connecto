# Development signing

Use a Windows x64 developer account with Windows PowerShell, the PKI module and Windows SDK signing tools. Keep this account restricted to reviewed builds. Start in the repository root.

```powershell
$pin = .\scripts\generate-certificate.ps1
$env:DUALCONNECT_SIGNER = $pin
Get-Item "Cert:\CurrentUser\My\$pin" | Format-List Subject,Issuer,Thumbprint,NotBefore,NotAfter,HasPrivateKey
$out = New-Item -ItemType Directory -Path "target/public-$pin" -Force
.\scripts\export-public-certificate.ps1 -Destination $out.FullName -Thumbprint $pin
```

The first run creates `CN=DualConnect Development` with RSA 3072, SHA-256, code-signing usage, a two-year lifetime and a non-exportable key. Subsequent runs reuse an eligible private key in the same user's Personal store. Pin the thumbprint from the approved record on every established machine. With a pin or `-RequireExisting`, a missing identity stops the build. If more than one key matches, specify the approved thumbprint. Never select by display name alone.

Only distribute `DualConnect-Development.cer` and the reviewed test package to authorized testers. Protect account access and disk contents. Non-exportability still allows processes running as that user to request signatures. Never put a private key, PFX, password or updater secret in Git, logs, installer inputs or shared artifacts.

## Renewal or loss

Check NotAfter before each release. For planned rotation create a fresh key under a separate approved signing account using the same script. Record its new fingerprint and expiry, verify it independently, update pins, sign a test build and arrange [replacement on each test machine](CERTIFICATE_TRUST_GUIDE.md). Retain the old public record for audit. A lost non-exportable key requires replacement. For suspected compromise stop signing immediately, withdraw the old trust and builds, and notify testers before distributing a replacement. No automatic renewal, public trust or revocation service is provided.

## Optional GitHub signing

The manual `development-signing.yml` workflow is limited to main and read-only repository access. Before enabling, protect main and the `development-signing` environment, require independent reviewers, restrict deployments to main and review all build scripts and dependencies. Use only fresh hosted Windows runners. Do not use PR secrets. Artifacts in this public repository can be downloaded by other users. Use local signing for restricted distribution.

Only with authorization, provision a separate approved single-certificate development PFX through environment secrets `WINDOWS_SIGNING_PFX_BASE64`, `WINDOWS_SIGNING_PFX_PASSWORD` and `WINDOWS_SIGNING_CERT_THUMBPRINT`. The local key cannot be exported for this. A different key requires explicit rotation and tester approval. The import step deletes its temporary file. Cleanup removes the imported key even on build failure. The workflow uploads only verified outputs for seven days. No publishing step is present. Hosted signing is pending credentials and approval.

The repository is public. [Standard hosted compute](https://docs.github.com/en/billing/concepts/product-billing/github-actions) is free for public repositories. [GitHub limits](https://docs.github.com/en/actions/reference/limits) include six hours per hosted job. Review storage and account budgets before expanding retention. No services purchased. Future public code signing may require a paid certificate or managed signing service with separate approval.
