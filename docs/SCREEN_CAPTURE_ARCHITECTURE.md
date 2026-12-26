# Windows screen capture

COM 1 uses the Windows Graphics Capture system picker on a dedicated worker. The picker owns the WinRT lifetime and Windows supplies the available displays and windows. The source title stays local. The application displays the selection and companion before Start sharing. Cancel, stop, source closure and session loss invalidate the selection. Changing source requires a fresh pick and confirmation.

Only after WebRTC connects does the worker create a free-threaded WGC frame pool. It drains stale frames, handles size changes and closes the session on cancellation. Windows controls protected content and the capture indicator. No audio or recording path is started.

## Phase 5 application windows

COM 1 retains the Windows system picker. COM 2 uses a local list of visible application windows because the general picker can return a monitor. The worker holds the snapshot, accepts an index once, checks process ID and title again and binds WGC through CreateForWindow. Closing or changing the window invalidates the selection. Minimization pauses capture and restoration reopens the same WGC item. No display fallback is available.
