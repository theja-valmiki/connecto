//! Native LAN command boundary. Only the main window can start jobs.
use super::recording::Gate;
use dualconnect_connection::{self as lan, Action, Event, Fault};
use dualconnect_core::DeviceRole;
use serde::Deserialize;
use std::sync::{Arc, Mutex};
use tauri::{Emitter, Manager, WebviewWindow};
use tokio::{sync::mpsc, task::JoinHandle};

#[derive(Default)]
struct Jobs {
    capture: Option<Arc<Mutex<Gate>>>,
    restricted: u8,
    scan: Option<JoinHandle<()>>,
    task: Option<JoinHandle<()>>,
    tx: Option<mpsc::Sender<Action>>,
}
impl Jobs {
    fn cancel(&mut self) {
        if let Some(t) = self.scan.take() {
            t.abort();
        }
        if let Some(t) = self.task.take() {
            t.abort();
        }
        if let Some(g) = self.capture.take()
            && let Ok(mut state) = g.lock()
        {
            *state = Gate::default();
        }
        self.tx = None;
    }
}
/// Native tasks are scoped to the application.
#[derive(Default)]
pub struct Network(Mutex<Jobs>);
impl Network {
    pub(super) fn recording(
        &self,
    ) -> Result<(Arc<Mutex<Gate>>, mpsc::Sender<Action>), &'static str> {
        let jobs = self.0.lock().map_err(|_| "Busy")?;
        Ok((
            jobs.capture.clone().ok_or("Disconnected")?,
            jobs.tx.clone().ok_or("Disconnected")?,
        ))
    }
    #[cfg(windows)]
    pub(crate) fn restrict(&self, flag: u8, blocked: bool) -> bool {
        let Ok(mut jobs) = self.0.lock() else {
            return false;
        };
        if !blocked {
            jobs.restricted &= !flag;
            return false;
        }
        jobs.restricted |= flag;
        let active = jobs.task.is_some() || jobs.scan.is_some();
        jobs.cancel();
        active
    }
    pub(crate) fn stop(&self) {
        if let Ok(mut j) = self.0.lock() {
            j.cancel();
        }
    }
}
/// Closed set of role-checked requests.
#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "camelCase", deny_unknown_fields)]
#[allow(missing_docs, reason = "Tagged LAN command schema")]
pub enum Request {
    Devices,
    Forget,
    Peers,
    Interfaces,
    Ice,
    ConfigureIce {
        ice: lan::trust::Ice,
    },
    Revoke {
        id: String,
    },
    Browse,
    StopBrowse,
    Cancel,
    Host {
        port: u16,
        name: String,
        retry: u64,
        selected: Option<String>,
        #[serde(default)]
        remote: bool,
    },
    Join {
        address: String,
        name: String,
        code: String,
        retry: u64,
        selected: Option<String>,
        #[serde(default)]
        remote: bool,
    },
    Control {
        action: Action,
    },
}
fn start(window: WebviewWindow, j: &mut Jobs, cfg: lan::Config) {
    let (tx, rx) = mpsc::channel(16);
    let capture = (!cfg.primary).then(|| Arc::new(Mutex::new(Gate::default())));
    j.capture.clone_from(&capture);
    let observer = capture.clone();
    j.tx = Some(tx.clone());
    j.task = Some(tokio::spawn(async move {
        let view = window.clone();
        let result = Box::pin(lan::run_detailed(cfg, rx, move |event| {
            if let Some(shared) = &observer
                && let Ok(mut state) = shared.lock()
            {
                state.observe(&event, &tx);
            }
            let _ = view.emit_to("main", "lan-state", event);
        }))
        .await;
        if let Some(shared) = capture
            && let Ok(mut state) = shared.lock()
        {
            *state = Gate::default();
        }
        let event = result.map_or_else(
            |(error, site, line)| Event::Failed { error, site, line },
            |()| Event::Disconnected,
        );
        let _ = window.emit_to("main", "lan-state", event);
    }));
}
/// Run a validated operation off the UI thread.
/// # Errors
/// Returns only sanitized codes. No keys are returned.
#[tauri::command]
pub async fn lan_command(
    window: WebviewWindow,
    request: Request,
) -> Result<serde_json::Value, Fault> {
    if window.label() != "main" {
        return Err(Fault::Denied);
    }
    let state = window.state::<crate::state::AppState>();
    let role = *state.role.lock().map_err(|_| Fault::Denied)?;
    if role == DeviceRole::Unassigned {
        return Err(Fault::Denied);
    }
    let profile = window.app_handle().config().identifier.clone();
    let net = window.state::<Network>();
    let mut jobs = net.0.lock().map_err(|_| Fault::Busy)?;
    if jobs.restricted != 0 && !matches!(request, Request::Cancel | Request::StopBrowse) {
        return Err(Fault::Denied);
    }
    let busy = jobs.task.as_ref().is_some_and(|t| !t.is_finished());
    dispatch(&window, request, role, profile, &mut jobs, busy)
}
fn browse(window: &WebviewWindow, jobs: &mut Jobs) {
    jobs.cancel();
    let view = window.clone();
    jobs.scan = Some(tokio::spawn(async move {
        if let Err(error) = lan::discovery::browse(|items| {
            let _ = view.emit_to("main", "lan-devices", items);
        })
        .await
        {
            let _ = view.emit_to(
                "main",
                "lan-state",
                Event::Failed {
                    error,
                    site: "browse",
                    line: line!(),
                },
            );
        }
    }));
}
fn dispatch(
    window: &WebviewWindow,
    request: Request,
    role: DeviceRole,
    profile: String,
    jobs: &mut Jobs,
    busy: bool,
) -> Result<serde_json::Value, Fault> {
    match request {
        Request::Ice => {
            return serde_json::to_value(lan::trust::ice(&profile)?).map_err(|_| Fault::Storage);
        }
        Request::ConfigureIce { ice } if !busy => lan::trust::configure(&profile, ice)?,
        Request::Interfaces => {
            return serde_json::to_value(lan::interfaces()).map_err(|_| Fault::Address);
        }
        Request::Peers => {
            return serde_json::to_value(lan::trust::list(&profile)?).map_err(|_| Fault::Storage);
        }
        Request::Revoke { id } => {
            jobs.cancel();
            let _ = window.emit_to("main", "lan-state", Event::Disconnected);
            lan::trust::revoke(&profile, &id)?;
        }
        Request::Devices => {
            return serde_json::to_value(lan::trust::devices(&profile)?)
                .map_err(|_| Fault::Storage);
        }
        Request::Forget | Request::Cancel => {
            jobs.cancel();
            let _ = window.emit_to("main", "lan-state", Event::Disconnected);
            if matches!(request, Request::Forget) {
                lan::trust::forget(&profile)?;
            }
        }
        Request::Control { action } => jobs
            .tx
            .as_ref()
            .ok_or(Fault::Disconnected)?
            .try_send(action)
            .map_err(|_| Fault::Busy)?,
        Request::StopBrowse => {
            if let Some(t) = jobs.scan.take() {
                t.abort();
            }
        }
        _ if busy => return Err(Fault::Busy),
        Request::Browse if role == DeviceRole::Primary => browse(window, jobs),
        Request::Host {
            port,
            name,
            retry,
            selected,
            remote,
        } if role == DeviceRole::Companion => {
            jobs.cancel();
            start(
                window.clone(),
                jobs,
                lan::Config {
                    primary: false,
                    name,
                    profile,
                    port,
                    target: None,
                    code: String::new().into(),
                    retry,
                    selected,
                    remote,
                },
            );
        }
        Request::Join {
            address,
            name,
            code,
            retry,
            selected,
            remote,
        } if role == DeviceRole::Primary => {
            let target = if remote {
                lan::routed(&address)?
            } else {
                lan::manual(&address)?
            };
            if !code.is_empty() && (code.len() != 6 || !code.bytes().all(|b| b.is_ascii_digit())) {
                return Err(Fault::Authentication);
            }
            jobs.cancel();
            start(
                window.clone(),
                jobs,
                lan::Config {
                    primary: true,
                    name,
                    profile,
                    port: target.port(),
                    target: Some(target),
                    code: code.into(),
                    retry,
                    selected,
                    remote,
                },
            );
        }
        _ => return Err(Fault::Denied),
    }
    Ok(serde_json::Value::Null)
}

/// Request one compressed H.264 keyframe without starting capture or retaining frames.
/// # Errors
/// Denied for detached windows, stale sessions and inactive sources.
#[tauri::command]
pub async fn window_preview(
    window: WebviewWindow,
    session: String,
    source: u32,
) -> Result<tauri::ipc::Response, Fault> {
    if window.label() != "main" {
        return Err(Fault::Denied);
    }
    let (reply, rx) = tokio::sync::oneshot::channel();
    {
        let net = window.state::<Network>();
        let jobs = net.0.lock().map_err(|_| Fault::Busy)?;
        jobs.tx
            .as_ref()
            .ok_or(Fault::Disconnected)?
            .try_send(Action::Preview {
                session,
                source,
                reply,
            })
            .map_err(|_| Fault::Busy)?;
    }
    let bytes = tokio::time::timeout(std::time::Duration::from_secs(5), rx)
        .await
        .map_err(|_| Fault::Timeout)?
        .map_err(|_| Fault::Denied)?;
    Ok(tauri::ipc::Response::new(bytes))
}
