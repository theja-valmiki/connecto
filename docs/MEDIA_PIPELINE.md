# Video pipeline

WGC supplies BGRA textures through a two-frame pool. The Direct3D 11 video processor scales to even dimensions while preserving aspect ratio. Original resolution is subject to size limits. Media Foundation through win-native-media handles H.264 encoding with hardware preference and software retry. Hardware selection and copy behavior depend on the driver and transform.

The worker sends timestamped encoded samples to str0m. Bounded control queues and stale-frame dropping limit backlog. Bandwidth estimates can lower the target and cap output at 720p and 15 fps during congestion. Recovery raises bitrate gradually. Quality changes and keyframe requests may restart the encoder.

COM 2 attaches the incoming video track to the WebView2 player. Preview and viewer use the same receiver service. Detached viewing negotiates a separate receiver after suspending the first. Closing the last surface suspends delivery. Receiver statistics and sender targets have different meanings.

## Phase 5 application windows

Both directions use the existing D3D11 and H.264 path. COM 2 requests a keyframe preview only while the Media panel is mounted and the window is streaming. The native response contains one bounded encoded Annex B sample. WebCodecs draws the local preview and releases each decoded frame. Preview failure does not stop transmission.
