# Phase 5 readiness

**PARTIALLY READY — ACTION REQUIRED**

Phase 3 authenticated LAN control remains the prerequisite. Phase 4 adds a view-only screen path. No Phase 5 implementation has started.

Before proceeding, use two authorized Windows PCs on the same LAN. Pair the devices and confirm no capture occurs until COM 1 selects and confirms a source. Verify monitor and window playback on COM 2 at the supported default of 1080p and 30 fps. Test quality changes, pause, zoom, fullscreen, detached mode and reopening the viewer.

Stop on COM 1 and confirm video ends while control remains connected. Repeat with fresh approval. Close the source, resize it, disconnect the display, test hardware fallback, interrupt the network and exercise sleep and reconnect. Confirm stale approvals cannot resume capture. Check resource release and record the Windows, WebView2 and GPU versions with the outcome.
