# Virtual desktop compatibility

Use Win + Tab to open Task View. Right-click the main or detached viewer window and choose Move to. Win + Ctrl + D creates a desktop. Win + Ctrl + Left or Right switches desktops. Win + Ctrl + F4 closes the current desktop.

IVirtualDesktopManager queries only the calling window when refreshing local display state. Missing COM support returns unknown. Task View remains available independently of this check. Visibility and focus events update local presentation without revoking sharing. Detection is event-driven and can lag desktop switches. DualConnect does not install global keyboard hooks, create desktops or move remote windows.
