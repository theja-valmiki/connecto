# Install DualConnect 1.0.0-rc.1 for testing

The original unsigned Windows x64 candidate is for controlled validation only. Windows 11 x64 is the primary target. Windows 10 22H2 remains unverified. A working WebView2 Evergreen runtime, graphics drivers and two computers on the same private LAN are required. Install WebView2 separately on offline machines. The bootstrapper needs network access if the runtime is missing.

For the Phase 12 signed test build, follow the [trust guide](CERTIFICATE_TRUST_GUIDE.md) and [Phase 12 pairing instructions](CONNECTION_GUIDE.md). Earlier RC builds reverse the roles in steps 4 and 5.

1. Obtain the approved test package from the maintainer. Compare the filename and SHA-256 against the manifest received through a trusted channel. In PowerShell, run `Get-FileHash -Algorithm SHA256 .\DualConnect_1.0.0-rc.1_x64-setup.exe` or use the MSI filename. Stop on any mismatch. A matching hash alone does not identify the publisher.
2. Use a clean test machine or snapshot. Back up recordings and existing settings before upgrades. On each computer choose one package, NSIS EXE for interactive setup or MSI for Windows Installer deployment. Follow the prompts. Do not disable SmartScreen, Smart App Control or antivirus if Windows blocks an unsigned build.
3. Start the app on computer A, select COM 1 and name it. Start the same build on B and select COM 2. Both roles use the same application.
4. Open Connection on B. On A discover B or enter B's private address and displayed port. mDNS can fail across isolated wireless clients or subnets. Allow the app only on the intended private network under local firewall policy.
5. Enter the fresh code on A. Check the requesting device on B before approving. Grant only the media you intend to share. Start sharing and verify playback. Separately authorize recording if needed.
6. Manage the session on B. Confirm the recording location in Settings and available free space. Disconnect to end sharing. See USER_GUIDE.md for the full test sequence.
7. To remove the candidate, end recording, exit and use Windows Settings → Apps → Installed apps. Keep backups and verify retained user files. Upgrade, uninstall and rollback behavior still require testing. Avoid installing both package types on one Windows profile.
