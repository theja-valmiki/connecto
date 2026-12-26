//! Local-only recording authority. Grants arrive from the authenticated control loop.
#![allow(
    clippy::missing_errors_doc,
    clippy::needless_pass_by_value,
    reason = "Tauri-injected arguments and fixed IPC errors"
)]
use dualconnect_connection::{Action, AudioSignal, Event, Permission, VideoSignal};
use dualconnect_recording::{Catalog, Entry, Input, Result, Spec};
use std::{
    path::PathBuf,
    sync::{
        Arc, Mutex,
        atomic::{AtomicU64, Ordering},
    },
};
use tauri::{Emitter, Manager, WebviewWindow};
use tauri_plugin_opener::OpenerExt;
use tokio::sync::mpsc::Sender;
type Shared = Arc<Mutex<Gate>>;
struct Slot {
    token: u64,
    input: Input,
    audio: bool,
    started: bool,
}
impl Drop for Slot {
    fn drop(&mut self) {
        self.input.close();
    }
}
#[derive(Default)]
pub(super) struct Gate {
    session: String,
    peer: String,
    permissions: [bool; 3],
    sources: [Option<u32>; 2],
    audio: bool,
    slots: [Option<Slot>; 2],
    root: Option<PathBuf>,
}
impl Gate {
    fn can(&self, index: usize, audio: bool) -> bool {
        !self.session.is_empty()
            && self.sources[index].is_some()
            && self.permissions[index]
            && (!audio || (index == 0 && self.permissions[2] && self.audio))
    }
    fn status(&self, tx: &Sender<Action>) {
        let _ = tx.try_send(Action::Recording {
            session: self.session.clone(),
            screen: self.slots[0].as_ref().is_some_and(|s| s.started),
            audio: self.slots[0].as_ref().is_some_and(|s| s.started && s.audio),
            window: self.slots[1].as_ref().is_some_and(|s| s.started),
        });
    }
    pub(super) fn observe(&mut self, event: &Event, tx: &Sender<Action>) {
        match event {
            Event::Connected { id, peer, .. } => {
                *self = Self {
                    session: id.clone(),
                    peer: peer.name.clone(),
                    ..Self::default()
                }
            }
            Event::Disconnected | Event::Failed { .. } | Event::Reconnecting => {
                *self = Self::default();
            }
            Event::Permission { permission, allow } => match permission {
                Permission::Record => self.permissions[0] = *allow,
                Permission::WindowRecord => self.permissions[1] = *allow,
                Permission::RecordAudio => self.permissions[2] = *allow,
                _ => (),
            },
            Event::Audio { session, signal } if *session == self.session => match signal {
                AudioSignal::Ready { .. } => self.audio = true,
                AudioSignal::Stopped { .. } => self.audio = false,
                _ => (),
            },
            Event::Video {
                session,
                outgoing,
                signal,
            } if *session == self.session => {
                let i = usize::from(*outgoing);
                match signal {
                    VideoSignal::Ready { source } => {
                        self.slots[i] = None;
                        self.sources[i] = Some(*source);
                    }
                    VideoSignal::Stopped { .. } => self.sources[i] = None,
                    VideoSignal::Minimized { paused: true, .. } => {
                        self.slots[i] = None;
                        self.status(tx);
                    }
                    _ => (),
                }
            }
            _ => (),
        }
        for i in 0..2 {
            if self.slots[i]
                .as_ref()
                .is_some_and(|s| !self.can(i, s.audio))
            {
                self.slots[i] = None;
                self.status(tx);
            }
        }
    }
}
fn db(w: &WebviewWindow) -> Result<PathBuf> {
    super::require_console(w)?;
    let dir = w
        .path()
        .app_local_data_dir()
        .map_err(|_| "Catalog unavailable")?;
    std::fs::create_dir_all(&dir).map_err(|_| "Catalog unavailable")?;
    Ok(dir.join("recordings.sqlite"))
}
pub(super) fn approve(w: &WebviewWindow, path: &std::path::Path) -> Result<()> {
    Catalog::open(&db(w)?)?.approve(path)
}
fn gate(w: &WebviewWindow) -> Result<(Shared, Sender<Action>)> {
    super::require_console(w)?;
    w.state::<super::lan::Network>().recording()
}
static TOKEN: AtomicU64 = AtomicU64::new(1);
#[derive(serde::Deserialize)]
#[serde(deny_unknown_fields)]
/// Validated stream selection.
pub struct Start {
    session: String,
    outgoing: bool,
    audio: bool,
    path: String,
    minimum: u64,
    format: String,
    source: u32,
}
/// Begin a session-scoped recording after verifying both source and grant.
#[tauri::command]
pub async fn begin_recording(window: WebviewWindow, request: Start) -> Result<u64> {
    let (shared, tx) = gate(&window)?;
    let db = db(&window)?;
    recover_once(&Catalog::open(&db)?)?;
    let mut g = shared.lock().map_err(|_| "Busy")?;
    let i = usize::from(request.outgoing);
    if g.session != request.session
        || !g.can(i, request.audio)
        || g.sources[i] != Some(request.source)
        || g.slots[i].is_some()
        || request.minimum > 10000
        || request.format.len() > 140
    {
        return Err("Recording not authorized or already active");
    }
    let root = if let Some(root) = &g.root {
        root.clone()
    } else if request.path.is_empty() {
        let root = super::storage::destination(&window)?;
        approve(&window, &root)?;
        root
    } else {
        PathBuf::from(request.path)
    };
    let token = TOKEN.fetch_add(1, Ordering::Relaxed);
    let weak = Arc::downgrade(&shared);
    let sender = tx.clone();
    let spec = Spec {
        root: root.clone(),
        session: g.session.clone(),
        window: request.outgoing,
        audio: request.audio,
        reserve: request.minimum.max(2) << 30,
        peer: g.peer.clone(),
        format: request.format,
    };
    let input = dualconnect_recording::spawn(db, spec, move |active, error| {
        if let Some(shared) = weak.upgrade()
            && let Ok(mut state) = shared.lock()
            && state.slots[i].as_ref().is_some_and(|s| s.token == token)
        {
            if active {
                if let Some(slot) = &mut state.slots[i] {
                    slot.started = true;
                }
            } else {
                state.slots[i] = None;
            }
            state.status(&sender);
        }
        let _ = window.emit_to(
            "main",
            "recording-state",
            serde_json::json!({"token":token,"outgoing":i==1,"active":active,"error":error}),
        );
    })?;
    if request.outgoing {
        let tap = input.clone();
        tx.try_send(Action::Tap {
            session: g.session.clone(),
            source: request.source,
            sink: Box::new(move |t, w, h, k, d| tap.window(t, w, h, k, d)),
        })
        .map_err(|_| "Window busy")?;
    }
    g.root = Some(root);
    g.slots[i] = Some(Slot {
        token,
        started: false,
        input,
        audio: request.audio,
    });
    g.status(&tx);
    Ok(token)
}
/// Only accept binary MP4 packets for the currently authorized incoming slot.
#[tauri::command]
pub fn recording_chunk(window: WebviewWindow, request: tauri::ipc::Request<'_>) -> Result<()> {
    let (shared, _) = gate(&window)?;
    let g = shared.lock().map_err(|_| "Busy")?;
    let slot = g.slots[0].as_ref().ok_or("Inactive")?;
    let token = request
        .headers()
        .get("x-recording")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.parse::<u64>().ok());
    if let tauri::ipc::InvokeBody::Raw(bytes) = request.body()
        && token == Some(slot.token)
        && slot.input.screen(bytes)
    {
        return Ok(());
    }
    Err("Stale or excessive recording data")
}
/// Never stop sharing when ending a recording.
#[tauri::command]
pub fn end_recording(window: WebviewWindow, token: u64) -> Result<()> {
    let (shared, tx) = gate(&window)?;
    let mut g = shared.lock().map_err(|_| "Busy")?;
    for slot in &mut g.slots {
        if slot.as_ref().is_some_and(|s| s.token == token) {
            *slot = None;
        }
    }
    g.status(&tx);
    Ok(())
}
static RECOVERY: Mutex<bool> = Mutex::new(false);
fn recover_once(c: &Catalog) -> Result<()> {
    let mut done = RECOVERY.lock().map_err(|_| "Busy")?;
    if !*done {
        c.recover()?;
        *done = true;
    }
    Ok(())
}
/// Library operations use catalog identifiers. No caller-supplied media paths.
#[tauri::command]
pub async fn recording_library(
    window: WebviewWindow,
    op: String,
    id: String,
    label: String,
) -> Result<Vec<Entry>> {
    let path = db(&window)?;
    tauri::async_runtime::spawn_blocking(move || {
        let c = Catalog::open(&path)?;
        recover_once(&c)?;
        match op.as_str() {
            "list" => (),
            "delete" if label == "confirm" => c.delete(&id)?,
            "rename" => c.rename(&id, &label)?,
            "play" | "folder" | "export" => {
                let e = c.file(&id)?;
                if op == "folder" {
                    window
                        .opener()
                        .reveal_item_in_dir(&e.path)
                        .map_err(|_| "Folder unavailable")?;
                } else if op == "play" {
                    window
                        .opener()
                        .open_path(e.path.to_str().ok_or("Invalid path")?, None::<&str>)
                        .map_err(|_| "Player unavailable")?;
                } else {
                    let dest = rfd::FileDialog::new()
                        .add_filter("MP4", &["mp4"])
                        .set_file_name("Recording.mp4")
                        .save_file()
                        .ok_or("Export cancelled")?;
                    if !super::storage::local_path(&dest)
                        || dest
                            .extension()
                            .is_none_or(|ext| !ext.eq_ignore_ascii_case("mp4"))
                    {
                        return Err("Choose a local MP4 filename");
                    }
                    let mut src = std::fs::File::open(e.path).map_err(|_| "Source unavailable")?;
                    let mut out =
                        std::fs::File::create_new(dest).map_err(|_| "Choose a new filename")?;
                    std::io::copy(&mut src, &mut out).map_err(|_| "Export incomplete")?;
                }
            }
            _ => return Err("Invalid operation"),
        }
        c.list()
    })
    .await
    .map_err(|_| "Library unavailable")?
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn scopes_are_independent_and_expire_on_disconnect() {
        let (tx, _) = tokio::sync::mpsc::channel(4);
        let mut g = Gate {
            session: "test".into(),
            sources: [Some(1), Some(2)],
            audio: true,
            ..Gate::default()
        };
        assert!(!g.can(0, false));
        assert!(!g.can(1, false));
        g.observe(
            &Event::Permission {
                permission: Permission::Record,
                allow: true,
            },
            &tx,
        );
        assert!(g.can(0, false));
        assert!(!g.can(0, true));
        g.observe(
            &Event::Permission {
                permission: Permission::RecordAudio,
                allow: true,
            },
            &tx,
        );
        assert!(g.can(0, true));
        g.observe(
            &Event::Permission {
                permission: Permission::WindowRecord,
                allow: true,
            },
            &tx,
        );
        assert!(g.can(1, false));
        assert!(!g.can(1, true));
        g.observe(
            &Event::Permission {
                permission: Permission::Record,
                allow: false,
            },
            &tx,
        );
        assert!(!g.can(0, true));
        assert!(g.can(1, false));
        g.observe(&Event::Reconnecting, &tx);
        assert!(!g.can(1, false));
        assert_eq!(g.permissions, [false; 3]);
    }
}
