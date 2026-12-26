//! All endpoint handles and COM objects stay on the dedicated worker.
#![allow(
    unsafe_code,
    reason = "Win32 process lifetime, COM teardown and performance counter FFI"
)]
use super::{Error, Sources};
use std::{marker::PhantomData, rc::Rc, time::Duration};
use wasapi::{DeviceEnumerator, DeviceState, Direction};
use windows::Win32::{
    Foundation::{CloseHandle, HANDLE, WAIT_TIMEOUT},
    System::{
        Performance::{QueryPerformanceCounter, QueryPerformanceFrequency},
        Threading::{OpenProcess, PROCESS_ACCESS_RIGHTS, WaitForSingleObject},
    },
};
use windows_capture::window::Window;
/// Windows timebase shared by WGC and WASAPI.
#[must_use]
pub fn clock() -> Duration {
    let (mut ticks, mut hz) = (0, 0);
    // SAFETY: both output pointers refer to live local integers.
    unsafe {
        if QueryPerformanceFrequency(&mut hz).is_err()
            || QueryPerformanceCounter(&mut ticks).is_err()
            || hz <= 0
        {
            return Duration::ZERO;
        }
    }
    Duration::from_nanos(
        u64::try_from(i128::from(ticks) * 1_000_000_000 / i128::from(hz)).unwrap_or_default(),
    )
}
struct Apartment(PhantomData<Rc<()>>);
impl Drop for Apartment {
    fn drop(&mut self) {
        // SAFETY: this non-Send guard balances one successful initialize_mta.
        unsafe { wasapi::deinitialize() }
    }
}
struct Process(HANDLE);
impl Drop for Process {
    fn drop(&mut self) {
        // SAFETY: this owner closes its own OpenProcess result exactly once.
        unsafe {
            let _ = CloseHandle(self.0);
        }
    }
}
enum Source {
    Endpoint(wasapi::Device),
    App(u32, Process),
}
/// A worker-local snapshot. UI indices cannot inject PIDs or endpoint IDs.
pub struct Catalog {
    items: Vec<Source>,
    _com: Apartment,
}
impl Catalog {
    /// Enumerate active render endpoints and applications without starting capture.
    /// # Errors
    /// COM or the Windows audio service is unavailable.
    pub fn list() -> Result<(Self, Sources), Error> {
        wasapi::initialize_mta()
            .ok()
            .map_err(|_| Error::Unavailable)?;
        let mut catalog = Self {
            items: Vec::new(),
            _com: Apartment(PhantomData),
        };
        let build = sysinfo::System::kernel_version()
            .and_then(|v| v.parse().ok())
            .unwrap_or_default();
        let mut labels = Vec::new();
        let devices = DeviceEnumerator::new()
            .and_then(|e| e.get_device_collection(Direction::Render))
            .map_err(|_| Error::Unavailable)?;
        for index in 0..devices.get_nbr_devices().unwrap_or(0).min(64) {
            if let Ok(device) = devices.get_device_at_index(index)
                && let Ok(name) = device.get_friendlyname()
            {
                labels.push(format!("System · {name}"));
                catalog.items.push(Source::Endpoint(device));
            }
        }
        let endpoints = labels.len();
        if build >= 20_348 {
            let mut seen = std::collections::HashSet::new();
            for window in Window::enumerate()
                .unwrap_or_default()
                .into_iter()
                .take(256)
            {
                let (Ok(pid), Ok(name), Ok(title)) =
                    (window.process_id(), window.process_name(), window.title())
                else {
                    continue;
                };
                if pid == 0
                    || pid == std::process::id()
                    || title.trim().is_empty()
                    || !seen.insert(pid)
                {
                    continue;
                }
                // SAFETY: request SYNCHRONIZE only. Keep the original kernel object alive.
                let Ok(handle) =
                    (unsafe { OpenProcess(PROCESS_ACCESS_RIGHTS(0x0010_0000), false, pid) })
                else {
                    continue;
                };
                let process = Process(handle);
                if window.process_id().ok() != Some(pid) {
                    continue;
                }
                labels.push(format!(
                    "Application · {name} · {} (PID {pid})",
                    title.chars().take(96).collect::<String>()
                ));
                catalog.items.push(Source::App(pid, process));
            }
        }
        Ok((
            catalog,
            Sources {
                labels,
                build,
                endpoints,
            },
        ))
    }
    /// Never re-resolve a changed default endpoint or restarted application.
    /// # Errors
    /// The selection was invalidated.
    pub fn check(&self, index: usize) -> Result<(), Error> {
        match self.items.get(index) {
            Some(Source::Endpoint(d)) if matches!(d.get_state(), Ok(DeviceState::Active)) => Ok(()),
            Some(Source::App(_, p)) => {
                // SAFETY: this handle remains owned by the catalog for the entire call.
                if unsafe { WaitForSingleObject(p.0, 0) } == WAIT_TIMEOUT {
                    Ok(())
                } else {
                    Err(Error::SourceClosed)
                }
            }
            _ => Err(Error::DeviceLost),
        }
    }
}
