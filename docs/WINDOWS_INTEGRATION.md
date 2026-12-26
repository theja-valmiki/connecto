# Windows integration

DualConnect 0.6.0 uses Tauri window APIs and the Windows notification plugin. Only the main window can request a fixed notification category. The backend supplies text without pairing codes, source names or captured data. A three-second cooldown limits desktop alerts. Session and media state remain visible if Windows suppresses notifications.

The main HWND registers WTS notifications for its own session and observes power and display changes through SetWindowSubclass. It forwards Windows messages and unregisters at destruction. Lock, session detachment and sleep independently block LAN jobs. Active jobs are cancelled, including their capture workers. Resume and unlock clear only the matching restriction. Pair or reconnect and authorize sources again. Ordinary network failures retain the existing reconnection policy. Display changes trigger a local monitor refresh without granting another capture source.
