//! H.264 Main profile via the Windows Media Foundation transforms.
use super::stream::{Failure, Quality};
use dualconnect_screen::{
    capture::Capture,
    scale::{Scale, texture},
};
use std::time::Duration;
use win_native_media::{
    VideoConfig,
    encoder::{EncodedSample, mf_h264::MfH264Encoder},
};

struct Pipeline {
    source: (u32, u32),
    config: VideoConfig,
    scale: Option<Scale>,
    encoder: MfH264Encoder,
    hardware: bool,
}
impl Pipeline {
    fn open(
        capture: &Capture,
        source: (u32, u32),
        q: Quality,
        rate: u32,
        prefer: bool,
    ) -> Result<Self, Failure> {
        let dest = q.size(source.0, source.1).ok_or(Failure::Quality)?;
        let scale = if dest == source {
            None
        } else {
            Some(Scale::new(&capture.device, source, dest).map_err(|_| Failure::DeviceLost)?)
        };
        let config = VideoConfig {
            width: dest.0,
            height: dest.1,
            fps: q.fps,
            bitrate: rate,
            keyframe_interval: q.fps * 2,
        };
        let (encoder, hardware) =
            if prefer && let Ok(hw) = MfH264Encoder::new_with(&capture.device, config, true) {
                (hw, true)
            } else {
                (
                    MfH264Encoder::new(&capture.device, config).map_err(|_| Failure::Encoder)?,
                    false,
                )
            };
        Ok(Self {
            source,
            config,
            scale,
            encoder,
            hardware,
        })
    }
}
#[derive(Default)]
pub(super) struct Encoder {
    pipeline: Option<Pipeline>,
    origin: Option<i64>,
    last: Option<Duration>,
    software: bool,
    pub samples: Vec<EncodedSample>,
}
impl Encoder {
    pub fn reset(&mut self) {
        self.pipeline = None;
    }
    pub fn status(&self) -> Option<(VideoConfig, bool)> {
        self.pipeline.as_ref().map(|p| (p.config, p.hardware))
    }
    pub fn pump(&mut self, capture: &mut Capture, q: Quality, rate: u32) -> Result<bool, Failure> {
        self.samples.clear();
        let Some(frame) = capture.latest().map_err(|_| Failure::DeviceLost)? else {
            return Ok(false);
        };
        let ticks = frame
            .SystemRelativeTime()
            .map_err(|_| Failure::DeviceLost)?
            .Duration;
        let elapsed = ticks.saturating_sub(*self.origin.get_or_insert(ticks));
        let timestamp = Duration::from_nanos(
            u64::try_from(elapsed)
                .unwrap_or_default()
                .saturating_mul(100),
        );
        if self.last.is_some_and(|last| {
            timestamp.saturating_sub(last) < Duration::from_micros(950_000 / u64::from(q.fps))
        }) {
            let _ = frame.Close();
            return Ok(true);
        }
        let size = frame.ContentSize().map_err(|_| Failure::DeviceLost)?;
        let source = (size.Width.cast_unsigned(), size.Height.cast_unsigned());
        if self.pipeline.as_ref().is_none_or(|p| p.source != source) {
            self.pipeline = Some(Pipeline::open(capture, source, q, rate, !self.software)?);
        }
        let pipeline = self.pipeline.as_mut().ok_or(Failure::Encoder)?;
        let raw = texture(&frame).map_err(|_| Failure::DeviceLost)?;
        let input = match pipeline.scale.as_mut() {
            Some(s) => s.apply(&raw).map_err(|_| Failure::DeviceLost)?,
            None => &raw,
        };
        let result = pipeline.encoder.encode(input, timestamp, &mut self.samples);
        frame.Close().map_err(|_| Failure::DeviceLost)?;
        if result.is_err() {
            self.samples.clear();
            if !pipeline.hardware {
                return Err(Failure::Encoder);
            }
            self.software = true;
            self.reset();
            return Ok(true);
        }
        self.last = Some(timestamp);
        let epoch = Duration::from_nanos(
            self.origin
                .unwrap_or_default()
                .cast_unsigned()
                .saturating_mul(100),
        );
        let sets = pipeline.encoder.parameter_sets();
        for sample in &mut self.samples {
            sample.timestamp += epoch;
            if sample.is_keyframe && !sets.sps.is_empty() && !sets.pps.is_empty() {
                let prefix: &[u8] = &[0, 0, 0, 1];
                sample.data = [prefix, &sets.sps, prefix, &sets.pps, &sample.data].concat();
            }
        }
        Ok(true)
    }
}
