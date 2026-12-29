//! Upgrade only an approved TLS channel. No HTTP listener is exposed before pairing.
use super::{Fault, MAX, Result, protocol::Frame, transport::Wire};
use futures_util::{
    SinkExt, StreamExt,
    stream::{SplitSink, SplitStream},
};
use tokio_tungstenite::{
    WebSocketStream, accept_async_with_config, client_async_with_config,
    tungstenite::{Message, protocol::WebSocketConfig},
};

type Socket<'a> = WebSocketStream<&'a mut Wire>;

pub(super) async fn upgrade(wire: &mut Wire, primary: bool) -> Result<Socket<'_>> {
    let config = WebSocketConfig::default()
        .max_message_size(Some(MAX))
        .max_frame_size(Some(MAX));
    if primary {
        client_async_with_config("wss://dualconnect.local/session/v2", wire, Some(config))
            .await
            .map(|(socket, _)| socket)
    } else {
        accept_async_with_config(wire, Some(config)).await
    }
    .map_err(|_| Fault::Protocol)
}

pub(super) async fn read(input: &mut SplitStream<Socket<'_>>) -> Result<Frame> {
    match input.next().await {
        Some(Ok(Message::Text(data))) => serde_json::from_str(&data).map_err(|_| Fault::Protocol),
        Some(Ok(Message::Close(_)) | Err(_)) | None => Err(Fault::Disconnected),
        _ => Err(Fault::Protocol),
    }
}

pub(super) async fn send(output: &mut SplitSink<Socket<'_>, Message>, frame: &Frame) -> Result<()> {
    let data = serde_json::to_string(frame).map_err(|_| Fault::Protocol)?;
    if data.len() > MAX {
        return Err(Fault::Protocol);
    }
    output
        .send(Message::Text(data.into()))
        .await
        .map_err(|_| Fault::Disconnected)
}

pub(super) fn data_only(sdp: &str) -> bool {
    sdp.len() <= 12_000
        && sdp.starts_with("v=0\r\n")
        && sdp.lines().filter(|l| l.starts_with("m=")).count() == 1
        && sdp.lines().any(|l| {
            l.starts_with("m=application ") && l.ends_with(" UDP/DTLS/SCTP webrtc-datachannel")
        })
        && sdp.contains("a=fingerprint:sha-256 ")
        && sdp.contains("a=sctp-port:")
}

// Keep only numeric UDP candidates bound to the control peer or operator's relay.
pub(super) fn filter_data(
    sdp: &str,
    peer: std::net::IpAddr,
    relay: Option<std::net::IpAddr>,
) -> Option<String> {
    if !data_only(sdp) {
        return None;
    }
    let mut output = String::new();
    for line in sdp.lines() {
        if line.trim().to_ascii_lowercase().starts_with("a=candidate:") {
            let fields: Vec<_> = line.split_ascii_whitespace().collect();
            if fields.len() < 8
                || !fields[2].eq_ignore_ascii_case("udp")
                || fields[5].parse::<u16>().is_err()
            {
                continue;
            }
            let Ok(ip) = fields[4].parse::<std::net::IpAddr>() else {
                continue;
            };
            if !(ip == peer && matches!(fields[7], "host" | "srflx")
                || Some(ip) == relay && fields[7] == "relay")
            {
                continue;
            }
        }
        output.push_str(line);
        output.push_str("\r\n");
    }
    Some(output)
}

#[test]
fn data_candidates_are_scoped() {
    let ip = std::net::IpAddr::from([127, 0, 0, 1]);
    let offer = "v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=fingerprint:sha-256 AA\r\na=sctp-port:5000\r\na=candidate:1 1 UDP 10 192.168.1.1 5001 typ host\r\na=candidate:2 1 udp 20 127.0.0.1 6001 typ host\r\n";
    assert!(
        filter_data(offer, ip, None).is_some_and(|s| s.contains("6001") && !s.contains("5001"))
    );
    assert!(!data_only(&format!(
        "{offer}m=audio 9 UDP/TLS/RTP/SAVPF 111\r\n"
    )));
}
