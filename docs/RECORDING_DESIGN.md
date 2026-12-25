# Recording and recovery

COM 2 owns the recording subscription across route changes. Both streams require a connected session, active source and explicit recording permission. Viewer state is independent. Storage is checked before starting and periodically while recording. The default threshold is 2 GiB. The destination is fixed for the session.

The proposed layout is Documents/DualConnect/Recordings/YYYY-MM-DD/Session_<id>/{COM1_Screen.mp4, COM2_Window.mp4, session.json}. Only metadata is persisted in demo.library.v1. Separate attempts keep separate IDs. Timestamps are local clock values with UTC date filtering. An unclosed entry is marked for recovery on reload. No duration is inferred for lost data. Network interruption clears permissions. A simulated interruption can start a new authorized segment. Storage and finalization failures require review and retry.

Renaming changes a display label. Deleting removes confirmed metadata only. External actions require a separate native MP4 selection. There is no media writer, player or crash-safe file recovery in Phase 2.
