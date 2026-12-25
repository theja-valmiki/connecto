//! Read-only storage inspection and user-initiated external playback.
use std::path::{Path, PathBuf};
use tauri::{Manager, WebviewWindow};
use tauri_plugin_opener::OpenerExt;

#[derive(serde::Serialize)]
/// Local volume capacity in bytes.
pub struct Space {
    path: PathBuf,
    free: u64,
    total: u64,
}

fn inspect(path: PathBuf, root: &Path) -> Result<Space, &'static str> {
    if !root.is_absolute() || !root.is_dir() {
        return Err("Choose an existing directory");
    }
    let disks = sysinfo::Disks::new_with_refreshed_list();
    let d = disks
        .list()
        .iter()
        .filter(|d| root.starts_with(d.mount_point()))
        .max_by_key(|d| d.mount_point().as_os_str().len())
        .ok_or("Storage unavailable")?;
    Ok(Space {
        path,
        free: d.available_space(),
        total: d.total_space(),
    })
}

/// Inspect a recording destination without creating files.
/// # Errors
/// Fails on cancellation, unsupported volumes or inaccessible paths.
#[tauri::command]
pub async fn recording_space(
    window: WebviewWindow,
    path: String,
    pick: bool,
) -> Result<Space, &'static str> {
    if window.label() != "main" {
        return Err("Main window required");
    }
    let docs = window
        .path()
        .document_dir()
        .map_err(|_| "Documents unavailable")?;
    tauri::async_runtime::spawn_blocking(move || {
        if !pick && path.is_empty() {
            return inspect(docs.join("DualConnect").join("Recordings"), &docs);
        }
        let folder = if pick {
            rfd::FileDialog::new().pick_folder().ok_or("No selection")?
        } else {
            PathBuf::from(path)
        };
        inspect(folder.clone(), &folder)
    })
    .await
    .map_err(|_| "Storage unavailable")?
}

/// Only open files explicitly selected via a native dialog.
/// # Errors
/// Fails when no supported file is selected or the OS rejects playback.
#[tauri::command]
pub async fn external_mp4(window: WebviewWindow, location: bool) -> Result<(), &'static str> {
    if window.label() != "main" {
        return Err("Main window required");
    }
    let file = tauri::async_runtime::spawn_blocking(|| {
        rfd::FileDialog::new()
            .add_filter("MP4", &["mp4"])
            .pick_file()
    })
    .await
    .ok()
    .flatten()
    .filter(|p| {
        p.is_file()
            && p.extension()
                .is_some_and(|ext| ext.eq_ignore_ascii_case("mp4"))
    })
    .ok_or("Select a local MP4")?;
    if location {
        window.opener().reveal_item_in_dir(file)
    } else {
        window
            .opener()
            .open_path(file.to_str().ok_or("Invalid path")?, None::<&str>)
    }
    .map_err(|_| "Unable to open file")
}
