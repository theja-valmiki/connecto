# Recording architecture

COM 2 initializes the native catalog when the console opens. A recording worker is created only for an approved active source. A session-specific gate observes authenticated LAN events. COM 1 owns screen and recording-audio permissions independently. COM 2 owns its shared window. Sharing, playback, device trust and automatic mode never grant recording rights.

The coordinator remains mounted across console routes. Automatic mode starts each eligible source independently. Manual mode waits for Start or retry. Revoking a grant closes native queue admission. A session change discards all grants. Window recording can consume the existing encoder after the remote viewer closes. Incoming recording holds a receiver subscription even when no video component is mounted.

Incoming WebRTC tracks use WebView2 MediaRecorder for fragmented H.264 MP4 and optionally AAC. The browser exposes decoded tracks, so this path re-encodes. Audio comes only from the authorized remote receiver. Binary IPC carries encoded chunks, never raw frames in JSON. Changing the audio track starts a separate part. WebView2 codec availability varies by installation.

The existing window encoder sends Annex B samples to a bounded local queue. The writer waits for an IDR, converts NAL units to length-prefixed samples, and passes SPS, PPS and capture-relative microseconds to muxide. The low-latency pipeline assumes presentation order without B-frames. Changes to resolution or parameter sets end a part. Writers run off the media thread and never wait for the other stream.

Commands are begin_recording, recording_chunk, end_recording and recording_library. The main console window alone can invoke them. The recording-state event reports writer transitions. The recording library supports search, filters, session labels, opening the folder, external playback, MP4 export and confirmed deletion.

## Storage and file naming

The default is the Windows Documents known folder under DualConnect/Recordings. Recognized redirected sync folders such as OneDrive use app-local Recordings instead. Verify the displayed destination because custom sync providers may be unrecognized. A native folder selection adds an approved local path. Changes apply to the next session.

Each UTC date holds Session_<id> directories. The first files are COM1_Screen.mp4 and COM2_Window.mp4. Additional parts include a unique suffix. A session.json sidecar lists finalized files. Temporary data uses .partial. The library stores display labels separately from actual paths.

At least 2 GiB must remain available. Capacity is checked before starting and during writes. Recording storage failures leave live transport independent. No retention job removes files. Export uses a new filename. Library actions use native IDs and reject active items, missing files, unexpected extensions, unsafe links and changed sizes. Local files are not application-encrypted. Use appropriate Windows permissions.

## Recovery after interruption

Writers periodically flush media fragments and update progress in SQLite. On first catalog use after startup the console checks unfinished rows. It walks top-level ISO BMFF box lengths and retains complete movie fragments through the last complete media data box. A valid prefix can be copied into a new MP4 while leaving a damaged tail in the original partial. Missing or incomplete data is marked for recovery. Recovery never resumes capture or restores consent.

A crash before the first complete fragment can leave no playable media. Recovery checks container boundaries, not every encoded sample. Discontinuities may yield separate parts. Partial files are retained when finalization cannot be verified. Check available space and preserve originals before manual recovery.
