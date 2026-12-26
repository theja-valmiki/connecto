//! Fixed-purpose local viewer window.
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

/// Create or focus the one view-only window.
/// # Errors
/// Returns a fixed message if the caller or platform cannot open the viewer.
#[tauri::command]
pub async fn open_viewer(window: WebviewWindow) -> Result<(), &'static str> {
    if window.label() != "main" {
        return Err("Main window required");
    }
    if let Some(viewer) = window.get_webview_window("viewer") {
        viewer.unminimize().map_err(|_| "Cannot restore viewer")?;
        return viewer.set_focus().map_err(|_| "Cannot focus viewer");
    }
    WebviewWindowBuilder::new(
        window.app_handle(),
        "viewer",
        WebviewUrl::App("index.html?detached".into()),
    )
    .center()
    .title("DualConnect · View only")
    .inner_size(960., 600.)
    .min_inner_size(640., 420.)
    .build()
    .map(|_| ())
    .map_err(|_| "Cannot open viewer")
}

/// Dispose the optional viewer without affecting the session.
#[tauri::command]
#[allow(clippy::needless_pass_by_value, reason = "Tauri command injection")]
pub fn close_viewer(app: AppHandle) {
    if let Some(viewer) = app.get_webview_window("viewer") {
        let _ = viewer.destroy();
    }
}

/// Query only the calling window on its UI apartment. None means Task View only.
#[tauri::command]
#[allow(clippy::needless_pass_by_value, unsafe_code)]
#[must_use]
pub fn current_desktop(window: WebviewWindow) -> Option<bool> {
    #[cfg(windows)]
    {
        use windows::Win32::{
            System::Com::{CLSCTX_ALL, CoCreateInstance},
            UI::Shell::{IVirtualDesktopManager, VirtualDesktopManager},
        };
        let hwnd = window.hwnd().ok()?;
        // SAFETY: Tauri initializes COM on this thread and owns the live HWND.
        unsafe {
            let desktops: IVirtualDesktopManager =
                CoCreateInstance(&VirtualDesktopManager, None, CLSCTX_ALL).ok()?;
            desktops
                .IsWindowOnCurrentVirtualDesktop(hwnd)
                .ok()
                .map(windows::core::BOOL::as_bool)
        }
    }
    #[cfg(not(windows))]
    {
        let _ = window;
        None
    }
}

/// Return from the detached viewer to its owner.
/// # Errors
/// Fails if the owning window has gone away.
#[tauri::command]
#[allow(clippy::needless_pass_by_value)]
pub fn return_viewer(window: WebviewWindow) -> Result<(), &'static str> {
    if window.label() != "viewer" {
        return Err("Viewer required");
    }
    let main = window
        .get_webview_window("main")
        .ok_or("Main window closed")?;
    main.unminimize()
        .and_then(|()| main.set_focus())
        .map_err(|_| "Cannot focus main window")?;
    window.close().map_err(|_| "Cannot close viewer")
}
