# Window management

The main WebView owns LAN and media authorization. The native open_viewer command creates one fixed viewer on demand or restores and focuses it. The viewer bridge transfers incoming playback through the existing WebRTC signaling flow. Only one receiver should consume the source. Returning to main or closing the detached viewer releases the handoff. Main destruction closes the viewer. Local stop controls remain available during fullscreen playback.

COM 1 defaults to fullscreen. Use Ctrl + Shift + V to open or focus the authorized viewer, F11 to toggle fullscreen and Esc to exit fullscreen. Ctrl + Plus, Minus or 0 adjusts zoom or resets fit. Space pauses local playback. Alt + F4 follows standard window close behavior. Text fields keep normal shortcuts.

The windows service serializes fullscreen and placement changes. The display selector shows physical dimensions and scaling. Each window saves normal bounds, monitor, scale and maximized state in a separate windows.v1 local storage entry after a 400 ms delay. Restoration validates dimensions, scales the saved size, and clamps the position to a work area. A missing monitor falls back to the primary or first available display. No session credentials or permissions are saved there.
