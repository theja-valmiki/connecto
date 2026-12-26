# DualConnect control protocol v1

TCP frames consist of a four-byte unsigned big-endian byte count followed by 1–16384 bytes of JSON. Protocol version and public DER certificate are exchanged before TLS solely to bootstrap mutual certificate verification. The actual leaf must match. No application commands are accepted at this stage.

Inside TLS both endpoints exchange Hello with protocol version, application version, name, role, certificate-derived identifier and whether they have a local pin. Peers must use matching builds and opposite roles. Stored pins are verified before login can proceed. First-use login exchanges OPAQUE CredentialRequest, CredentialResponse and CredentialFinalization. Neither the code nor registration data goes on the wire. The server sends Rejected or Accepted with a fresh random session ID after local approval or mutual pin verification.

Control frames include version, session, seq and body. Each direction starts at one. Reject mismatched session IDs, duplicates, gaps, bad version, malformed payloads and unauthorized roles. Ping is answered by Pong with its sequence. Request names an authorization owned by the other side. Grant conveys the owner's decision, including revocation and an optional request sequence. Only COM 1 controls screen, audio and screen recording. Only COM 2 controls its application window and window recording. The local queue holds 16 actions. Outgoing writes have a five-second deadline.

Configuration messages are reserved. No remote configuration is applied. Disconnect is intentional. Error represents an unsupported operation. No media payload, remote input, log replication or remote performance payload is supported.

## Phase 4 screen sharing

The main window sends lan_command control actions of type video with a session ID and pick, start, stop or viewer command. The lan-state events picked, captureError and video carry session-scoped updates. TLS video signals are ready, offer, answer, live, quality, suspend and stopped. Source generations scope authorization and offer tickets correlate answers. SDP is limited to 12,000 bytes. Frame data never travels through these events.

## Phase 5 application windows

WindowVideo adds the COM 2 sender direction alongside Video. Frame validation checks roles before dispatch. The video event carries outgoing, session and the source generation within signal. The main window uses lan_command video actions pick, select, start, configure, change, stop and viewer. Choices and picked are local events. The separate window_preview binary command requires a matching session, an authorized outgoing window and a viewer ticket.

## Phase 6 audio

The main window sends session-bound audio actions list, start, stop and viewer through lan_command. The local audioSources event contains build and source labels. Peer Audio messages carry only source generation, scope category, offer ticket, SDP, profile and lifecycle as appropriate. The lan-state audio and audioError events update the UI. No endpoint identifier or application name travels to the companion.

## Phase 8 recording

The authenticated session carries record and recordAudio grants from COM 1 and a windowRecord grant from COM 2. The COM 2 Recording status reports screen, included audio and window activity to COM 1. Status conveys no rights. Local tap requests never deserialize from the network. Both endpoints must use the same app version.

## Phase 9 management frames

Metrics, Logs and Configuration are separate permissions owned by COM 1. Management packets travel inside the existing sequence-checked session envelope. Poll, Ack and Propose originate on COM 2. Sample, Batch, Current and Decision originate on COM 1. The local Cadence action restores the saved limit and has no wire representation. Only one proposal or poll per link is outstanding. Packet schemas reject unknown fields. Invalid scope, stale ID or wrong direction drops a management operation. Malformed outer frames still follow the transport's protocol failure policy.
