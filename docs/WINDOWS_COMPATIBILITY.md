# Windows validation matrix

| Platform                 | Evidence                                                                                | Pending                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Windows 11 x64           | RC debug loopback, test MP4 playback, extracted release executable launch and shutdown. | Clean installs, upgrade, uninstall, two physical devices and graphics matrix                                                  |
| Windows 10 22H2 x64      | Compatibility target only                                                               | All installation and runtime tests. Standard support ended in October 2025. Confirm applicable security servicing before use. |
| Windows ARM64 and 32-bit | Outside v1 scope                                                                        | No support claim                                                                                                              |

Test Intel, AMD and NVIDIA graphics, hardware and fallback modes, multiple displays, mixed DPI, lock, sleep and virtual desktop changes. Repeat on wired LAN and Wi-Fi. Keep measured results separate from planned coverage.

## Lifecycle and notifications

DualConnect uses Tauri window APIs and the Windows notification plugin. Only the main window can request a fixed notification category. The backend supplies text without pairing codes, source names or captured data. A three-second cooldown limits desktop alerts. Session and media state remain visible if Windows suppresses notifications.

The main HWND registers WTS notifications for its own session and observes power and display changes through SetWindowSubclass. It forwards Windows messages and unregisters at destruction. Lock, session detachment and sleep independently block LAN jobs. Active jobs are cancelled, including their capture workers. Resume and unlock clear only the matching restriction. Pair or reconnect and authorize sources again. Ordinary network failures retain the existing reconnection policy. Display changes trigger a local monitor refresh without granting another capture source.

## Viewer and display placement

The main WebView owns LAN and media authorization. The native open_viewer command creates one fixed viewer on demand or restores and focuses it. The viewer bridge transfers incoming playback through the existing WebRTC signaling flow. Only one receiver should consume the source. Returning to main or closing the detached viewer releases the handoff. Main destruction closes the viewer. Local stop controls remain available during fullscreen playback.

COM 1 defaults to fullscreen. Use Ctrl + Shift + V to open or focus the authorized viewer, F11 to toggle fullscreen and Esc to exit fullscreen. Ctrl + Plus, Minus or 0 adjusts zoom or resets fit. Space pauses local playback. Alt + F4 follows standard window close behavior. Text fields keep normal shortcuts.

The windows service serializes fullscreen and placement changes. The display selector shows physical dimensions and scaling. Each window saves normal bounds, monitor, scale and maximized state in a separate windows.v1 local storage entry after a 400 ms delay. Restoration validates dimensions, scales the saved size, and clamps the position to a work area. A missing monitor falls back to the primary or first available display. No session credentials or permissions are saved there.

## Virtual desktops

Use Win + Tab to open Task View. Right-click the main or detached viewer window and choose Move to. Win + Ctrl + D creates a desktop. Win + Ctrl + Left or Right switches desktops. Win + Ctrl + F4 closes the current desktop.

IVirtualDesktopManager queries only the calling window when refreshing local display state. Missing COM support returns unknown. Task View remains available independently of this check. Visibility and focus events update local presentation without revoking sharing. Detection is event-driven and can lag desktop switches. DualConnect does not install global keyboard hooks, create desktops or move remote windows.
