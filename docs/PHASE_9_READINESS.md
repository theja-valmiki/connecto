# Phase 9 readiness

**PARTIALLY READY — ACTION REQUIRED**

Use two authorized Windows PCs and synthetic content.

1. Confirm both devices run 0.7.0. Pair, share without recording permission, deny requests and confirm there are no new media files.
2. Grant screen recording, then separate audio recording. Verify H.264 and AAC in COM1_Screen.mp4. Revoke audio only, then screen. Check recorded intervals, visible indicators and A/V skew in each part.
3. Authorize COM 2 window recording concurrently. Close and reopen viewers, minimize and resize the source, and revoke each stream independently. Check that live media survives recording failures.
4. Test automatic and manual starts, custom local and removable destinations, low disk space and concurrent writes. Force a test-process interruption with a complete fragment. Reopen, inspect SQLite, session.json and partial retention, and confirm no recording starts without fresh permission.
5. Verify playback in the default Windows player, export, search, rename and confirmed deletion of a single file without losing its sibling. Repeat with sleep, lock, network loss and restored sessions.

Phase 9 remains outside this change.
