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
