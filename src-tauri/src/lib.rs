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
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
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
