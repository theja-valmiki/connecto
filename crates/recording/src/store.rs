//! Local catalog and crash-safe recording files.
#![allow(
    missing_docs,
    clippy::missing_errors_doc,
    reason = "Internal recording DTOs and sanitized IPC failures"
)]
use super::{
    Packet,
    mp4::{Window, boundary},
};
use chrono::Utc;
use rusqlite::{Connection, OptionalExtension, params};
use std::{
    fs::{self, File, OpenOptions},
    io::Write,
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicBool, Ordering},
        mpsc::{Receiver, RecvTimeoutError},
    },
    time::{Duration, Instant},
};
pub type Result<T> = std::result::Result<T, &'static str>;
const IO: &str = "Recording storage unavailable";
const DB: &str = "Recording catalog unavailable";
pub struct Spec {
    pub root: PathBuf,
    pub session: String,
    pub window: bool,
    pub audio: bool,
    pub reserve: u64,
    pub peer: String,
    pub format: String,
}
#[derive(serde::Serialize, Clone)]
pub struct Entry {
    pub id: String,
    pub session: String,
    pub name: String,
    pub path: PathBuf,
    pub stream: String,
    pub started: i64,
    pub ended: i64,
    pub status: String,
    pub gap: String,
    pub bytes: u64,
    pub audio: bool,
    pub format: String,
}
pub struct Catalog(Connection);
fn now() -> i64 {
    Utc::now().timestamp_millis()
}
fn safe(path: &Path) -> Result<()> {
    if !path.is_absolute()
        || path
            .components()
            .any(|p| matches!(p, std::path::Component::ParentDir))
    {
        return Err(IO);
    }
    for dir in path.ancestors() {
        match fs::symlink_metadata(dir) {
            Ok(m) => {
                #[cfg(windows)]
                {
                    use std::os::windows::fs::MetadataExt;
                    if m.file_attributes() & 0x400 != 0 {
                        return Err(IO);
                    }
                }
                if m.is_symlink() {
                    return Err(IO);
                }
            }
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => (),
            Err(_) => return Err(IO),
        }
    }
    Ok(())
}
fn capacity(root: &Path, reserve: u64, extra: u64) -> Result<()> {
    if fs2::available_space(root).map_err(|_| IO)? < reserve.max(2 << 30).saturating_add(extra) {
        return Err("Low storage. Recording stopped");
    }
    Ok(())
}
fn row(r: &rusqlite::Row<'_>) -> rusqlite::Result<Entry> {
    Ok(Entry {
        id: r.get(0)?,
        session: r.get(1)?,
        name: r.get(2)?,
        path: PathBuf::from(r.get::<_, String>(3)?),
        stream: r.get(4)?,
        started: r.get(5)?,
        ended: r.get(6)?,
        status: r.get(7)?,
        gap: r.get(8)?,
        bytes: u64::try_from(r.get::<_, i64>(9)?).map_err(|_| rusqlite::Error::InvalidQuery)?,
        audio: r.get(10)?,
        format: r.get(11)?,
    })
}
impl Catalog {
    pub fn open(db: &Path) -> Result<Self> {
        safe(db)?;
        let conn = Connection::open(db).map_err(|_| DB)?;
        conn.busy_timeout(Duration::from_secs(4)).map_err(|_| DB)?;
        let version: i32 = conn
            .query_row("pragma user_version", [], |r| r.get(0))
            .map_err(|_| DB)?;
        if version > 1 {
            return Err("Unsupported catalog version");
        }
        if version == 0 {
            conn.execute_batch("BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,folder TEXT UNIQUE,peer TEXT,started INTEGER);
        CREATE TABLE IF NOT EXISTS recording_files(id TEXT PRIMARY KEY,session TEXT,name TEXT,path TEXT UNIQUE,stream TEXT,started INTEGER,ended INTEGER,status TEXT,gap TEXT,bytes INTEGER,audio INTEGER,format TEXT);
        CREATE TABLE IF NOT EXISTS recording_authorizations(file TEXT,session TEXT,scope TEXT,device TEXT,authorized INTEGER,ended INTEGER);
        CREATE TABLE IF NOT EXISTS recording_interruptions(file TEXT,at INTEGER,reason TEXT);
        CREATE TABLE IF NOT EXISTS recording_segments(file TEXT,path TEXT,started INTEGER,ended INTEGER);
        CREATE TABLE IF NOT EXISTS destinations(path TEXT PRIMARY KEY);
        PRAGMA user_version=1;COMMIT;").map_err(|_|DB)?;
        }
        Ok(Self(conn))
    }
    pub fn approve(&self, root: &Path) -> Result<()> {
        safe(root)?;
        self.0
            .execute(
                "INSERT OR IGNORE INTO destinations VALUES(?)",
                [root.to_str().ok_or(IO)?],
            )
            .map_err(|_| DB)?;
        Ok(())
    }
    pub fn list(&self) -> Result<Vec<Entry>> {
        self.0
            .prepare("SELECT * FROM recording_files ORDER BY started DESC")
            .map_err(|_| DB)?
            .query_map([], row)
            .map_err(|_| DB)?
            .collect::<rusqlite::Result<Vec<_>>>()
            .map_err(|_| DB)
    }
    fn folder(&self, session: &str) -> Result<Option<PathBuf>> {
        self.0
            .query_row("SELECT folder FROM sessions WHERE id=?", [session], |r| {
                r.get::<_, String>(0)
            })
            .optional()
            .map_err(|_| DB)
            .map(|s| s.map(PathBuf::from))
    }
    fn begin(&mut self, s: &Spec) -> Result<Entry> {
        if s.session.is_empty() || !s.session.bytes().all(|c| c.is_ascii_alphanumeric()) {
            return Err("Invalid session");
        }
        let tx = self
            .0
            .transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)
            .map_err(|_| DB)?;
        let folder = tx
            .query_row(
                "SELECT folder FROM sessions WHERE id=?",
                [&s.session],
                |r| r.get::<_, String>(0),
            )
            .optional()
            .map_err(|_| DB)?;
        let dir = if let Some(path) = folder {
            PathBuf::from(path)
        } else {
            let root = s.root.to_str().ok_or(IO)?;
            tx.query_row("SELECT path FROM destinations WHERE path=?", [root], |_| {
                Ok(())
            })
            .map_err(|_| "Select the recording folder again")?;
            let day = s.root.join(Utc::now().format("%Y-%m-%d").to_string());
            safe(&day)?;
            fs::create_dir_all(&day).map_err(|_| IO)?;
            capacity(&day, s.reserve, 0)?;
            let dir = day.join(format!("Session_{}", s.session));
            fs::create_dir(&dir).map_err(|_| "Cannot create unique session folder")?;
            tx.execute(
                "INSERT INTO sessions VALUES(?,?,?,?)",
                params![s.session, dir.to_str(), s.peer, now()],
            )
            .map_err(|_| DB)?;
            dir
        };
        safe(&dir)?;
        capacity(&dir, s.reserve, 0)?;
        let (stream, base, device) = if s.window {
            ("windowRecord", "COM2_Window", "COM 2")
        } else {
            ("record", "COM1_Screen", "COM 1")
        };
        let id: String = tx
            .query_row("SELECT lower(hex(randomblob(16)))", [], |r| r.get(0))
            .map_err(|_| DB)?;
        let count: i64 = tx
            .query_row(
                "SELECT count(*) FROM recording_segments WHERE path LIKE ?",
                [format!("{}%{base}%", dir.display())],
                |r| r.get(0),
            )
            .map_err(|_| DB)?;
        let name = if count == 0 {
            format!("{base}.mp4")
        } else {
            format!("{base}_{}.mp4", &id[..8])
        };
        let path = dir.join(&name);
        let started = now();
        tx.execute(
            "INSERT INTO recording_files VALUES(?,?,?,?,?,?,0,'Recording','',0,?,?)",
            params![
                id,
                s.session,
                name,
                path.to_str(),
                stream,
                started,
                s.audio,
                s.format
            ],
        )
        .map_err(|_| DB)?;
        tx.execute(
            "INSERT INTO recording_segments VALUES(?,?,?,0)",
            params![id, path.to_str(), started],
        )
        .map_err(|_| DB)?;
        tx.execute(
            "INSERT INTO recording_authorizations VALUES(?,?,?,?,?,0)",
            params![
                id,
                s.session,
                if s.audio { "screen+audio" } else { stream },
                device,
                started
            ],
        )
        .map_err(|_| DB)?;
        let entry = tx
            .query_row("SELECT * FROM recording_files WHERE id=?", [id], row)
            .map_err(|_| DB)?;
        tx.commit().map_err(|_| DB)?;
        Ok(entry)
    }
    fn metadata(&self, session: &str) -> Result<()> {
        static SIDECAR: std::sync::Mutex<()> = std::sync::Mutex::new(());
        let _guard = SIDECAR.lock().map_err(|_| IO)?;
        let dir = self.folder(session)?.ok_or(IO)?;
        safe(&dir)?;
        let list = self
            .list()?
            .into_iter()
            .filter(|e| e.session == session && e.bytes > 0 && e.path.is_file())
            .collect::<Vec<_>>();
        let dest = dir.join("session.json");
        let temp = dir.join(format!(".session-{}.tmp", now()));
        safe(&dest)?;
        safe(&temp)?;
        let (started, peer): (i64, String) = self
            .0
            .query_row(
                "SELECT started,peer FROM sessions WHERE id=?",
                [session],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .map_err(|_| DB)?;
        let end = list.iter().map(|e| e.ended).max();
        let mut file = File::create_new(&temp).map_err(|_| IO)?;
        serde_json::to_writer_pretty(
            &mut file,
            &serde_json::json!({"schemaVersion":1,"sessionId":session,"startedAtMs":started,"lastFinalizationMs":end,"primary":peer,"files":list}),
        )
        .map_err(|_| IO)?;
        file.sync_all().map_err(|_| IO)?;
        drop(file);
        fs::rename(temp, dest).map_err(|_| IO)
    }
    fn finish(&self, e: &Entry, gap: &str) -> Result<()> {
        let partial = e.path.with_extension("partial");
        safe(&partial)?;
        safe(&e.path)?;
        let mut status = "Recovery required";
        let mut bytes = 0;
        if let Ok(mut f) = File::open(&partial) {
            let end = boundary(&mut f).map_err(|_| IO)?;
            if end > 0 {
                use std::io::{Read, Seek};
                f.rewind().map_err(|_| IO)?;
                if end == f.metadata().map_err(|_| IO)?.len() {
                    drop(f);
                    if fs::hard_link(&partial, &e.path).is_err() {
                        capacity(&partial, 2 << 30, end)?;
                        let mut src = File::open(&partial).map_err(|_| IO)?;
                        let mut dest = File::create_new(&e.path).map_err(|_| IO)?;
                        if std::io::copy(&mut src, &mut dest).map_err(|_| IO)? != end {
                            return Err(IO);
                        }
                        dest.sync_all().map_err(|_| IO)?;
                    }
                    fs::remove_file(&partial).map_err(|_| IO)?;
                } else {
                    capacity(&partial, 2 << 30, end)?;
                    let mut out = File::create_new(&e.path).map_err(|_| IO)?;
                    if std::io::copy(&mut f.take(end), &mut out).map_err(|_| IO)? != end {
                        return Err(IO);
                    }
                    out.sync_all().map_err(|_| IO)?;
                }
                bytes = end;
                status = if gap.is_empty() {
                    "Completed"
                } else {
                    "Interrupted"
                };
            }
        } else if let Ok(mut f) = File::open(&e.path) {
            bytes = boundary(&mut f).map_err(|_| IO)?;
            if bytes > 0 {
                status = "Interrupted";
            }
        }
        let end = if gap == "Unexpected exit" {
            e.started.max(e.ended)
        } else {
            now()
        };
        let tx = self.0.unchecked_transaction().map_err(|_| DB)?;
        tx.execute(
            "UPDATE recording_files SET ended=?,status=?,gap=?,bytes=? WHERE id=?",
            params![
                end,
                status,
                gap,
                i64::try_from(bytes).map_err(|_| DB)?,
                e.id
            ],
        )
        .map_err(|_| DB)?;
        tx.execute(
            "UPDATE recording_segments SET ended=? WHERE file=?",
            params![end, e.id],
        )
        .map_err(|_| DB)?;
        tx.execute(
            "UPDATE recording_authorizations SET ended=? WHERE file=?",
            params![end, e.id],
        )
        .map_err(|_| DB)?;
        if !gap.is_empty() {
            tx.execute(
                "INSERT INTO recording_interruptions VALUES(?,?,?)",
                params![e.id, end, gap],
            )
            .map_err(|_| DB)?;
        }
        tx.commit().map_err(|_| DB)?;
        self.metadata(&e.session)?;
        if bytes == 0 {
            return Err("No complete MP4 fragment. Partial retained");
        }
        Ok(())
    }
    pub fn recover(&self) -> Result<()> {
        for e in self.list()?.iter().filter(|e| e.status == "Recording") {
            if self.finish(e, "Unexpected exit").is_err() {
                self.0.execute("UPDATE recording_files SET status='Recovery required',gap='Check partial file' WHERE id=? AND status='Recording'",[&e.id]).map_err(|_|DB)?;
            }
        }
        Ok(())
    }
    pub fn file(&self, id: &str) -> Result<Entry> {
        let e = self
            .0
            .query_row("SELECT * FROM recording_files WHERE id=?", [id], row)
            .map_err(|_| DB)?;
        if !matches!(e.status.as_str(), "Completed" | "Interrupted")
            || e.path.extension().is_none_or(|v| v != "mp4")
            || e.path.parent() != self.folder(&e.session)?.as_deref()
        {
            return Err("Recording unavailable");
        }
        safe(&e.path)?;
        if !e.path.is_file() || e.path.metadata().map_err(|_| IO)?.len() != e.bytes {
            return Err("File missing or changed");
        }
        Ok(e)
    }
    pub fn rename(&self, id: &str, name: &str) -> Result<()> {
        let e = self.file(id)?;
        if name.trim().is_empty() || name.len() > 128 || name.chars().any(char::is_control) {
            return Err("Invalid label");
        }
        self.0
            .execute(
                "UPDATE recording_files SET name=? WHERE session=?",
                params![name, e.session],
            )
            .map_err(|_| DB)?;
        self.metadata(&e.session)
    }
    pub fn export(&self, id: &str, dest: &Path) -> Result<()> {
        let entry = self.file(id)?;
        safe(dest)?;
        let parent = dest.parent().ok_or(IO)?;
        capacity(parent, 2 << 30, entry.bytes)?;
        let mut src = File::open(&entry.path).map_err(|_| IO)?;
        let mut out = File::create_new(dest).map_err(|_| "Choose a new filename")?;
        if std::io::copy(&mut src, &mut out).map_err(|_| "Export incomplete")? != entry.bytes {
            return Err("Export incomplete");
        }
        out.sync_all().map_err(|_| "Export incomplete")
    }
    pub fn delete(&self, id: &str) -> Result<()> {
        let e = self.file(id)?;
        fs::remove_file(e.path).map_err(|_| IO)?;
        self.0
            .execute("DELETE FROM recording_files WHERE id=?", [id])
            .map_err(|_| DB)?;
        self.metadata(&e.session)
    }
    pub(crate) fn write(
        &mut self,
        s: &Spec,
        rx: &Receiver<Packet>,
        closed: &AtomicBool,
        notify: &impl Fn(Option<&'static str>),
    ) -> Result<()> {
        let e = self.begin(s)?;
        let result = self.receive(s, &e, rx, closed, notify);
        let done = self.finish(&e, result.err().unwrap_or(""));
        result.and(done)
    }
    fn receive(
        &self,
        s: &Spec,
        e: &Entry,
        rx: &Receiver<Packet>,
        closed: &AtomicBool,
        notify: &impl Fn(Option<&'static str>),
    ) -> Result<()> {
        let partial = e.path.with_extension("partial");
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&partial)
            .map_err(|_| IO)?;
        let mut mux = Window::default();
        let mut since = Instant::now();
        let mut last = Instant::now();
        let mut checked = Instant::now();
        let mut ready = false;
        loop {
            match rx.recv_timeout(Duration::from_millis(150)) {
                Ok(Packet::Screen(data)) if !s.window => {
                    capacity(&partial, s.reserve, data.len() as u64)?;
                    file.write_all(&data).map_err(|_| IO)?;
                }
                Ok(Packet::Window {
                    time,
                    width,
                    height,
                    key,
                    data,
                }) if s.window => {
                    if key || checked.elapsed() >= Duration::from_secs(1) {
                        checked = Instant::now();
                        capacity(&partial, s.reserve, 16 << 20)?;
                    }
                    if let Err(err) = mux.push(&mut file, time, width, height, key, &data) {
                        mux.flush(&mut file)?;
                        return Err(err);
                    }
                }
                Ok(_) => return Err("Wrong stream"),
                Err(RecvTimeoutError::Disconnected) => break,
                Err(RecvTimeoutError::Timeout) => {
                    if closed.load(Ordering::Acquire) {
                        break;
                    }
                    if last.elapsed() > Duration::from_secs(25) {
                        return Err("Recording input interrupted");
                    }
                    continue;
                }
            }
            last = Instant::now();
            if !ready && file.metadata().map_err(|_| IO)?.len() > 0 {
                ready = true;
                notify(None);
            }
            if since.elapsed() >= Duration::from_secs(2) {
                mux.flush(&mut file)?;
                file.sync_data().map_err(|_| IO)?;
                self.0
                    .execute(
                        "UPDATE recording_files SET ended=?,bytes=? WHERE id=?",
                        params![
                            now(),
                            i64::try_from(file.metadata().map_err(|_| IO)?.len())
                                .map_err(|_| DB)?,
                            e.id
                        ],
                    )
                    .map_err(|_| DB)?;
                since = Instant::now();
            }
        }
        mux.flush(&mut file)?;
        file.sync_all().map_err(|_| IO)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn catalog_rejects_unapproved_destinations_and_insufficient_space()
    -> std::result::Result<(), Box<dyn std::error::Error>> {
        let root =
            std::env::temp_dir().join(format!("dc-reserve-{}-{}", std::process::id(), now()));
        fs::create_dir(&root)?;
        let db = root.join("test.db");
        let mut c = Catalog::open(&db)?;
        let spec = Spec {
            root: root.clone(),
            session: "session".into(),
            window: true,
            audio: false,
            reserve: u64::MAX,
            peer: "test".into(),
            format: "H.264".into(),
        };
        assert!(c.begin(&spec).is_err());
        c.approve(&root)?;
        assert!(c.begin(&spec).is_err());
        assert!(c.list()?.is_empty());
        assert!(c.delete("../file.mp4").is_err());
        drop(c);
        fs::remove_dir_all(root)?;
        Ok(())
    }
    #[test]
    fn recover_only_complete_fragments_and_preserve_tail()
    -> std::result::Result<(), Box<dyn std::error::Error>> {
        let root =
            std::env::temp_dir().join(format!("dc-recover-{}-{}", std::process::id(), now()));
        fs::create_dir(&root)?;
        let db = root.join("test.db");
        let c = Catalog::open(&db)?;
        let path = root.join("COM1_Screen.mp4");
        let partial = path.with_extension("partial");
        let mut data = Vec::new();
        for kind in [b"ftyp", b"moov", b"moof", b"mdat"] {
            data.extend_from_slice(&9u32.to_be_bytes());
            data.extend_from_slice(kind);
            data.push(0);
        }
        fs::write(&partial, &data)?;
        c.0.execute(
            "INSERT INTO sessions VALUES('test',?,'peer',1)",
            [root.to_str()],
        )?;
        c.0.execute("INSERT INTO recording_files VALUES('id','test','screen',?,'record',1,2,'Recording','',0,0,'H.264')",[path.to_str()])?;
        assert!(c.file("id").is_err());
        let mut damaged = data.clone();
        damaged.extend_from_slice(&[0, 0, 0, 23, 109, 111, 111, 102, 0]);
        fs::write(&partial, &damaged)?;
        drop(c);
        let c = Catalog::open(&db)?;
        c.recover()?;
        assert_eq!(c.file("id")?.status, "Interrupted");
        assert_eq!(fs::read(&path)?, data);
        assert_eq!(fs::read(&partial)?, damaged);
        c.recover()?;
        assert_eq!(c.list()?.len(), 1);
        c.rename("id", "Test session")?;
        assert_eq!(c.file("id")?.name, "Test session");
        let copy = root.join("copy.mp4");
        assert!(c.export("id", &path).is_err());
        if fs2::available_space(&root)? > 3 << 30 {
            c.export("id", &copy)?;
            assert_eq!(fs::read(copy)?, data);
        }
        c.delete("id")?;
        assert!(partial.exists());
        drop(c);
        fs::remove_dir_all(root)?;
        Ok(())
    }
}
