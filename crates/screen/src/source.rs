//! Windows picker lifetime stays on its owning thread.
#![allow(
    unsafe_code,
    reason = "WinRT apartment lifetime and IsIconic require Win32 FFI"
)]
use windows::Win32::{
    Foundation::HWND,
    System::WinRT::{RO_INIT_MULTITHREADED, RoInitialize, RoUninitialize},
    UI::WindowsAndMessaging::IsIconic,
};
use windows_capture::{settings::GraphicsCaptureItemType, window::Window};
struct Apartment(std::marker::PhantomData<std::rc::Rc<()>>);
impl Drop for Apartment {
    fn drop(&mut self) {
        // SAFETY: created only after successful initialization on this same worker.
        unsafe { RoUninitialize() }
    }
}
/// A local candidate. Raw window handles never cross IPC.
pub struct Choice {
    window: Window,
    pid: u32,
    title: String,
}
impl Choice {
    /// List visible third-party application windows only.
    #[must_use]
    pub fn list() -> Vec<Self> {
        Window::enumerate()
            .unwrap_or_default()
            .into_iter()
            .filter_map(|window| {
                let pid = window.process_id().ok()?;
                let title = window.title().ok()?;
                let app = window.process_name().ok()?;
                if pid == std::process::id()
                    || pid == 0
                    || title.trim().is_empty()
                    || matches!(title.as_str(), "Program Manager" | "Task Switching")
                    || app.eq_ignore_ascii_case("dualconnect.exe")
                {
                    return None;
                }
                Some(Self { window, pid, title })
            })
            .take(128)
            .collect()
    }
    /// Display title for local consent.
    #[must_use]
    pub fn label(&self) -> String {
        format!(
            "{} · {}",
            self.window.process_name().unwrap_or_default(),
            self.title.chars().take(200).collect::<String>()
        )
    }
    fn valid(&self) -> bool {
        self.window.is_valid()
            && self.window.process_id().ok() == Some(self.pid)
            && self.window.title().ok().as_ref() == Some(&self.title)
    }
    /// Bind exactly one application window to an immutable WGC item.
    /// # Errors
    /// Selection changed or Windows rejected the window.
    pub fn bind(self) -> windows::core::Result<Option<Source>> {
        if !self.valid() {
            return Ok(None);
        }
        // SAFETY: fresh dedicated worker, balanced by non-Send Apartment.
        unsafe {
            RoInitialize(RO_INIT_MULTITHREADED)?;
        }
        let apartment = Apartment(std::marker::PhantomData);
        if !GraphicsCaptureSession::IsSupported()? {
            return Ok(None);
        }
        let GraphicsCaptureItemType::Window((item, window)) = self.window.try_into()? else {
            return Ok(None);
        };
        if !self.valid() {
            return Ok(None);
        }
        Source::watch(item, None, Some((window, self.pid)), Some(apartment)).map(Some)
    }
}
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
    item: GraphicsCaptureItem,
    _picked: Option<PickedGraphicsCaptureItem>,
    window: Option<(Window, u32)>,
    _apartment: Option<Apartment>,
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
        Ok(Some(Self::watch(
            picked.item.clone(),
            Some(picked),
            None,
            None,
        )?))
    }
    fn watch(
        item: GraphicsCaptureItem,
        picked: Option<PickedGraphicsCaptureItem>,
        window: Option<(Window, u32)>,
        apartment: Option<Apartment>,
    ) -> windows::core::Result<Self> {
        let closed = Arc::new(AtomicBool::new(false));
        let signal = closed.clone();
        let token = item.Closed(&TypedEventHandler::new(move |_, _| {
            signal.store(true, Ordering::Release);
            Ok(())
        }))?;
        Ok(Self {
            item,
            _picked: picked,
            window,
            _apartment: apartment,
            closed,
            token,
        })
    }
    /// Local display label only.
    #[must_use]
    pub fn label(&self) -> String {
        self.item
            .DisplayName()
            .map(|s| s.to_string())
            .unwrap_or_default()
    }
    /// Never re-resolve a window handle or substitute a new display.
    #[must_use]
    pub fn closed(&self) -> bool {
        self.closed.load(Ordering::Acquire)
            || self
                .window
                .is_some_and(|(w, pid)| w.process_id().ok() != Some(pid))
    }
    /// Windows may stop producing frames while minimized.
    #[must_use]
    pub fn minimized(&self) -> bool {
        // SAFETY: IsIconic queries a window handle without dereferencing it.
        self.window
            .is_some_and(|(w, _)| unsafe { IsIconic(HWND(w.as_raw_hwnd())).as_bool() })
    }
    pub(crate) fn item(&self) -> &GraphicsCaptureItem {
        &self.item
    }
}
impl Drop for Source {
    fn drop(&mut self) {
        let _ = self.item.RemoveClosed(self.token);
    }
}
