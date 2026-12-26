# DualConnect 1.0.0-rc.1

Internal Windows x64 validation build. No public release has been approved.

- COM 1 authorizes its display and playback audio. COM 2 can share one application window back.
- Each stream has separate recording authorization. COM 2 manages local MP4 files, SQLite metadata, export and interrupted recording recovery.
- COM 2 can request live metrics, synchronized logs and a change to diagnostic refresh frequency.
- Synthetic pairing and sharing controls were isolated from the production app. SQLite was updated and automated public publishing removed.

Both peers must use the same version. Back up the library before testing an upgrade. Use one installer type per machine. Unsigned builds may be blocked by Windows policy. Signed updates are unavailable. Security advisories in the pairing dependency chain, physical LAN verification, installer lifecycle and performance targets remain open. Read RELEASE_READINESS.md before use.
