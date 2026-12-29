//! Session-scoped video contracts. No frame data crosses IPC.
use serde::{Deserialize, Serialize};

/// Requested bounding height, frame-rate ceiling and congestion preference.
#[derive(Clone, Copy, Serialize, Deserialize, Debug, PartialEq, Eq)]
#[serde(deny_unknown_fields)]
pub struct Quality {
    /// Zero preserves the original dimensions.
    pub height: u32,
    /// Requested frames per second.
    pub fps: u32,
    /// Enable transport feedback adjustments.
    pub adaptive: bool,
}
impl Default for Quality {
    fn default() -> Self {
        Self {
            height: 1080,
            fps: 30,
            adaptive: true,
        }
    }
}
impl Quality {
    /// Reject invalid settings before allocating any graphics resources.
    #[must_use]
    pub fn valid(self) -> bool {
        matches!(self.height, 0 | 540 | 720 | 1080 | 1440) && matches!(self.fps, 15 | 30 | 60)
    }
    /// Select a temporary encoder cap without overwriting the viewer preference.
    #[must_use]
    pub fn effective(mut self, rate: u32) -> Self {
        if !self.adaptive {
            return self;
        }
        let cap = if rate < 800_000 {
            540
        } else if rate < 1_600_000 {
            720
        } else {
            0
        };
        if cap != 0 && (self.height == 0 || self.height > cap) {
            self.height = cap;
        }
        if rate < 1_100_000 {
            self.fps = self.fps.min(15);
        } else if rate < 3_000_000 {
            self.fps = self.fps.min(30);
        }
        self
    }
    /// Fit an even-sized NV12 image without enlarging or stretching it.
    #[must_use]
    pub fn size(self, w: u32, h: u32) -> Option<(u32, u32)> {
        if !self.valid() || !(16..=16384).contains(&w) || !(16..=16384).contains(&h) {
            return None;
        }
        let y = if self.height == 0 {
            h
        } else {
            h.min(self.height)
        };
        let x = (w * y / h) & !1;
        let y = y & !1;
        (x >= 16 && y >= 16 && x <= 4096 && y <= 4096 && x * y <= 4096 * 2160).then_some((x, y))
    }
    /// Engineering targets, bits per second.
    #[must_use]
    pub fn bitrate(self) -> u32 {
        match (self.height, self.fps) {
            (540, _) => 850_000,
            (720, _) => 1_500_000,
            (_, 60) => 6_000_000,
            _ => 3_000_000,
        }
    }
}
/// Errors deliberately omit names, frames, SDP and keys.
#[derive(Clone, Copy, Debug, Serialize, PartialEq, Eq)]
#[allow(missing_docs, reason = "Stable error codes")]
pub enum Failure {
    Cancelled,
    Unsupported,
    SourceClosed,
    DeviceLost,
    NoFrames,
    Encoder,
    Quality,
    Negotiation,
    Interrupted,
    Busy,
}
/// Local, nonblocking encoded window consumer. False releases this attachment.
pub type Tap = Box<dyn FnMut(u64, u32, u32, bool, &[u8]) -> bool + Send>;
/// Messages accepted by the source worker.
pub enum Work {
    /// Attach only to the selected window.
    Record(Tap, Quality),
    /// Return at most one already encoded keyframe for an authorized local preview.
    Preview(Box<dyn FnOnce(Vec<u8>) + Send>),
    /// Index in the session-local choice snapshot.
    Select(usize),
    /// Start or replace a single receive-only peer connection.
    Offer {
        /// Receiver correlation ID.
        ticket: u32,
        /// Authenticated session description.
        sdp: String,
        /// Requested profile.
        quality: Quality,
    },
    /// Release the media plane while retaining the selected source.
    Suspend,
    /// Reconfigure only the encoder.
    Quality(Quality),
}
/// Internal bounded worker notifications.
#[derive(Debug)]
#[allow(missing_docs, reason = "Internal event fields")]
pub enum Report {
    Choices(Vec<String>),
    Minimized(bool),
    Selected(String),
    Answer(u32, String),
    Suspended(u32),
    Live(u32, u32, u32, u32, u32, bool),
    Failed(Failure),
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn profiles_and_limits() {
        let mut q = Quality::default();
        assert_eq!(q.size(3840, 2160), Some((1920, 1080)));
        assert_eq!(q.size(800, 601), Some((800, 600)));
        assert_eq!(q.bitrate(), 3_000_000);
        q.fps = 120;
        assert!(!q.valid());
        q.fps = 30;
        q.height = 0;
        assert_eq!(q.size(8000, 8000), None);
    }
}

/// Apply feedback conservatively to avoid resetting the encoder on small fluctuations.
#[must_use]
pub fn adapt(rate: u32, max: u32, estimate: u64) -> u32 {
    let bounded = u32::try_from(estimate).unwrap_or(u32::MAX).max(400_000);
    if bounded < rate * 4 / 5 {
        bounded.min(max)
    } else if bounded > rate * 6 / 5 {
        (rate + rate / 8).min(max)
    } else {
        rate
    }
}

#[test]
fn congestion_has_hysteresis() {
    assert_eq!(adapt(3_000_000, 3_000_000, 2_900_000), 3_000_000);
    assert_eq!(adapt(3_000_000, 3_000_000, 500_000), 500_000);
    assert_eq!(adapt(1_000_000, 3_000_000, 4_000_000), 1_125_000);
}

#[test]
fn adaptive_caps_preserve_manual_limits_and_recover() {
    let q = Quality::default();
    let low = q.effective(500_000);
    assert_eq!((low.height, low.fps), (540, 15));
    assert_eq!(low.size(640, 360), Some((640, 360)));
    assert_eq!(q.effective(1_300_000).height, 720);
    assert_eq!(q.effective(3_000_000), q);
    let manual = Quality {
        adaptive: false,
        ..q
    };
    assert_eq!(manual.effective(400_000), manual);
    assert_eq!(low.effective(1_400_000), low);
}
