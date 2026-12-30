//! Tauri IPC command registrations.

pub mod chat;
pub mod metrics;
pub mod preferences;
pub mod storage;
pub mod system;
pub mod viewer;

pub(super) fn require_console(window: &tauri::WebviewWindow) -> Result<(), &'static str> {
    use tauri::Manager;
    let state = window.state::<crate::state::AppState>();
    let role = state.role.lock().map_err(|_| "Role unavailable")?;
    if window.label() == "main" && matches!(*role, dualconnect_core::DeviceRole::Companion) {
        Ok(())
    } else {
        Err("Management console required")
    }
}
pub mod lan;

pub mod recording;
