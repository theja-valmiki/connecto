//! Typed Tauri IPC commands for Phase 1 technical proof of concept.

use dualconnect_core::{CoreError, DeviceRole, ErrorCode, ModuleDescriptor, ModuleLifecycleState};
use dualconnect_diagnostics::{SystemSnapshot, collect_system_snapshot};
use dualconnect_windows_native::is_windows_target;
use serde::{Deserialize, Serialize};
use tauri::State;

use crate::state::AppState;

/// Structured IPC error serialized back to the React frontend.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CommandError {
    /// Machine-readable error code.
    pub code: ErrorCode,
    /// Human-readable diagnostic message.
    pub message: String,
    /// Whether the caller can recover or retry.
    pub recoverable: bool,
    /// Originating Rust module.
    pub source_module: String,
}

impl From<CoreError> for CommandError {
    fn from(value: CoreError) -> Self {
        Self {
            code: value.code,
            message: value.message,
            recoverable: value.recoverable,
            source_module: value.source_module,
        }
    }
}

/// Application metadata returned by `get_app_info`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfoResponse {
    /// Application display name.
    pub name: String,
    /// Semantic version.
    pub version: String,
    /// Provisional application identifier.
    pub identifier: String,
    /// Target platform flag (`windows`).
    pub target_os: String,
    /// Build mode (`debug` or `release`).
    pub build_profile: String,
    /// Currently configured device role.
    pub device_role: DeviceRole,
}

/// Host operating system and CPU metadata returned by `get_system_info`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemInfoResponse {
    /// Core host snapshot.
    pub snapshot: SystemSnapshot,
    /// Whether compiled for Windows native target.
    pub is_windows: bool,
}

/// Backend health and module readiness returned by `get_backend_status`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackendStatusResponse {
    /// Overall backend readiness label.
    pub status: String,
    /// Backend uptime in milliseconds.
    pub uptime_ms: u64,
    /// Indicates whether any heavy media module has been initialized.
    pub heavy_media_initialized: bool,
    /// Registered module inventory.
    pub modules: Vec<ModuleDescriptor>,
}

/// Optional ping payload for verifying typed bidirectional IPC and error handling.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PingRequest {
    /// Optional message to echo back; `"__simulate_error__"` triggers a structured error.
    pub message: Option<String>,
}

/// Typed ping response returned by `ping_backend`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PingResponse {
    /// Always `true` on success.
    pub ok: bool,
    /// Echoed message or default `"pong"`.
    pub echo: String,
    /// Backend uptime at response time in milliseconds.
    pub backend_uptime_ms: u64,
}

/// Builds the application metadata response.
#[must_use]
pub fn build_app_info(state: &AppState) -> AppInfoResponse {
    let build_profile = if cfg!(debug_assertions) {
        "debug"
    } else {
        "release"
    };

    AppInfoResponse {
        name: "DualConnect".to_owned(),
        version: env!("CARGO_PKG_VERSION").to_owned(),
        identifier: "com.dualconnect.desktop".to_owned(),
        target_os: std::env::consts::OS.to_owned(),
        build_profile: build_profile.to_owned(),
        device_role: state.device_role(),
    }
}

/// Builds the system info response.
#[must_use]
pub fn build_system_info() -> SystemInfoResponse {
    SystemInfoResponse {
        snapshot: collect_system_snapshot(),
        is_windows: is_windows_target(),
    }
}

/// Builds the backend status response.
#[must_use]
pub fn build_backend_status(state: &AppState) -> BackendStatusResponse {
    let heavy_media_initialized = state
        .modules()
        .iter()
        .filter(|m| m.heavy_media)
        .any(|m| m.state == ModuleLifecycleState::Ready);

    BackendStatusResponse {
        status: "ready".to_owned(),
        uptime_ms: state.uptime_ms(),
        heavy_media_initialized,
        modules: state.modules().to_vec(),
    }
}

/// Processes a backend ping request and validates structured error paths.
///
/// # Errors
/// Returns `CommandError` with `ErrorCode::InvalidInput` if `"__simulate_error__"` or whitespace-only
/// input is passed.
pub fn handle_ping(
    state: &AppState,
    request: Option<PingRequest>,
) -> Result<PingResponse, CommandError> {
    let raw_message = request
        .and_then(|r| r.message)
        .unwrap_or_else(|| "pong".to_owned());

    let trimmed = raw_message.trim();
    if raw_message.len() > 1024 {
        return Err(
            CoreError::invalid_input("dualconnect-ipc", "Ping message exceeds 1024 bytes").into(),
        );
    }
    if trimmed.is_empty() {
        return Err(
            CoreError::invalid_input("dualconnect-ipc", "Ping message must not be empty").into(),
        );
    }

    #[cfg(any(debug_assertions, test))]
    if trimmed == "__simulate_error__" {
        return Err(CoreError::invalid_input(
            "dualconnect-ipc",
            "Simulated structured IPC validation error",
        )
        .into());
    }

    Ok(PingResponse {
        ok: true,
        echo: trimmed.to_owned(),
        backend_uptime_ms: state.uptime_ms(),
    })
}

/// Returns application metadata for the landing view.
///
/// # Errors
/// Returns a structured `CommandError` if state retrieval fails.
#[allow(clippy::needless_pass_by_value)]
#[tauri::command]
pub fn get_app_info(state: State<'_, AppState>) -> Result<AppInfoResponse, CommandError> {
    Ok(build_app_info(&state))
}

/// Returns host OS and CPU information.
///
/// # Errors
/// Returns a structured `CommandError` if system inspection fails.
#[tauri::command]
pub fn get_system_info() -> Result<SystemInfoResponse, CommandError> {
    Ok(build_system_info())
}

/// Returns native backend status and module inventory.
///
/// # Errors
/// Returns a structured `CommandError` if backend state inspection fails.
#[allow(clippy::needless_pass_by_value)]
#[tauri::command]
pub fn get_backend_status(
    state: State<'_, AppState>,
) -> Result<BackendStatusResponse, CommandError> {
    Ok(build_backend_status(&state))
}

/// Verifies bidirectional React-to-Rust IPC and structured error handling.
///
/// # Errors
/// Returns `CommandError` on invalid input or simulated error triggers.
#[allow(clippy::needless_pass_by_value)]
#[tauri::command]
pub fn ping_backend(
    state: State<'_, AppState>,
    payload: Option<PingRequest>,
) -> Result<PingResponse, CommandError> {
    handle_ping(&state, payload)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn app_info_returns_expected_metadata() {
        let state = AppState::new();
        let info = build_app_info(&state);
        assert_eq!(info.name, "DualConnect");
        let config: serde_json::Value =
            serde_json::from_str(include_str!("../../tauri.conf.json")).unwrap_or_default();
        assert_eq!(config["version"], info.version);
        assert_eq!(info.identifier, "com.dualconnect.desktop");
    }

    #[test]
    fn backend_status_reports_lazy_media_uninitialized() {
        let state = AppState::new();
        let status = build_backend_status(&state);
        assert_eq!(status.status, "ready");
        assert!(!status.heavy_media_initialized);
        assert_eq!(status.modules.len(), 10);
    }

    #[test]
    fn ping_succeeds_with_default_and_handles_simulated_error() {
        let state = AppState::new();
        let ok_res = handle_ping(&state, None);
        assert!(matches!(ok_res, Ok(ref res) if res.ok && res.echo == "pong"));

        let err_res = handle_ping(
            &state,
            Some(PingRequest {
                message: Some("__simulate_error__".to_owned()),
            }),
        );
        assert!(matches!(err_res, Err(ref err) if err.code == ErrorCode::InvalidInput));
    }
}
