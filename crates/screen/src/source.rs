//! Windows picker lifetime stays on its owning thread.
use std::sync::{
    Arc,
    atomic::{AtomicBool, Ordering},
};
use windows::{
    Foundation::TypedEventHandler,
    Graphics::Capture::{GraphicsCaptureItem, GraphicsCaptureSession},
};
use windows_capture::graphics_capture_picker::{
    Error, GraphicsCapturePicker, PickedGraphicsCaptureItem,
};
/// A picker result alone does not start capture.
pub struct Source {
    picked: PickedGraphicsCaptureItem,
    closed: Arc<AtomicBool>,
    token: i64,
}
impl Source {
    /// Display the system picker. Cancellation produces no selection.
    /// # Errors
    /// OS capture or picker support unavailable.
    pub fn pick() -> Result<Option<Self>, Error> {
        let picked = match GraphicsCapturePicker::pick_item() {
            Ok(Some(p)) => p,
            Ok(None) | Err(Error::Canceled) => return Ok(None),
            Err(e) => return Err(e),
        };
        if !GraphicsCaptureSession::IsSupported()? {
            return Err(Error::WindowsError(windows::core::Error::from_hresult(
                windows::core::HRESULT(0x8000_4001_u32.cast_signed()),
            )));
        }
        let closed = Arc::new(AtomicBool::new(false));
        let signal = closed.clone();
        let token = picked.item.Closed(&TypedEventHandler::new(move |_, _| {
            signal.store(true, Ordering::Release);
            Ok(())
        }))?;
        Ok(Some(Self {
            picked,
            closed,
            token,
        }))
    }
    /// Local display label only.
    #[must_use]
    pub fn label(&self) -> String {
        self.picked
            .item
            .DisplayName()
            .map(|s| s.to_string())
            .unwrap_or_default()
    }
    /// Never re-resolve a window handle or substitute a new display.
    #[must_use]
    pub fn closed(&self) -> bool {
        self.closed.load(Ordering::Acquire)
    }
    pub(crate) fn item(&self) -> &GraphicsCaptureItem {
        &self.picked.item
    }
}
impl Drop for Source {
    fn drop(&mut self) {
        let _ = self.picked.item.RemoveClosed(self.token);
    }
}
