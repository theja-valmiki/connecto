# Bidirectional media in 0.4.1

Each authenticated LAN session owns one local sender and one receiver. The tuple of session ID, direction and source generation identifies a stream. An offer ticket identifies a particular viewer connection. Both directions can use generation 1 safely.

| Direction | Source                     | Quality owner                   | Receiver                         |
| --------- | -------------------------- | ------------------------------- | -------------------------------- |
| Screen    | COM 1 system picker        | COM 2 offer and quality updates | COM 2 dashboard, Media or viewer |
| Window    | COM 2 selected application | COM 2 local configuration       | COM 1 fullscreen viewer          |

The existing sender is native str0m and the existing receiver is WebView2. Each direction therefore has its own WebRTC connection with one video track. This avoids transferring raw frames between runtimes. Both share the authenticated TLS signaling channel. Each sender has a bounded worker queue, encoder and congestion feedback. The Media page sums reported target rates. Each controller adapts to feedback from its own network path.

Selecting a source does not start capture. The local user confirms the source and peer. Capture starts after the authorized viewer negotiates. Closing the last viewer releases its media connection, WGC pool and encoder. The selected item remains valid until local stop, replacement, closure or loss of session. The next viewer creates a fresh offer. Local stop does not revoke the opposite direction.

COM 1 opens a fullscreen viewer on demand. The toolbar supports fit, actual size, zoom, pause, fullscreen and close. A local stop control stays accessible while sending. COM 2 alone loads window management and the outgoing keyframe preview.
