//! WGC capture with a two-texture frame pool and an independent cancellation handle.
use crate::source::Source;
use std::sync::{
    Arc, Mutex,
    atomic::{AtomicBool, Ordering},
};
use windows::{
    Graphics::{
        Capture::{Direct3D11CaptureFrame, Direct3D11CaptureFramePool, GraphicsCaptureSession},
        DirectX::DirectXPixelFormat,
        SizeInt32,
    },
    Win32::Graphics::Direct3D11::ID3D11Device,
};
use windows_capture::d3d11::{create_d3d_device, create_direct3d_device};
/// Closing the WGC session is independent of encoder progress.
#[derive(Clone, Default)]
pub struct Stop(Arc<Mutex<Option<GraphicsCaptureSession>>>, Arc<AtomicBool>);
impl Stop {
    /// Release the source and prevent late initialization.
    pub fn cancel(&self) {
        self.1.store(true, Ordering::Release);
        if let Ok(mut guard) = self.0.lock()
            && let Some(s) = guard.take()
        {
            let _ = s.Close();
        }
    }
    /// True after a stop, revoke or disconnect.
    #[must_use]
    pub fn stopped(&self) -> bool {
        self.1.load(Ordering::Acquire)
    }
}
/// Live pool, created only after confirmation and a viewer offer.
pub struct Capture {
    /// Shared Direct3D device.
    pub device: ID3D11Device,
    pool: Direct3D11CaptureFramePool,
    size: SizeInt32,
    stop: Stop,
}
const FORMAT: DirectXPixelFormat = DirectXPixelFormat::B8G8R8A8UIntNormalized;
impl Capture {
    /// Initialize the authorized item. Preserve all Windows border and protection defaults.
    #[must_use]
    pub fn open(source: &Source, stop: Stop) -> Option<Self> {
        if source.closed() || stop.stopped() {
            return None;
        }
        let (device, _) = create_d3d_device().ok()?;
        let dx = create_direct3d_device(&device).ok()?;
        let size = source.item().Size().ok()?;
        let pool = Direct3D11CaptureFramePool::CreateFreeThreaded(&dx, FORMAT, 2, size).ok()?;
        let session = pool.CreateCaptureSession(source.item()).ok()?;
        {
            let mut slot = stop.0.lock().ok()?;
            if stop.stopped() || slot.is_some() {
                return None;
            }
            session.StartCapture().ok()?;
            *slot = Some(session);
        }
        Some(Self {
            device,
            pool,
            size,
            stop,
        })
    }
    /// Drain stale frames. Recreate before using any resized surface.
    /// # Errors
    /// Propagates graphics errors or invalid content bounds.
    pub fn latest(&mut self) -> windows::core::Result<Option<Direct3D11CaptureFrame>> {
        let Ok(mut f) = self.pool.TryGetNextFrame() else {
            return Ok(None);
        };
        if let Ok(next) = self.pool.TryGetNextFrame() {
            f.Close()?;
            f = next;
        }
        let size = f.ContentSize()?;
        if size.Width != self.size.Width || size.Height != self.size.Height {
            f.Close()?;
            if size.Width > 0 && size.Height > 0 {
                let dx = create_direct3d_device(&self.device)
                    .map_err(|_| windows::core::Error::from_thread())?;
                self.pool.Recreate(&dx, FORMAT, 2, size)?;
                self.size = size;
            }
            return Ok(None);
        }
        Ok(Some(f))
    }
}
impl Drop for Capture {
    fn drop(&mut self) {
        if let Ok(mut slot) = self.stop.0.lock()
            && let Some(s) = slot.take()
        {
            let _ = s.Close();
        }
        let _ = self.pool.Close();
    }
}
