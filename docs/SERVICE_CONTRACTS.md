# Phase 2 service contracts

The view layer consumes typed Zustand stores. See src/services/contracts.ts and session.ts for discovery, pairing, authorization and source lifecycle. Media defaults affect the next session. Stop revokes the relevant grant. A reconnect can restore a link but clears active channels and recording grants.

Native commands return serialized data through Tauri. open_viewer and close_viewer manage a single fixed view. recording_space returns a destination, free and total bytes. external_mp4 asks for an existing MP4 through the operating system. local_metrics returns CPU, memory and uptime for one sample. These commands do not transport media. Existing preference and diagnostic contracts remain in place.
