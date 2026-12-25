//! Fixed-purpose local viewer window.
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

/// Create or focus the one view-only simulation window.
/// # Errors
/// Returns a fixed message if the caller or platform cannot open the viewer.
#[tauri::command]
pub async fn open_viewer(window: WebviewWindow) -> Result<(), &'static str> {
    if window.label() != "main" {
        return Err("Main window required");
    }
    if let Some(viewer) = window.get_webview_window("viewer") {
        return viewer.set_focus().map_err(|_| "Cannot focus viewer");
    }
    WebviewWindowBuilder::new(
        window.app_handle(),
        "viewer",
        WebviewUrl::App("index.html?detached".into()),
    )
    .title("DualConnect · View only · Simulation")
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
