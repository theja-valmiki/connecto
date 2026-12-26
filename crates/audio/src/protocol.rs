//! Local selections stay separate from peer signaling.
use super::Profile;
use serde::{Deserialize, Serialize};
/// IPC-only commands. No peer can select an endpoint or start capture.
#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase", deny_unknown_fields)]
#[allow(missing_docs, reason = "Typed local IPC fields")]
pub enum Command {
    List,
    Start { source: u32, index: usize },
    Stop,
    Viewer { signal: Signal },
}
/// Session generation is checked in addition to the authenticated frame sequence.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase", deny_unknown_fields)]
#[allow(missing_docs, reason = "Typed audio signaling fields")]
pub enum Signal {
    Ready {
        source: u32,
        application: bool,
    },
    Offer {
        source: u32,
        ticket: u32,
        sdp: String,
        profile: Profile,
    },
    Answer {
        source: u32,
        ticket: u32,
        sdp: String,
    },
    Quality {
        source: u32,
        profile: Profile,
    },
    Live {
        source: u32,
        profile: Profile,
    },
    Suspend {
        source: u32,
    },
    Stopped {
        source: u32,
    },
}
impl Signal {
    /// Source generation for this session.
    #[must_use]
    pub fn source(&self) -> u32 {
        match self {
            Self::Ready { source, .. }
            | Self::Offer { source, .. }
            | Self::Answer { source, .. }
            | Self::Quality { source, .. }
            | Self::Live { source, .. }
            | Self::Suspend { source }
            | Self::Stopped { source } => *source,
        }
    }
    /// Restrict SDP to one encrypted, one-way Opus track.
    #[must_use]
    pub fn valid(&self, primary: bool) -> bool {
        self.source() != 0
            && match self {
                Self::Ready { .. } | Self::Stopped { .. } | Self::Live { .. } => primary,
                Self::Quality { .. } | Self::Suspend { .. } => !primary,
                Self::Offer { sdp, .. } => {
                    !primary && description(sdp, "a=recvonly") && !sdp.contains("a=candidate:")
                }
                Self::Answer { sdp, .. } => primary && description(sdp, "a=sendonly"),
            }
    }
}
fn description(s: &str, direction: &str) -> bool {
    s.len() <= 12000
        && s.is_ascii()
        && s.starts_with("v=0")
        && s.lines().filter(|l| l.starts_with("m=")).count() == 1
        && s.lines()
            .any(|l| l.starts_with("m=audio ") && l.contains(" UDP/TLS/RTP/SAVPF "))
        && s.contains("a=fingerprint:sha-256 ")
        && s.to_ascii_lowercase().contains("opus/48000/2")
        && s.lines().any(|l| l == direction)
}
