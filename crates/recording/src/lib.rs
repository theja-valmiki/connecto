//! COM 2 recording. Only bounded, nonblocking sends are permitted on media threads.
mod mp4;
mod store;
use std::path::PathBuf;
use std::sync::{
    Arc,
    atomic::{AtomicBool, Ordering},
    mpsc::{SyncSender, sync_channel},
};
pub use store::{Catalog, Entry, Result, Spec};

pub(crate) enum Packet {
    Screen(Vec<u8>),
    Window {
        time: u64,
        width: u32,
        height: u32,
        key: bool,
        data: Vec<u8>,
    },
}

/// Dropping the last handle closes the queue. Never wait on disk from a capture callback.
#[derive(Clone)]
pub struct Input {
    tx: SyncSender<Packet>,
    closed: Arc<AtomicBool>,
}
impl Input {
    /// Close admission immediately. Already accepted packets can finish writing.
    pub fn close(&self) {
        self.closed.store(true, Ordering::Release);
    }
    fn send(&self, packet: Packet) -> bool {
        if self.closed.load(Ordering::Acquire) {
            return false;
        }
        if self.tx.try_send(packet).is_err() {
            self.close();
            return false;
        }
        true
    }
    /// Receive a binary fragmented MP4 chunk from the authorized browser receiver.
    #[must_use]
    pub fn screen(&self, bytes: &[u8]) -> bool {
        !bytes.is_empty()
            && bytes.len() <= 8 * 1024 * 1024
            && self.send(Packet::Screen(bytes.to_vec()))
    }
    /// Receive the existing window encoder's Annex B output.
    #[must_use]
    pub fn window(&self, time: u64, width: u32, height: u32, key: bool, data: &[u8]) -> bool {
        !self.closed.load(Ordering::Acquire)
            && data.len() <= 4 * 1024 * 1024
            && self.send(Packet::Window {
                time,
                width,
                height,
                key,
                data: data.to_vec(),
            })
    }
}

/// Start one writer per authorized stream. A failed writer never tears down WebRTC.
/// # Errors
/// Reports thread allocation or initialization failure.
pub fn spawn(
    db: PathBuf,
    spec: Spec,
    notify: impl Fn(bool, Option<&'static str>) + Send + 'static,
) -> Result<Input> {
    let (tx, rx) = sync_channel(if spec.window { 16 } else { 3 });
    let closed = Arc::new(AtomicBool::new(false));
    let flag = closed.clone();
    std::thread::Builder::new()
        .name("recording-writer".into())
        .spawn(move || {
            let result = Catalog::open(&db)
                .and_then(|mut c| c.write(&spec, &rx, &flag, &|msg| notify(true, msg)));
            flag.store(true, Ordering::Release);
            notify(false, result.err());
        })
        .map_err(|_| "Cannot start writer")?;
    Ok(Input { tx, closed })
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn closed_input_never_accepts_another_sample() {
        let (tx, rx) = sync_channel(1);
        let input = Input {
            tx,
            closed: Arc::new(AtomicBool::new(false)),
        };
        assert!(input.screen(&[1]));
        assert!(!input.screen(&[2]));
        assert!(rx.try_recv().is_ok());
        assert!(!input.screen(&[3]));
    }
}
