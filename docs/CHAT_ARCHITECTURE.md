# Chat architecture

## Ownership

The LAN session identifies each device by its certificate fingerprint. Native connection events in src/services/lan.ts provide the authenticated peer, connection ID and role. The primary creates the existing ordered presence-v1 channel. The companion accepts it. src/services/presence.ts rejects additional channels, retransmission limits and unrecognized labels. SDP follows existing authenticated signaling. ICE and TURN use the configured data connection. Chat adds no media tracks, listener or service.

## Delivery

1. After the existing readiness exchange, COM 1 sends sync with its pause state and conversation ID. COM 2 responds with ready for the same conversation. Both sides check the current link ID. A conversation retains its original session ID across a native reconnect to the same device.
2. COM 2 saves a Pending row before sending. Each message has a random 128-bit identifier, UTC time, monotonic conversation sequence, sender and recipient fingerprints, username, content, type and language. The sender waits for one receipt at a time. The queue accepts 32 items. Transmission waits when the channel has over 128 KiB buffered.
3. COM 1 accepts only the next sequence for the current devices and conversation. The viewer renders React text nodes. An ack echoes the ID and sequence. A repeat of the last accepted item gets another ack without another render. Invalid frames are dropped and logged locally without returning private details. Each endpoint handles up to 64 frames per second. Payloads are limited to 16 KiB of UTF-8 content and 110,000 encoded bytes per frame.
4. COM 2 marks Delivered only on a matching receipt. After three attempts with five-second waits, the first item blocks the queue until manual retry. Reconnection resends outstanding items with their original IDs. The receiver retains its last sequence and up to 200 entries in memory during interruption. There is no replay of an unrelated archive. Intentional termination or a change in either identity clears in-memory delivery state.
5. COM 1 can pause reception. While paused it rejects messages and signals COM 2 to stop sending. Media permissions remain independent.

## Persistence and diagnostics

The console main window invokes src-tauri/src/commands/chat.rs. The existing console-events.sqlite database gains chat_v1 and two indexes using create-if-absent statements. Each primary key identifies one message. The peer, session and UTC day drive filters. A JSON body preserves formatting. Delivery status is stored separately. SQLite parameters bind filter values. Newest pages contain 50 items and display in chronological order. Exports iterate matching rows in insertion order. Only native Save dialogs select destinations. Exclusive creation prevents replacing files.

Log metadata uses fixed event codes and optional local 32-bit prefixes of session and message IDs. No chat body enters diagnostics. These abbreviated references are useful for correlation only. Chat history is separate from diagnostics retention.
