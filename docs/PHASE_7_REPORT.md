# Phase 7 Windows integration | 0.6.0

**PARTIALLY READY — ACTION REQUIRED**

## Implementation

The feature branch starts from develop integration commit 9aa05bb (Phase 6 PR #3). Phase 6 physical audio checks remain open. Commits 2e43941, 1ed93c8 and fa6a35f cover native commands, viewer controls and system lifecycle respectively. The final validation commit adds tests and documentation.

- src-tauri/src/commands/viewer.rs reuses open_viewer and close_viewer and adds current_desktop and return_viewer. The desktop query uses IVirtualDesktopManager on the calling HWND. Windows Task View remains user controlled.
- src/services/windows.ts, Player.tsx and Advanced.tsx manage native fullscreen, monitor selection, DPI-aware placement, versioned local bounds, scoped shortcuts and desktop guidance. COM 1 can detach its incoming viewer. The video bridge transfers playback and routes explicit local stop requests back to the main window.
- src-tauri/src/desktop.rs and commands/lan.rs use windows 0.62, WTS session notifications, SetWindowSubclass, power and display messages. Lock, sleep or session detachment ends active LAN jobs. Recovery requires a new session grant. Ordinary network retry behavior is unchanged. The desktop_notice command uses tauri-plugin-notification 2.8.1 with fixed messages. Added events include display-change, session-interrupted and viewer-closed.

## Local results

Frontend typecheck, lint, 62 tests in 15 files and production build passed. Rust formatting, workspace check, Clippy with warnings denied, 46 tests and the debug desktop build passed.

Two isolated Windows app profiles on one PC paired over authenticated loopback. COM 2 shared only a synthetic clock window. COM 1 played 356-pixel-wide video in native fullscreen. Escape restored windowed mode. Detaching suspended the embedded receiver and produced advancing video in the detached viewer. Refocusing left one detached window. Returning removed it and resumed embedded playback. Current-monitor placement, actual size, fit, pause, resume, close, reopen, source stop and disconnect worked. Closing the viewer retained the connection. The Windows query reported current desktop membership and one monitor.

## Remaining work

No second physical PC or monitor was available. Task View switching, mixed DPI, physical display removal, resizing and minimizing during playback, lock, sleep, notification delivery and simultaneous audio with both video directions were not verified in this run. See [Phase 8 readiness](PHASE_8_READINESS.md). No recording or Phase 8 changes were made.
