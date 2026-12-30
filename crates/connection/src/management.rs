//! Session-local management protocol. No paths, commands or arbitrary messages.
use super::{Deserialize, Serialize, protocol::Permission};
use std::{collections::HashSet, time::Instant};
use sysinfo::{Pid, ProcessesToUpdate, System};
/// Numeric measurements with a coarse OS label.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Sample {
    #[serde(default)]
    private: u64,
    #[serde(default)]
    native_private: u64,
    #[serde(default)]
    webview_cpu: f64,
    native: u64,
    memory: u64,
    webview: u64,
    cpu: f64,
    native_cpu: f64,
    uptime: u64,
    system: f32,
    used: u64,
    total: u64,
    cores: u32,
    read: u64,
    written: u64,
    os: String,
    version: String,
}
/// Collect one short measurement on a blocking worker.
/// # Errors
/// Returns a sanitized failure when the current process disappeared.
pub fn sample() -> Result<Sample, &'static str> {
    let root = Pid::from_u32(std::process::id());
    let mut sys = System::new();
    sys.refresh_cpu_all();
    let fields = sysinfo::ProcessRefreshKind::nothing()
        .with_cpu()
        .with_disk_usage()
        .with_memory();
    sys.refresh_processes_specifics(ProcessesToUpdate::All, true, fields);
    let mut ids = HashSet::from([root]);
    loop {
        let count = ids.len();
        for (&pid, p) in sys.processes() {
            if p.parent().is_some_and(|parent| ids.contains(&parent)) {
                ids.insert(pid);
            }
        }
        if count == ids.len() {
            break;
        }
    }
    let selected: Vec<_> = ids.into_iter().collect();
    std::thread::sleep(sysinfo::MINIMUM_CPU_UPDATE_INTERVAL);
    sys.refresh_cpu_all();
    sys.refresh_memory();
    sys.refresh_processes_specifics(ProcessesToUpdate::Some(&selected), true, fields);
    let app = sys.process(root).ok_or("Application sample unavailable")?;
    let cores = u32::try_from(sys.cpus().len()).unwrap_or(1).max(1);
    let mut out = Sample {
        native: app.memory(),
        private: 0,
        native_private: if cfg!(windows) {
            app.virtual_memory()
        } else {
            0
        },
        webview_cpu: 0.,
        memory: 0,
        webview: 0,
        cpu: 0.,
        native_cpu: f64::from(app.cpu_usage()) / f64::from(cores),
        uptime: app.run_time(),
        system: sys.global_cpu_usage(),
        used: sys.used_memory(),
        total: sys.total_memory(),
        cores,
        read: 0,
        written: 0,
        os: System::long_os_version().unwrap_or_default(),
        version: env!("CARGO_PKG_VERSION").into(),
    };
    for p in selected.iter().filter_map(|id| sys.process(*id)) {
        out.memory += p.memory();
        if cfg!(windows) {
            out.private += p.virtual_memory();
        }
        if p.name().eq_ignore_ascii_case("msedgewebview2.exe") {
            out.webview += p.memory();
            out.webview_cpu += f64::from(p.cpu_usage()) / f64::from(cores);
        }
        out.cpu += f64::from(p.cpu_usage()) / f64::from(cores);
        out.read += p.disk_usage().total_read_bytes;
        out.written += p.disk_usage().total_written_bytes;
    }
    Ok(out)
}
/// Finite event vocabulary shared by storage and transport.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[allow(missing_docs, reason = "Event codes")]
pub enum Code {
    Connected,
    Disconnected,
    Interrupted,
    ConnectionFailure,
    ServerStarted,
    ServerStopped,
    PairingRequested,
    AuthenticationFailure,
    Reconnected,
    SignalingReady,
    DevicePaired,
    TrustRevoked,
    DirectMedia,
    RelayMedia,
    IceError,
    IceNegotiation,
    ScreenAuthorized,
    ScreenStopped,
    AudioAuthorized,
    AudioStopped,
    VideoPlaybackStarted,
    AudioPlaybackStarted,
    MediaInterrupted,
    MediaRecovered,
    VideoFailure,
    AudioFailure,
    HardwareEncoder,
    SoftwareEncoder,
    QualityChanged,
    PlaybackDeviceChanged,
    MediaReleased,
    MediaStarted,
    MediaStopped,
    RecordingChanged,
    RecordingFailure,
    SettingsSaved,
    SettingsFailure,
    WindowFailure,
    Started,
    Allowed,
    Denied,
    Proposed,
    Applied,
    Rejected,
    StorageFailure,
    ChatOpening,
    ChatReady,
    ChatSubmitted,
    ChatAcknowledged,
    ChatFailed,
    ChatSyncStarted,
    ChatSyncComplete,
    ChatDuplicate,
    ChatRejected,
    ChatDatabaseError,
    ChatExported,
    ChatExportFailed,
    ChatClosed,
}
/// A redacted event. Source role is derived at storage time.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Row {
    /// Random event ID, unrelated to authentication.
    pub id: String,
    /// UTC epoch seconds.
    pub time: u64,
    /// Static diagnostic code.
    pub code: Code,
}
impl Row {
    /// Reject malformed IDs and dates outside retention.
    #[must_use]
    pub fn valid(&self) -> bool {
        let now = super::trust::now();
        self.id.len() == 32
            && self.id.bytes().all(|b| b.is_ascii_hexdigit())
            && self.time > now.saturating_sub(2_592_000)
            && self.time <= now + 300
    }
}
/// Only COM1 can respond or change the effective sampling period.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "kind", deny_unknown_fields)]
#[allow(missing_docs, reason = "Wire fields")]
pub enum Packet {
    Poll {
        id: u32,
    },
    Sample {
        id: u32,
        data: Option<Sample>,
    },
    Batch {
        id: u32,
        rows: Vec<Row>,
    },
    Ack {
        id: u32,
    },
    Propose {
        id: u32,
        seconds: u8,
    },
    Decision {
        id: u32,
        accepted: bool,
        seconds: u8,
    },
    Current {
        seconds: u8,
    },
}
#[derive(Default)]
pub(super) struct Gate {
    grants: HashSet<Permission>,
    poll: Option<(u32, Instant)>,
    last: Option<Instant>,
    batch: Option<(u32, Instant)>,
    proposal: Option<(u32, u8, Instant)>,
    seconds: u8,
}
impl Gate {
    pub fn cadence(&mut self, seconds: u8) {
        if matches!(seconds, 3 | 5 | 10) {
            self.seconds = seconds;
        }
    }
    pub fn grant(&mut self, p: Permission, allow: bool) {
        if allow {
            self.grants.insert(p);
        } else {
            self.grants.remove(&p);
            match p {
                Permission::Metrics => self.poll = None,
                Permission::Logs => self.batch = None,
                Permission::Configuration => self.proposal = None,
                _ => {}
            }
        }
    }
    pub fn route(&mut self, primary: bool, packet: Packet) -> Option<Packet> {
        use Packet::{Ack, Batch, Current, Decision, Poll, Propose, Sample};
        let now = Instant::now();
        match &packet {
            Poll { id }
                if !primary
                    && self.grants.contains(&Permission::Metrics)
                    && self.last.is_none_or(|t| {
                        t.elapsed().as_millis() >= u128::from(self.seconds.max(3)) * 1000 - 100
                    })
                    && self.poll.is_none_or(|(_, t)| t.elapsed().as_secs() >= 9) =>
            {
                self.poll = Some((*id, now));
                self.last = Some(now);
            }
            Sample { id, data }
                if primary
                    && self
                        .poll
                        .is_some_and(|(n, t)| n == *id && t.elapsed().as_secs() < 9)
                    && data
                        .as_ref()
                        .is_none_or(|d| d.os.len() <= 128 && d.version.len() <= 32) =>
            {
                self.poll = None;
            }
            Batch { id, rows }
                if primary
                    && self.grants.contains(&Permission::Logs)
                    && (1..=32).contains(&rows.len())
                    && rows.iter().all(Row::valid)
                    && self.batch.is_none_or(|(_, t)| t.elapsed().as_secs() >= 5) =>
            {
                self.batch = Some((*id, now));
            }
            Ack { id } if !primary && self.batch.is_some_and(|(n, _)| n == *id) => {
                self.batch = None;
            }
            Current { seconds }
                if primary
                    && self.grants.contains(&Permission::Configuration)
                    && matches!(seconds, 3 | 5 | 10) =>
            {
                self.seconds = *seconds;
            }
            Propose { id, seconds }
                if !primary
                    && self.grants.contains(&Permission::Configuration)
                    && matches!(seconds, 3 | 5 | 10)
                    && self
                        .proposal
                        .is_none_or(|(_, _, t)| t.elapsed().as_secs() >= 60) =>
            {
                self.proposal = Some((*id, *seconds, now));
            }
            Decision {
                id,
                accepted,
                seconds,
            } if primary
                && self.proposal.is_some_and(|(n, v, t)| {
                    n == *id && (!accepted || v == *seconds) && t.elapsed().as_secs() < 60
                })
                && matches!(seconds, 3 | 5 | 10) =>
            {
                self.proposal = None;
                self.seconds = *seconds;
            }
            _ => return None,
        }
        Some(packet)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn scope_direction_and_replay() {
        let mut g = Gate::default();
        let poll = Packet::Poll { id: 1 };
        assert!(g.route(false, poll.clone()).is_none());
        g.grant(Permission::Metrics, true);
        assert!(g.route(true, poll.clone()).is_none());
        assert!(g.route(false, poll.clone()).is_some());
        assert!(g.route(false, poll).is_none());
        g.grant(Permission::Metrics, false);
        assert!(
            g.route(true, Packet::Sample { id: 1, data: None })
                .is_none()
        );
        g.grant(Permission::Configuration, true);
        assert!(
            g.route(false, Packet::Propose { id: 2, seconds: 1 })
                .is_none()
        );
        assert!(
            g.route(false, Packet::Propose { id: 2, seconds: 5 })
                .is_some()
        );
        let approval = Packet::Decision {
            id: 2,
            seconds: 5,
            accepted: true,
        };
        assert!(g.route(false, approval.clone()).is_none());
        assert!(g.route(true, approval.clone()).is_some());
        assert!(g.route(true, approval).is_none());
    }
    #[test]
    fn checkpoint_requires_an_authorized_matching_batch() {
        let mut gate = Gate::default();
        let row = Row {
            id: "a".repeat(32),
            time: crate::trust::now(),
            code: Code::Started,
        };
        let batch = Packet::Batch {
            id: 1,
            rows: vec![row.clone()],
        };
        assert!(gate.route(true, batch.clone()).is_none());
        gate.grant(Permission::Logs, true);
        assert!(
            gate.route(
                true,
                Packet::Batch {
                    id: 1,
                    rows: vec![row; 33]
                }
            )
            .is_none()
        );
        assert!(gate.route(true, batch).is_some());
        assert!(gate.route(false, Packet::Ack { id: 2 }).is_none());
        assert!(gate.route(false, Packet::Ack { id: 1 }).is_some());
        assert!(gate.route(false, Packet::Ack { id: 1 }).is_none());
    }
    #[test]
    fn no_free_text() {
        assert!(
            serde_json::from_str::<Row>(r#"{"id":"a","time":1,"code":"Started","secret":"x"}"#)
                .is_err()
        );
    }
}
