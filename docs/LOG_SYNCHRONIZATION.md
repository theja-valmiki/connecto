# Diagnostic log synchronization

COM 1 retains a bounded queue of unacknowledged events. The permission prompt explicitly includes unsent history. After approval, COM 1 checks for pending events immediately and every 30 seconds. Critical recording, storage and settings failures take priority. An urgent wakeup has a five-second cooldown. An outstanding batch can defer critical events to the next retry.

Each transmission contains up to 32 random event IDs, original UTC seconds and finite codes. COM 2 acknowledges the batch ID only after its SQLite transaction commits. COM 1 checkpoints these rows by ID. A missed ACK leaves rows pending. A later attempt can replace the batch after ten seconds. Duplicate IDs are ignored. Reconnection and restart require approval before delivery resumes.

The checkpoint belongs to the local profile. Switching peers does not backfill acknowledged events. Review unsent history before authorizing another console. The console displays the latest 500 events, with local filtering, search, CSV and JSON export. Clearing remote copies affects only this console. A delayed indication compares receive time and origin time with a 30-second threshold and depends on synchronized clocks.
