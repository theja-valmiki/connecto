use super::management::Packet;
use super::{Deserialize, Fault, Result, Serialize};
use dualconnect_security::identity::Peer;
/// The owner alone can change the grant.
#[derive(Serialize, Deserialize, Hash, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
#[allow(missing_docs, reason = "Serialized permission labels")]
pub enum Permission {
    Screen,
    Audio,
    Record,
    RecordAudio,
    Window,
    WindowRecord,
    Metrics,
    Logs,
    Configuration,
}
impl Permission {
    pub(super) fn primary(self) -> bool {
        matches!(
            self,
            Self::Screen
                | Self::Audio
                | Self::Record
                | Self::RecordAudio
                | Self::Metrics
                | Self::Logs
                | Self::Configuration
        )
    }
}
#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct Hello {
    pub peer: Peer,
    pub trusted: bool,
    pub version: u8,
    pub app: String,
}
#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) enum Decision {
    Accepted(u128),
    Rejected,
}
#[derive(Serialize, Deserialize, Debug)]
#[serde(deny_unknown_fields)]
pub(super) enum Body {
    DataSdp(String),
    Audio(dualconnect_audio::protocol::Signal),
    Video(super::video::Signal),
    WindowVideo(super::video::Signal),
    Recording(bool, bool, bool),
    Ping,
    Pong(u64),
    Request(Permission),
    Grant(Permission, bool, Option<u64>),
    Management(Packet),
    Disconnect,
    Error,
}
#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct Frame {
    pub version: u8,
    pub session: String,
    pub seq: u64,
    pub body: Body,
}
impl Frame {
    pub fn validate(&self, id: &str, next: u64, primary: bool) -> Result<()> {
        if self.version != 1 {
            return Err(Fault::Version);
        }
        if self.session != id || self.seq != next {
            return Err(Fault::Protocol);
        }
        match self.body {
            Body::Audio(ref s) if !s.valid(primary) => Err(Fault::Denied),
            Body::WindowVideo(ref s) if !s.valid(!primary) => Err(Fault::Denied),
            Body::Video(ref s) if !s.valid(primary) => Err(Fault::Denied),
            Body::Recording(..) if primary => Err(Fault::Denied),
            Body::Grant(p, _, _) if p.primary() != primary => Err(Fault::Denied),
            Body::Request(p) if p.primary() == primary => Err(Fault::Denied),
            _ => Ok(()),
        }
    }
}
/// Bounded local command queue. Messages are never forwarded verbatim.
#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", deny_unknown_fields)]
#[allow(missing_docs, reason = "Self-describing UI actions")]
pub enum Action {
    DataSdp {
        session: String,
        sdp: String,
    },
    Cadence {
        session: String,
        seconds: u8,
    },
    Manage {
        session: String,
        packet: Packet,
    },
    #[serde(skip)]
    Tap {
        session: String,
        source: u32,
        sink: dualconnect_media::stream::Tap,
    },
    #[serde(skip)]
    Recording {
        session: String,
        screen: bool,
        audio: bool,
        window: bool,
    },
    Audio {
        session: String,
        command: dualconnect_audio::protocol::Command,
    },
    #[serde(skip)]
    Preview {
        session: String,
        source: u32,
        reply: tokio::sync::oneshot::Sender<Vec<u8>>,
    },
    Video {
        session: String,
        command: super::video::Command,
    },
    Approve {
        request: String,
    },
    Reject {
        request: String,
    },
    Remember,
    Grant {
        permission: Permission,
        allow: bool,
    },
    Request {
        permission: Permission,
    },
    Disconnect,
}
/// Only emit to the main window of this device.
#[derive(Clone, Serialize)]
#[serde(tag = "type", rename_all = "camelCase")]
#[allow(missing_docs, reason = "State transition events")]
pub enum Event {
    DataSdp {
        link: String,
        sdp: String,
    },
    Heartbeat {
        link: String,
    },
    Management {
        link: String,
        packet: Packet,
    },
    Recording {
        screen: bool,
        audio: bool,
        window: bool,
    },
    Audio {
        session: String,
        signal: dualconnect_audio::protocol::Signal,
    },
    AudioError {
        session: String,
        error: dualconnect_audio::Error,
    },
    AudioSources {
        session: String,
        source: u32,
        sources: dualconnect_audio::Sources,
    },
    Video {
        session: String,
        outgoing: bool,
        signal: super::video::Signal,
    },
    Choices {
        session: String,
        source: u32,
        labels: Vec<String>,
    },
    Picked {
        session: String,
        source: u32,
        name: String,
    },
    CaptureError {
        session: String,
        error: dualconnect_media::stream::Failure,
    },
    Waiting {
        code: String,
        expires: u64,
        remaining: u8,
        advertised: bool,
    },
    Approval {
        peer: Peer,
        request: String,
    },
    Pending,
    Connected {
        peer: Peer,
        id: String,
        started: u64,
        trusted: bool,
    },
    Requested {
        permission: Permission,
    },
    Permission {
        permission: Permission,
        allow: bool,
    },
    Reconnecting,
    Remembered,
    Warning {
        error: Fault,
        site: &'static str,
        line: u32,
    },
    Failed {
        error: Fault,
        site: &'static str,
        line: u32,
    },
    Disconnected,
}
#[test]
fn validate_envelope() {
    let mut f = Frame {
        version: 1,
        session: "one".into(),
        seq: 1,
        body: Body::Request(Permission::Audio),
    };
    assert!(f.validate("one", 1, false).is_ok());
    assert_eq!(f.validate("one", 2, false), Err(Fault::Protocol));
    assert_eq!(f.validate("other", 1, false), Err(Fault::Protocol));
    assert_eq!(f.validate("one", 1, true), Err(Fault::Denied));
    f.version = 2;
    assert_eq!(f.validate("one", 1, false), Err(Fault::Version));
    assert!(serde_json::from_str::<Body>(r#"{"Request":"keyboard"}"#).is_err());
}

#[test]
fn video_direction_is_authenticated() {
    use super::video::Signal;
    let mut frame = Frame {
        version: 1,
        session: "pair".into(),
        seq: 3,
        body: Body::WindowVideo(Signal::Ready { source: 1 }),
    };
    assert_eq!(frame.validate("pair", 3, true), Err(Fault::Denied));
    assert!(frame.validate("pair", 3, false).is_ok());
    frame.body = Body::WindowVideo(Signal::Suspend { source: 1 });
    assert_eq!(frame.validate("pair", 3, false), Err(Fault::Denied));
    assert!(frame.validate("pair", 3, true).is_ok());
    frame.body = Body::Video(Signal::Ready { source: 1 });
    assert_eq!(frame.validate("pair", 3, false), Err(Fault::Denied));
    assert!(frame.validate("pair", 3, true).is_ok());
}
