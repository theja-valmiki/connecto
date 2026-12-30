# Phase 13 media audit and test matrix

## 13.1–13.5 · Capture, encoding and transport

- The Windows source picker, session role guards and source generations remain in place. COM 1 selects a display or window. The existing COM 2 return path is limited to a selected window. No microphone, unattended capture, desktop switching or protected-content workaround was added.
- WGC supplies textures through a two-frame pool. D3D11 scaling retains aspect ratio and even dimensions without enlarging a source. Media Foundation requests hardware H.264 and retries the software path after a failure. Only the chosen encoder path is reported. Physical GPU use, capture copies and decoder acceleration remain unmeasured.
- WASAPI loopback retains the chosen render endpoint or supported process scope. Invalidation requires reselection. A Windows default change cannot silently expand capture. Silent intervals, discontinuities and a bounded PCM queue feed 48 kHz Opus in 20 ms frames. Windows may restrict protected playback. Microphones and audio playing on a different endpoint are outside the selected scope.
- COM 2 signaling remains on authenticated WebSocket. WebView2 and native str0m exchange SDP over that channel and use DTLS-SRTP for audio and video. No new peer is created by Home or the recording input selector. Phase 12 already used separate peer connections for video, audio and presence. **The requested single peer connection remains incomplete.** The native sending workers own independent UDP sockets and str0m instances, and the browser presence transport has a different endpoint. Consolidation requires coordinated SDP, track routing, shared ICE ownership and independent stop semantics.

## 13.6–13.10 · Viewer, adaptation and lifecycle

Home renders the current COM 1 username and authorized VideoSurface, plus AudioPlayback. Video fits the resized surface. The viewer retains fullscreen and detached controls. The user chooses Play audio, playback endpoint, volume and mute. Mute affects the audio element only. Losing a speaker stops or interrupts playback without stopping the video receiver.

Requested profile, effective encoder configuration and measured receiver statistics are separate. The dashboard displays direct or relayed routes from selected ICE pairs when available. Two-second video samples and visible audio meter samples derive rates from increasing timestamps and byte counters. Missing statistics are omitted. Counter resets and changed stream IDs discard the old baseline. Jitter, RTT, drops, loss, buffered delay, average decode cost and available inbound bandwidth require browser support. None of these values establishes end-to-end latency or hardware decoder use.

The default is 480p30. Both the screen and return window have a maximum encoded height of 480 pixels. Native feedback is consumed once per estimate with a four-second cooldown after encoder resets. The existing 20% dead band and gradual increases limit oscillation. Adaptive height falls to 360p below 0.8 Mbps. Frame rate is capped at 30 below 1.2 Mbps and 15 below 0.6 Mbps. Manual mode retains configured limits. A repeated quality command leaves the encoder running.

Common Windows capture timing, RTCP and the browser's optional 90 ms jitter target are retained. Buffer delay is an observation, not a measured A/V offset. A brief ICE interruption has a four-second recovery window. Failed or closed receivers stop independently. Teardown removes pending callbacks and releases tracks. A signaling loss invalidates media grants, so reconnecting requires fresh authorization. Intentional disconnect and revocation never grant new access.

## 13.11 · Recording boundary

The coordinator borrows live screen and separately permitted audio tracks through `recordingInputs`. A viewer and recorder have independent references to a single video receiver. Releasing the same reference twice cannot stop another consumer. Existing consent, session keys, queue limits and MP4 storage stay in place. COM 2 playback mute and CSS resizing leave borrowed tracks unchanged. Phase 16 still needs an independent 480p conversion stage, timestamp and A/V drift checks, filename policy and storage tests. No new recording controls, segmentation or MP4 writer were added.

## 13.12 · Physical acceptance still pending

Use two approved Windows computers and synthetic, non-sensitive test material. Follow the [connection guide](CONNECTION_GUIDE.md). Record the exact build, driver, endpoint, network route and observed result.

| Exercise                                                                | Evidence required                                                                                                         |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Pair and deny capture first, then approve a moving test display         | No frames before approval. Correct COM 1 username and actual motion on COM 2.                                             |
| Test 480p30, 360p and adaptive congestion recovery                      | Separate requested, encoded and received values. Check resolutions, FPS, hardware and fallback on supported devices.      |
| Play a timed visual flash and audible click through the approved output | Confirm actual audio, silence, A/V offset and drift after changes. Check microphone remains inactive.                     |
| Change volume, mute, switch or unplug the playback device               | Local volume and mute persist. Video continues and recording consent is preserved.                                        |
| Resize, fullscreen, detach, minimize and change virtual desktop         | Correct aspect, lifecycle and visible indicators. No duplicate viewer receiver or forced desktop switch.                  |
| LAN, routed Internet and restricted NAT with approved TURN              | Verify actual selected route for each track. Test loss, recovery and intentional disconnect separately.                   |
| Revoke each grant, switch roles and quit                                | Stop the affected source, release resources and preserve recoverable files. Confirm no automatic capture after reconnect. |

Automated test evidence and installer hashes are in the [Phase 13 report](PHASE_13_REPORT.md). Physical playback, network paths and performance targets remain unverified.
