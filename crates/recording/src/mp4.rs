//! Convert Annex B access units to length-prefixed fMP4 samples.
use super::Result;
use muxide::fragmented::{FragmentConfig, FragmentedMuxer};
use std::{
    fs::File,
    io::{Read, Seek, SeekFrom, Write},
};

#[derive(Default)]
pub(crate) struct Window {
    mux: Option<FragmentedMuxer>,
    start: u64,
    last: u64,
    queued: usize,
    config: (u32, u32, Vec<u8>, Vec<u8>),
}
fn units(data: &[u8]) -> Vec<&[u8]> {
    let mut out = Vec::new();
    let mut start = 0;
    for (i, bytes) in data.windows(3).enumerate() {
        if bytes == [0, 0, 1] {
            if start > 0 && i > start {
                let end = if data[i - 1] == 0 { i - 1 } else { i };
                if end > start {
                    out.push(&data[start..end]);
                }
            }
            start = i + 3;
        }
    }
    if start > 0 && start < data.len() {
        out.push(&data[start..]);
    }
    out
}
impl Window {
    pub fn flush(&mut self, file: &mut File) -> Result<()> {
        if let Some(data) = self.mux.as_mut().and_then(FragmentedMuxer::flush_segment) {
            file.write_all(&data).map_err(|_| "Fragment write failed")?;
            self.queued = 0;
        }
        Ok(())
    }
    pub fn push(
        &mut self,
        file: &mut File,
        time: u64,
        width: u32,
        height: u32,
        key: bool,
        data: &[u8],
    ) -> Result<()> {
        if self.mux.is_none() && !key {
            return Ok(());
        }
        let mut bytes = Vec::new();
        let mut config = (width, height, Vec::new(), Vec::new());
        let mut idr = false;
        for unit in units(data) {
            match unit[0] & 31 {
                7 => config.2 = unit.to_vec(),
                8 => config.3 = unit.to_vec(),
                9 => (),
                kind => {
                    idr |= kind == 5;
                    bytes.extend_from_slice(
                        &u32::try_from(unit.len())
                            .map_err(|_| "Large unit")?
                            .to_be_bytes(),
                    );
                    bytes.extend_from_slice(unit);
                }
            }
        }
        if bytes.is_empty() {
            return Ok(());
        }
        if self.mux.is_none() {
            if !idr || config.2.len() < 4 || config.3.is_empty() {
                return Ok(());
            }
            let mut cfg = FragmentConfig::new(width, height, 1_000_000);
            cfg.sps.clone_from(&config.2);
            cfg.pps.clone_from(&config.3);
            let mut mux = FragmentedMuxer::new(cfg).map_err(|_| "Invalid H.264 format")?;
            file.write_all(&mux.init_segment())
                .map_err(|_| "Cannot write MP4 header")?;
            self.config = config;
            self.start = time;
            self.mux = Some(mux);
        } else {
            if width != self.config.0
                || height != self.config.1
                || (!config.2.is_empty() && config != self.config)
            {
                return Err("Format changed");
            }
            if time <= self.last {
                return Ok(());
            }
            if idr || self.queued > 8 * 1024 * 1024 {
                self.flush(file)?;
            }
        }
        self.queued += bytes.len();
        let stamp = time - self.start;
        self.last = time;
        self.mux
            .as_mut()
            .ok_or("Missing muxer")?
            .write_video(stamp, stamp, &bytes, idr)
            .map_err(|_| "Invalid video timestamp")
    }
}

/// Return only complete moof/mdat pairs following the initialization segment.
pub(crate) fn boundary(file: &mut File) -> std::io::Result<u64> {
    let len = file.metadata()?.len();
    let (mut pos, mut good) = (0u64, 0);
    let (mut header, mut fragment) = (false, false);
    while pos + 8 <= len {
        file.seek(SeekFrom::Start(pos))?;
        let mut bytes = [0; 8];
        file.read_exact(&mut bytes)?;
        let [a, b, c, d, ..] = bytes;
        let size = u64::from(u32::from_be_bytes([a, b, c, d]));
        if size < 8 || size > len - pos {
            break;
        }
        let kind = &bytes[4..];
        if pos == 0 && kind != b"ftyp" {
            break;
        }
        pos += size;
        match kind {
            b"moov" => header = true,
            b"moof" if header => fragment = true,
            b"mdat" if fragment && size > 8 => {
                good = pos;
                fragment = false;
            }
            b"mfra" if good > 0 && !fragment => good = pos,
            b"ftyp" | b"free" | b"sidx" | b"styp" => (),
            _ => break,
        }
    }
    Ok(good)
}
#[cfg(test)]
mod tests {
    #[test]
    fn annex_b_handles_mixed_delimiters() {
        assert_eq!(
            super::units(&[0, 0, 0, 1, 103, 4, 0, 0, 1, 104, 8, 0, 0, 0, 1, 101, 3]),
            vec![&[103, 4][..], &[104, 8], &[101, 3]]
        );
    }
}
