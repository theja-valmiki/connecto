# Windows release procedure

Use the release branch from develop for validation. Keep the stable production branch behind a separate reviewed PR. Never tag a candidate as final.

1. Run npm.cmd ci and scripts/verify-all.ps1 under PowerShell on Windows x64 with the MSVC prerequisites. Check npm audit and cargo audit separately. Resolve advisories before release.
2. Match package.json, package-lock.json, workspace versions, Cargo.lock and tauri.conf.json. The candidate uses SemVer 1.0.0-rc.1 and an explicit numeric MSI version 0.99.1 so the eventual 1.0.0 MSI can be greater. Remove this override for a stable build. Preserve the application identifier, schema and upgrade identity.
3. Build with npm.cmd run tauri:build. Run scripts/stage-release.ps1 once from the repository root. It checks both expected files, refuses to replace a staging folder, verifies copies and writes SHA256SUMS.txt. Use a new destination for a new run. Compare installer sizes and hashes with the signed-off evidence.
4. The Release Windows Installers workflow supports a manual build with draft disabled. Use this only for internal validation. CI builds the frontend and the native debug application. Release builds create a separate artifact with EXE, MSI, documentation and checksums.
5. Test clean install, upgrade and uninstall on disposable Windows machines. Verify stored preferences, pairing identity, library metadata and media backups. Record actual results. Sign the executable and both installers with approved Authenticode tooling before final checksums or obtain an explicit exception. This candidate has no signing credentials. Updater signatures require separate key management and a verified feed.
6. After explicit approval of the release and the production merge, create the reviewed matching tag on main. A tag trigger or a manual draft job requires an existing matching tag. Choose a single route. Draft generation verifies the commit, refuses existing releases and checks hashes again. Only the draft job has write permission. Publication remains a separate manual decision. Do not use earlier workflow revisions that automatically publish.
7. Review dependencies, the issue queue, installer signatures and Windows compatibility with each maintenance release. If a build regresses, halt distribution, preserve evidence and restore the previous reviewed package and backed-up data on a test machine first. Do not downgrade a live database without a migration plan.

## Update trust and rollback checks

Signed update checks are blocked. No verified feed and pinned update public key are configured. About shows the installed package version and explains that checks are unavailable. The simulated update prompt has been removed. The application does not download or execute an update.

Before enabling checks, provision a signing key outside the repository, pin its public key in the client, publish signed artifacts and a versioned HTTPS manifest, and test invalid signatures, downgrade rejection, cancellation, offline use and rollback on Windows. The installer workflow alone does not provide an update trust chain.
