# Chat & Suggestions

Use matching Phase 14 builds. Connect both devices and approve the session. On COM 2 open **Chat & Suggestions** and check the device name and Connected indicator.

- Choose Text or Code. For code, pick the language. Enter inserts a newline. Ctrl+Enter or Send submits. Keep the message within 16,384 UTF-8 bytes. Blank messages are rejected. Drafts last while the app stays open and are separate per peer.
- Pending means stored locally. Sending waits for COM 1. Delivered means the viewer acknowledged receipt. It does not confirm the person read it. If Failed appears, check the connection, ask COM 1 to resume suggestions if paused, then select Retry delivery during that session.
- COM 1 reads and scrolls on Home. Pause suggestions stops reception. Resume suggestions permits delivery again. Disconnect ends the session. COM 1 has no saved transcript or composer.
- On COM 2, filter by content, username, type, exact session ID or inclusive UTC dates. Use Older and Newer to move through pages. When disconnected, select a saved conversation by name and fingerprint prefix. Connected history is restricted to the current peer. Copy code copies the original snippet.
- Export TXT, MD or JSON includes all matching pages. Use a fresh filename with the matching extension. JSON includes device identifiers and delivery status. Exports contain private text. Keep them in a protected folder.
- Clear matching history removes every matching page after confirmation. Clearing a transcript does not recall delivered messages or cancel sends. End the connection before clearing pending messages.

Open Logs and filter the module to Chat. Expand the event for stage and source details. If the channel stays unavailable, check that both devices use compatible builds and reconnect.
