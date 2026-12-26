//! Local Windows session, power and display messages.
#![allow(unsafe_code)]
use std::cell::RefCell;
use tauri::{AppHandle, Emitter, Manager};
use windows::Win32::{
    Foundation::{HWND, LPARAM, LRESULT, WPARAM},
    System::RemoteDesktop::{
        NOTIFY_FOR_THIS_SESSION, WTSRegisterSessionNotification, WTSUnRegisterSessionNotification,
    },
    UI::{
        Shell::{DefSubclassProc, RemoveWindowSubclass, SetWindowSubclass},
        WindowsAndMessaging::{
            WM_DISPLAYCHANGE, WM_NCDESTROY, WM_POWERBROADCAST, WM_WTSSESSION_CHANGE,
        },
    },
};
thread_local! {static OWNER:RefCell<Option<AppHandle>>=const{RefCell::new(None)};}

pub(super) fn setup(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let main = app
        .get_webview_window("main")
        .ok_or("Missing main window")?;
    let hwnd = main.hwnd()?;
    // SAFETY: setup runs on the owning thread. The subclass observes only our main HWND.
    unsafe {
        WTSRegisterSessionNotification(hwnd, NOTIFY_FOR_THIS_SESSION)?;
        if !SetWindowSubclass(hwnd, Some(messages), 1, 0).as_bool() {
            let _ = WTSUnRegisterSessionNotification(hwnd);
            return Err("Cannot observe session state".into());
        }
    }
    OWNER.with(|owner| owner.replace(Some(app.handle().clone())));
    Ok(())
}
fn transition(msg: u32, value: usize) -> Option<(u8, bool)> {
    match (msg, value) {
        (WM_WTSSESSION_CHANGE, 7) => Some((1, true)),
        (WM_WTSSESSION_CHANGE, 8) => Some((1, false)),
        (WM_WTSSESSION_CHANGE, 2 | 4) => Some((4, true)),
        (WM_WTSSESSION_CHANGE, 1 | 3) => Some((4, false)),
        (WM_POWERBROADCAST, 4) => Some((2, true)),
        (WM_POWERBROADCAST, 7 | 18) => Some((2, false)),
        _ => None,
    }
}
unsafe extern "system" fn messages(
    hwnd: HWND,
    msg: u32,
    w: WPARAM,
    l: LPARAM,
    id: usize,
    _data: usize,
) -> LRESULT {
    let owner = OWNER.with(|v| v.borrow().clone());
    if let Some(app) = owner {
        if let Some((flag, blocked)) = transition(msg, w.0) {
            let net = app.state::<crate::commands::lan::Network>();
            if net.restrict(flag, blocked) {
                let _ = app.emit_to(
                    "main",
                    "lan-state",
                    dualconnect_connection::Event::Disconnected,
                );
                let _ = app.emit_to("main", "session-interrupted", ());
            }
        }
        if msg == WM_DISPLAYCHANGE {
            let _ = app.emit("display-change", ());
        }
    }
    // SAFETY: paired with setup on the window thread. Forward every original message.
    unsafe {
        if msg == WM_NCDESTROY {
            let _ = RemoveWindowSubclass(hwnd, Some(messages), id);
            let _ = WTSUnRegisterSessionNotification(hwnd);
            OWNER.with(RefCell::take);
        }
        DefSubclassProc(hwnd, msg, w, l)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn power_and_lock_are_independent() {
        assert_eq!(transition(WM_WTSSESSION_CHANGE, 7), Some((1, true)));
        assert_eq!(transition(WM_POWERBROADCAST, 4), Some((2, true)));
        assert_eq!(transition(WM_POWERBROADCAST, 18), Some((2, false)));
        assert_eq!(transition(WM_WTSSESSION_CHANGE, 8), Some((1, false)));
        assert_eq!(transition(WM_DISPLAYCHANGE, 0), None);
    }
}
