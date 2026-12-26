//! Tauri 2 application entrypoint and IPC integration layer for `DualConnect`.

pub mod commands;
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
    tauri::Builder::default()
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
            if window.label() == "main" && matches!(event, tauri::WindowEvent::Destroyed) {
                window.state::<commands::lan::Network>().stop();
                commands::viewer::close_viewer(window.app_handle().clone());
            }
        })
        .invoke_handler(tauri::generate_handler![
            commands::lan::lan_command,
            commands::lan::window_preview,
            commands::storage::recording_space,
            commands::storage::external_mp4,
            commands::metrics::local_metrics,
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
