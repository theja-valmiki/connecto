# Local preferences, version 1

Rust resolves `app.path().app_local_data_dir()` for the main application. On Windows the file is normally `%LOCALAPPDATA%\com.dualconnect.desktop\preferences.json`. There is no client-provided path. The schema is deliberately small.

```json
{
  "schemaVersion": 1,
  "general": {
    "role": null,
    "deviceName": "",
    "onboardingCompleted": false,
    "autoLaunch": false
  },
  "appearance": {
    "theme": "system",
    "sidebarCollapsed": false
  }
}
```

A configured device has a COM1 or COM2 role, an explicit completion flag and a trimmed display name of 1–64 Unicode scalar values without control characters. A missing role requires incomplete onboarding. Startup remains disabled. Themes are system, light and dark. Unknown fields are rejected. No consent, session state, keys, passwords or pairing data belong in this file.

## IPC

- `get_preferences({legacyTheme})` returns `{preferences, recovered}`. On first use Rust creates the defaults and imports the old appearance choice. The earlier sidebar state was in memory only. An existing valid native file takes priority. The frontend removes `dualconnect.appearance` only after receiving a validated native snapshot. Interrupted cleanup can safely repeat.
- `save_preferences({payload, expected})` returns the validated committed snapshot. Both inputs use the full schema. Rust rejects stale updates when another writer has changed the file. Saving an identical value is idempotent. Reload the app to resolve a conflicting snapshot.
- `get_device_info()` returns hostname, operatingSystem and architecture. The Windows session COMPUTERNAME environment value supplies the display suggestion. Failure falls back to Windows PC. It is user-editable display metadata with no identity or authorization meaning.

## Persistence and recovery

Readers and writers take an exclusive OS lock on preferences.lock. Rust creates a temporary file in the same directory, writes and syncs it and uses tempfile persistence to replace the destination atomically. Cooperating processes serialize their reads and writes. A second process must reload to see new settings.

Malformed JSON and invalid version 1 data are copied to a unique file ending in .corrupt.json before installing safe defaults. A failed backup stops replacement. A higher numeric schemaVersion blocks loading and saving without rewriting the source. Future migrations belong in the version dispatch before version 1 deserialization. No earlier native JSON schema exists. Backups can contain original user data and should remain private.

## Other local state

The native schema stays at version 1 for identity, appearance and onboarding. Console draft defaults use local WebView key console.options.v1. Theme and sidebar preferences apply immediately. Windows protects the local identity and peer pin. Diagnostics and recording metadata use separate SQLite stores. See [database schema](DATABASE_SCHEMA.md). Browser storage and native saves are independent transactions. Session consent is never persisted.
