//! Tauri 2 application entrypoint and IPC integration layer for `DualConnect`.

pub mod commands;
#[cfg(windows)]
mod desktop;
#[tauri::command]
#[allow(clippy::needless_pass_by_value)]
fn desktop_notice(window: tauri::WebviewWindow, kind: String) -> Result<(), &'static str> {
    use tauri_plugin_notification::NotificationExt;
    if window.label() != "main" {
        return Err("Main window required");
    }
    let text = match kind.as_str() {
        "connected" => "Device connected",
        "disconnected" => "Session ended",
        "reconnecting" => "Connection interrupted",
        "restored" => "Connection restored",
        "video" => "Video sharing started",
        "videoOff" => "Video sharing stopped",
        "audio" => "Audio sharing started",
        "audioOff" => "Audio sharing stopped",
        "incoming" => "Incoming video available",
        "display" => "Check viewer or display settings",
        "recording" => "Recording on COM 2",
        "recordEnded" => "Recording stopped. Check the library for details.",
        "recordFailure" => "Check the recording library for an interruption.",
        "source" => "Shared source unavailable",
        _ => return Err("Unknown event"),
    };
    window
        .notification()
        .builder()
        .title("DualConnect")
        .body(text)
        .show()
        .map_err(|_| "Notifications unavailable")
}

pub mod events;
pub mod state;

use state::AppState;

/// Initializes and runs the Tauri desktop application.
///
/// # Panics
/// Delegates startup failure handling to Tauri's runtime runner if the windowing context
/// cannot be created.
#[allow(clippy::expect_used)]
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();
    #[cfg(windows)]
    let builder = builder.setup(desktop::setup);
    builder
        .plugin(tauri_plugin_notification::init())
        .manage(AppState::new())
        .manage(commands::lan::Network::default())
        .plugin(tauri_plugin_opener::init())
        .on_page_load(|webview, payload| {
            use tauri::Manager;
            if webview.label() == "main"
                && matches!(payload.event(), tauri::webview::PageLoadEvent::Started)
            {
                webview.state::<commands::lan::Network>().stop();
            }
        })
        .on_window_event(|window, event| {
            use tauri::Manager;
            if window.label() == "viewer" && matches!(event, tauri::WindowEvent::Destroyed) {
                use tauri::Emitter;
                let _ = window.emit_to("main", "viewer-closed", ());
            }
            if window.label() == "main" && matches!(event, tauri::WindowEvent::Destroyed) {
                window.state::<commands::lan::Network>().stop();
                commands::viewer::close_viewer(window.app_handle().clone());
            }
        })
        .invoke_handler(tauri::generate_handler![
            desktop_notice,
            commands::recording::begin_recording,
            commands::recording::end_recording,
            commands::recording::recording_chunk,
            commands::recording::recording_library,
            commands::lan::lan_command,
            commands::lan::window_preview,
            commands::storage::recording_space,
            commands::storage::external_mp4,
            commands::metrics::local_metrics,
            commands::metrics::diagnostics,
            commands::chat::chat,
            commands::viewer::open_viewer,
            commands::viewer::current_desktop,
            commands::viewer::return_viewer,
            commands::viewer::close_viewer,
            commands::preferences::get_preferences,
            commands::preferences::save_preferences,
            commands::preferences::get_device_info,
            commands::system::get_app_info,
            commands::system::get_system_info,
            commands::system::get_backend_status,
            commands::system::ping_backend,
        ])
        .run(tauri::generate_context!())
        .expect("error while running DualConnect tauri application");
}
