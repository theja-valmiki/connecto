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
        if QueryPerformanceFrequency(&raw mut hz).is_err()
            || QueryPerformanceCounter(&raw mut ticks).is_err()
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
                build,
                labels,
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

use super::Profile;
use std::collections::VecDeque;
use wasapi::{AudioCaptureClient, AudioClient, Handle, SampleType, StreamMode, WaveFormat};
const SAMPLES: usize = 960 * 2;
const FRAME: Duration = Duration::from_millis(20);
/// Event-driven loopback with no PCM outside this thread.
pub struct Stream<'a> {
    catalog: &'a Catalog,
    index: usize,
    client: AudioClient,
    reader: AudioCaptureClient,
    event: Handle,
    input: Vec<u8>,
    queue: VecDeque<f32>,
    time: Duration,
    next: Duration,
    encoder: opus::Encoder,
}
impl Catalog {
    /// Start only after local authorization and authenticated ICE/DTLS connection.
    /// # Errors
    /// Unsupported format, process activation or device failure.
    pub fn open(&self, index: usize, profile: Profile) -> Result<Stream<'_>, Error> {
        self.check(index)?;
        let mut client = match &self.items[index] {
            Source::Endpoint(d) => d.get_iaudioclient(),
            Source::App(pid, _) => AudioClient::new_application_loopback_client(*pid, true),
        }
        .map_err(|_| Error::Unavailable)?;
        self.check(index)?;
        let format = WaveFormat::new(32, 32, SampleType::Float, 48_000, 2, None);
        client
            .initialize_client(
                &format,
                Direction::Capture,
                StreamMode::EventsShared {
                    autoconvert: true,
                    buffer_duration_hns: 0,
                },
                None,
            )
            .map_err(|_| Error::Unsupported)?;
        let event = client
            .set_get_eventhandle()
            .map_err(|_| Error::Unavailable)?;
        let reader = client
            .get_audiocaptureclient()
            .map_err(|_| Error::Unavailable)?;
        let encoder = opus::Encoder::new(48_000, opus::Channels::Stereo, opus::Application::Audio)
            .map_err(|_| Error::Encoder)?;
        let mut stream = Stream {
            catalog: self,
            index,
            client,
            reader,
            event,
            input: vec![0; 48_000 * 8 / 10],
            queue: VecDeque::with_capacity(SAMPLES * 3),
            time: Duration::ZERO,
            next: clock() + FRAME,
            encoder,
        };
        stream.configure(profile)?;
        stream
            .client
            .start_stream()
            .map_err(|_| Error::DeviceLost)?;
        Ok(stream)
    }
}
impl Drop for Stream<'_> {
    fn drop(&mut self) {
        let _ = self.client.stop_stream();
    }
}
impl Stream<'_> {
    /// Update Opus controls in place.
    /// # Errors
    /// The active encoder rejected the configuration.
    pub fn configure(&mut self, p: Profile) -> Result<(), Error> {
        let channels = if p == Profile::Performance {
            opus::Channels::Mono
        } else {
            opus::Channels::Stereo
        };
        self.encoder
            .set_force_channels(Some(channels))
            .map_err(|_| Error::Encoder)?;
        self.encoder
            .set_bitrate(opus::Bitrate::Bits(p.rate().cast_signed()))
            .map_err(|_| Error::Encoder)
    }
    fn drain(&mut self) -> Result<(), Error> {
        for _ in 0..8 {
            let frames = self
                .reader
                .get_next_packet_size()
                .map_err(|_| Error::DeviceLost)?
                .unwrap_or_default();
            if frames == 0 {
                break;
            }
            let (frames, info) = self
                .reader
                .read_from_device(&mut self.input)
                .map_err(|_| Error::DeviceLost)?;
            if frames == 0 {
                break;
            }
            if info.flags.data_discontinuity {
                self.queue.clear();
            }
            if self.queue.is_empty() {
                self.time = if info.flags.timestamp_error || info.timestamp == 0 {
                    clock().saturating_sub(Duration::from_secs_f64(f64::from(frames) / 48_000.0))
                } else {
                    Duration::from_nanos(info.timestamp.saturating_mul(100))
                };
            }
            for bytes in self.input[..frames as usize * 8].as_chunks::<4>().0 {
                let f = f32::from_le_bytes(*bytes);
                if self.queue.len() == SAMPLES * 3 {
                    self.queue.drain(..SAMPLES);
                    self.time += FRAME;
                }
                self.queue
                    .push_back(if f.is_finite() { f.clamp(-1., 1.) } else { 0. });
            }
        }
        Ok(())
    }
    /// At most one 20 ms packet per call. Keep silent endpoints alive without replaying stale samples.
    /// # Errors
    /// Source invalidation or codec error.
    pub fn packet(&mut self) -> Result<Option<(Duration, Vec<u8>)>, Error> {
        self.catalog.check(self.index)?;
        let _ = self.event.wait_for_event(4);
        self.drain()?;
        let now = clock();
        if now < self.next {
            return Ok(None);
        }
        if now > self.next + FRAME * 2 {
            self.next = now;
            self.queue.clear();
        }
        let stamp = if self.queue.is_empty() {
            self.next.saturating_sub(FRAME)
        } else {
            self.time
        };
        self.next += FRAME;
        let mut samples = [0_f32; SAMPLES];
        for item in &mut samples {
            *item = self.queue.pop_front().unwrap_or_default();
        }
        self.time += FRAME;
        let mut packet = vec![0; 1275];
        let len = self
            .encoder
            .encode_float(&samples, &mut packet)
            .map_err(|_| Error::Encoder)?;
        packet.truncate(len);
        Ok(Some((stamp, packet)))
    }
}

#[test]
fn silent_opus_packet_decodes_to_twenty_ms() -> Result<(), Error> {
    let mut encoder = opus::Encoder::new(48_000, opus::Channels::Stereo, opus::Application::Audio)
        .map_err(|_| Error::Encoder)?;
    let mut decoder =
        opus::Decoder::new(48_000, opus::Channels::Stereo).map_err(|_| Error::Encoder)?;
    for profile in [Profile::High, Profile::Balanced, Profile::Performance] {
        encoder
            .set_bitrate(opus::Bitrate::Bits(profile.rate().cast_signed()))
            .map_err(|_| Error::Encoder)?;
        let mut bytes = [0; 1275];
        let len = encoder
            .encode_float(&[0.; SAMPLES], &mut bytes)
            .map_err(|_| Error::Encoder)?;
        assert_eq!(
            decoder
                .decode_float(&bytes[..len], &mut [0.; SAMPLES], false)
                .map_err(|_| Error::Encoder)?,
            960
        );
    }
    Ok(())
}
