# Screen, window and audio streams

WGC supplies BGRA textures through a two-frame pool. The Direct3D 11 video processor scales to even dimensions while preserving aspect ratio. Both directions are limited to 480p. The selectable heights are 360p and 480p. Older saved resolutions load at 480p without resetting other settings. Media Foundation through win-native-media handles H.264 encoding with hardware preference and software retry. Hardware selection and copy behavior depend on the driver and transform.

The worker sends timestamped encoded samples to str0m. Bounded control queues and stale-frame dropping limit backlog. A fresh bandwidth estimate can lower the target to 360p and cap output at 30 or 15 fps. Manual profiles retain their own limits. Recovery raises bitrate gradually. Quality changes and keyframe requests may restart the encoder.

COM 2 attaches the incoming video track to the WebView2 player. Preview and viewer use the same receiver service. Detached viewing negotiates a separate receiver after suspending the first. Closing the last surface suspends delivery unless recording still needs it. Receiver statistics and sender targets have different meanings.

## Phase 13 playback and recovery

COM 2 Home presents the live screen, username, audio controls and separate sender targets and receiver observations. The statistics reader derives rates only between comparable samples. A change of stream or reset counter invalidates the sample. Short ICE disconnections are allowed four seconds to recover. A failed track releases its own resources without granting new permissions or stopping the authenticated signaling session.

The viewer and recording coordinator reference the same live screen track. The recorder can borrow the authorized audio track independently of the playback element's mute state. The per-source video, audio and data connections remain separate. See the [media audit and test matrix](PHASE_13_MEDIA_REPORT.md) for limits, profiles and acceptance steps.

## Application preview

Both directions use the existing D3D11 and H.264 path. COM 2 requests a keyframe preview only while the Media panel is mounted and the window is streaming. The native response contains one bounded encoded Annex B sample. WebCodecs draws the local preview and releases each decoded frame. Preview failure does not stop transmission.

## Audio profiles

WASAPI render or process loopback feeds libopus in 20 ms frames. Performance requests mono at 48 kbps, Balanced stereo at 96 kbps and High stereo at 128 kbps. The encoder updates in place and considers transport feedback. The companion displays encoder targets and samples WebRTC inbound audioLevel while visible.

## Recording

COM 2 can hold a local encoder consumer without a remote window viewer. Incoming WebRTC tracks remain in the main receiver while recording. The detached viewer can mirror those frames locally. See [Recording architecture](RECORDING_ARCHITECTURE.md).

## Session ownership

Each authenticated LAN session owns one local sender and one receiver. The tuple of session ID, direction and source generation identifies a stream. An offer ticket identifies a particular viewer connection. Both directions can use generation 1 safely.

| Direction | Source                     | Quality owner                   | Receiver                         |
| --------- | -------------------------- | ------------------------------- | -------------------------------- |
| Screen    | COM 1 system picker        | COM 2 offer and quality updates | COM 2 dashboard, Media or viewer |
| Window    | COM 2 selected application | COM 2 local configuration       | COM 1 fullscreen viewer          |

The existing sender is native str0m and the existing receiver is WebView2. Each direction therefore has its own WebRTC connection with one video track. This avoids transferring raw frames between runtimes. Both share the authenticated TLS signaling channel. Each sender has a bounded worker queue, encoder and congestion feedback. The Media page sums reported target rates. Each controller adapts to feedback from its own network path.

Selecting a source does not start capture. The local user confirms the source and peer. Capture starts after the authorized viewer negotiates. When no recording is active, closing the last viewer releases its media connection, WGC pool and encoder. The selected item remains valid until local stop, replacement, closure or loss of session. The next viewer creates a fresh offer. Local stop does not revoke the opposite direction.

COM 1 opens a fullscreen viewer on demand. The toolbar supports fit, actual size, zoom, pause, fullscreen and close. A local stop control stays accessible while sending. COM 2 alone loads window management and the outgoing keyframe preview.

## Capture and source selection

COM 1 uses the Windows Graphics Capture system picker on a dedicated worker. The picker owns the WinRT lifetime and Windows supplies the available displays and windows. The source title stays local. The application displays the selection and companion before Start sharing. Cancel, stop, source closure and session loss invalidate the selection. Changing source requires a fresh pick and confirmation.

For remote viewing, after WebRTC connects, the worker creates a free-threaded WGC frame pool. It drains stale frames, handles size changes and closes the session on cancellation. Windows controls protected content and the capture indicator. No audio or recording path is started.

### Window selection

COM 1 retains the Windows system picker. COM 2 uses a local list of visible application windows because the general picker can return a monitor. The worker holds the snapshot, accepts an index once, checks process ID and title again and binds WGC through CreateForWindow. Closing or changing the window invalidates the selection. Minimization pauses capture and restoration reopens the same WGC item. No display fallback is available.

## WebRTC transport

COM 2 creates a receive-only H.264 offer with no configured ICE servers. COM 1 uses str0m in ICE-lite mode with a UDP host candidate on the authenticated control interface. The viewer checks the candidate address against its TLS peer. The sender restricts datagrams to the authenticated companion IP. ICE checks establish the return port. SDP fingerprints travel over the existing authenticated TLS channel and DTLS-SRTP protects video.

There is no relay fallback. Private LAN UDP reachability and compatible H.264 profiles are required. Reconnecting control sessions require fresh consent and negotiation. Media failures can require reopening the viewer or selecting the source again.

### Return video

Two independent one-way peer connections reuse TLS signaling. Closing a viewer can terminate DTLS before the control channel receives Suspend. Worker suspension and live status are scoped to the current offer ticket so late events cannot affect a replacement viewer.

### Audio timing

Audio uses an independent receive-only WebView2 peer and the native ICE-lite sender with Opus at a 48 kHz RTP clock. Video uses 90 kHz. WGC and WASAPI capture times map to the same monotonic timebase for RTP and RTCP. Receivers request a common 90 ms jitter target where supported. Separate peer connections cannot guarantee browser lip sync. Validate residual skew under LAN load.

## Audio capture

The primary opens a local source list from an authenticated session. Enumeration runs on a dedicated COM apartment. It does not start a capture client. Disabled is the initial selection. An index is meaningful only within that list generation. The confirmation names the local source, scope and companion.

The system option enumerates active render endpoints and retains the selected Windows device object. Default output changes do not redirect capture. Invalidation requires a fresh selection. Process loopback is offered on builds 20348 and later for eligible visible applications. The worker keeps a synchronization handle to the original process, checks it before and after activation and while capturing, and requests inclusion of that process tree. Windows can still reject activation. No fallback broadens the scope. Windows 10 22H2 uses system loopback only.

After authorization and an explicit listener offer, the worker establishes DTLS and initializes event-driven shared WASAPI in 48 kHz stereo float format with Windows conversion. A bounded queue retains up to 60 ms of PCM. The encoder consumes 960 frames per channel per packet. Empty periods are padded with silence. Discontinuities discard stale queued samples. Capture timestamps use the Windows performance counter. No raw PCM crosses IPC.

Stop, session loss and worker drop set a cancellation flag. A listener suspension releases capture and encoding while retaining session-scoped consent. Closing the selected process or losing a device invalidates consent. Reconnection requires a fresh grant. Mute and volume are local playback controls.
