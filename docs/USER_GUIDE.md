# DualConnect operator guide

## COM 1 · Primary

Set your username and [connect to COM 2](CONNECTION_GUIDE.md) using discovery or a numeric address and the private code. Verify the console identity. Reject unexpected requests. Trust applies to identity. Screen, audio, recording and diagnostics have separate consent. Choose a test display or source and confirm what is being shared. Approve playback endpoint or supported application audio only when needed. Use local stop and revoke controls to end access.

## COM 2 · Console

Host the signaling server in Connection. Share the short-lived code privately and verify the requesting fingerprint before approval. Open the viewer for approved content. To send a window back, select and confirm only that window. Verify that changing or closing it stops the old stream. Choose a lower profile if playback stalls. With the app focused, Ctrl+Shift+V opens or focuses an authorized viewer. F11 toggles fullscreen and Escape leaves it. Ctrl with plus, minus or zero controls zoom.

## Record and review

Check Settings → Recording before sharing. The default location is Documents/DualConnect/Recordings, with application-local storage as fallback. Confirm the actual folder in the console. Keep more than 2 GiB available. Automatic recording is enabled by default and requires separate consent for the requested streams and shared audio. Closing a viewer can leave authorized recording active. Check both status indicators and stop recording explicitly.

In Recordings, inspect the files for each stream, play externally, export a copy and verify it before deleting anything. Keep the catalog and session metadata with backups. Retention is manual. After interruption, reopen the library to check recovery. Incomplete fragments may be unrecoverable.

## Manage and disconnect

Performance requests live measurements while visible. Logs requests permission to sync unsent diagnostic history. Review the peer before granting this scope. Settings → Device Configuration requests a 3, 5 or 10 second interval. COM 1 must approve each change. Revocation stops that access. Disconnect ends the link and clears grants. Recheck the peer after an interruption. Use the phase-wise checklist for final acceptance.
