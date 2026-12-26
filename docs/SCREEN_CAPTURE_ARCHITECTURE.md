# Windows screen capture

COM 1 uses the Windows Graphics Capture system picker on a dedicated worker. The picker owns the WinRT lifetime and Windows supplies the available displays and windows. The source title stays local. The application displays the selection and companion before Start sharing. Cancel, stop, source closure and session loss invalidate the selection. Changing source requires a fresh pick and confirmation.

Only after WebRTC connects does the worker create a free-threaded WGC frame pool. It drains stale frames, handles size changes and closes the session on cancellation. Windows controls protected content and the capture indicator. No audio or recording path is started.
