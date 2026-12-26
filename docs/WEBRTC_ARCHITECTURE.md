# LAN WebRTC

COM 2 creates a receive-only H.264 offer with no configured ICE servers. COM 1 uses str0m in ICE-lite mode with a UDP host candidate on the authenticated control interface. The viewer checks the candidate address against its TLS peer. The sender restricts datagrams to the authenticated companion IP. ICE checks establish the return port. SDP fingerprints travel over the existing authenticated TLS channel and DTLS-SRTP protects video.

There is no relay fallback. Private LAN UDP reachability and compatible H.264 profiles are required. Reconnecting control sessions require fresh consent and negotiation. Media failures can require reopening the viewer or selecting the source again.

## Phase 5 application windows

Two independent one-way peer connections reuse TLS signaling. Closing a viewer can terminate DTLS before the control channel receives Suspend. Worker suspension and live status are scoped to the current offer ticket so late events cannot affect a replacement viewer.

## Phase 6 audio

Audio uses an independent receive-only WebView2 peer and the native ICE-lite sender with Opus at a 48 kHz RTP clock. Video uses 90 kHz. WGC and WASAPI capture times map to the same monotonic timebase for RTP and RTCP. Receivers request a common 90 ms jitter target where supported. Separate peer connections cannot guarantee browser lip sync. Validate residual skew under LAN load.
