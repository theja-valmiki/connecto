# LAN WebRTC

COM 2 creates a receive-only H.264 offer with no configured ICE servers. COM 1 uses str0m in ICE-lite mode with a UDP host candidate on the authenticated control interface. The viewer checks the candidate address against its TLS peer. The sender restricts datagrams to the authenticated companion IP. ICE checks establish the return port. SDP fingerprints travel over the existing authenticated TLS channel and DTLS-SRTP protects video.

There is no relay fallback. Private LAN UDP reachability and compatible H.264 profiles are required. Reconnecting control sessions require fresh consent and negotiation. Media failures can require reopening the viewer or selecting the source again.
