//! Narrow native preference and device commands.
use super::system::CommandError;
use crate::state::AppState;
use dualconnect_core::CoreError;
use dualconnect_storage::preferences::{self, Preferences, Snapshot, Theme};
use serde::Serialize;
use tauri::{AppHandle, Manager, State};

fn directory(app: &AppHandle) -> Result<std::path::PathBuf, CommandError> {
    app.path().app_local_data_dir().map_err(|_| {
        CoreError::invalid_input(
            "dualconnect-storage",
            "Local application data is unavailable.",
        )
        .into()
    })
}

/// Device display metadata only.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DeviceInfo {
    hostname: String,
    operating_system: &'static str,
    architecture: &'static str,
}

/// Return the Windows session computer name without querying hardware identifiers.
#[tauri::command]
#[must_use]
pub fn get_device_info() -> DeviceInfo {
    let hostname = std::env::var("COMPUTERNAME")
        .ok()
        .filter(|v| {
            !v.trim().is_empty() && v.chars().count() <= 64 && !v.chars().any(char::is_control)
        })
        .unwrap_or_else(|| "Windows PC".to_owned());
    DeviceInfo {
        hostname: hostname.trim().to_owned(),
        operating_system: std::env::consts::OS,
        architecture: std::env::consts::ARCH,
    }
}

/// Read the native snapshot before selecting a layout.
/// # Errors
/// Returns a sanitized storage error.
#[tauri::command(async)]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri injects owned command handles"
)]
pub fn get_preferences(
    app: AppHandle,
    state: State<'_, AppState>,
    legacy_theme: Option<Theme>,
) -> Result<Snapshot, CommandError> {
    let mut role = state
        .role
        .lock()
        .unwrap_or_else(std::sync::PoisonError::into_inner);
    let snapshot = preferences::load(&directory(&app)?, legacy_theme)?;
    *role = snapshot.preferences.role();
    Ok(snapshot)
}

/// Validate both snapshots before writing and changing diagnostic role.
/// # Errors
/// Invalid input, stale snapshots or I/O errors are returned as command errors.
#[tauri::command(async)]
#[allow(
    clippy::needless_pass_by_value,
    reason = "Tauri injects owned command handles"
)]
pub fn save_preferences(
    app: AppHandle,
    state: State<'_, AppState>,
    payload: serde_json::Value,
    expected: serde_json::Value,
) -> Result<Preferences, CommandError> {
    let previous = serde_json::from_value(expected).map_err(|_| {
        CoreError::invalid_input("dualconnect-storage", "Invalid previous preferences.")
    })?;
    let mut role = state
        .role
        .lock()
        .unwrap_or_else(std::sync::PoisonError::into_inner);
    let saved = preferences::save(&directory(&app)?, payload, &previous)?;
    if *role != saved.role() {
        app.state::<super::lan::Network>().stop();
    }
    *role = saved.role();
    Ok(saved)
}
