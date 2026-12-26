# Video pipeline

WGC supplies BGRA textures through a two-frame pool. The Direct3D 11 video processor scales to even dimensions while preserving aspect ratio. Original resolution is subject to size limits. Media Foundation through win-native-media handles H.264 encoding with hardware preference and software retry. Hardware selection and copy behavior depend on the driver and transform.

The worker sends timestamped encoded samples to str0m. Bounded control queues and stale-frame dropping limit backlog. Bandwidth estimates can lower the target and cap output at 720p and 15 fps during congestion. Recovery raises bitrate gradually. Quality changes and keyframe requests may restart the encoder.

COM 2 attaches the incoming video track to the WebView2 player. Preview and viewer use the same receiver service. Detached viewing negotiates a separate receiver after suspending the first. Closing the last surface suspends delivery. Receiver statistics and sender targets have different meanings.

## Phase 5 application windows

Both directions use the existing D3D11 and H.264 path. COM 2 requests a keyframe preview only while the Media panel is mounted and the window is streaming. The native response contains one bounded encoded Annex B sample. WebCodecs draws the local preview and releases each decoded frame. Preview failure does not stop transmission.

## Phase 6 audio

WASAPI render or process loopback feeds libopus in 20 ms frames. Performance requests mono at 48 kbps, Balanced stereo at 96 kbps and High stereo at 128 kbps. The encoder updates in place and considers transport feedback. The companion displays encoder targets and samples WebRTC inbound audioLevel while visible.

## Phase 8 recording

COM 2 can hold a local encoder consumer without a remote window viewer. Incoming WebRTC tracks remain in the main receiver while recording. The detached viewer can mirror those frames locally. See [Recording architecture](RECORDING_ARCHITECTURE.md).
