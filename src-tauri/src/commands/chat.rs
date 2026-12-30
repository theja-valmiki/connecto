//! Local COM 2 archive.
use rusqlite::{Connection, params};
use serde::Deserialize;
use serde_json::{Value, json};
use std::io::Write;
use tauri::Manager;
#[derive(Deserialize)]
/// Required peer and optional history search constraints.
pub struct Filter {
    peer: String,
    session: String,
    search: String,
    kind: String,
    from: String,
    to: String,
    username: String,
}
#[derive(Deserialize)]
#[serde(tag = "op", deny_unknown_fields)]
#[allow(missing_docs, reason = "Local chat operations")]
pub enum Request {
    Save { message: Value },
    Status { id: String, status: String },
    Peers,
    List { filter: Filter, offset: u32 },
    Clear { filter: Filter },
    Export { filter: Filter, format: String },
}
type Result<T> = std::result::Result<T, &'static str>;
const DB: &str = "Chat history unavailable. Check storage and refresh.";
const IO: &str = "Export failed. Check disk space and choose another filename.";
fn hex(s: &str, n: usize) -> bool {
    s.len() == n && s.bytes().all(|b| b.is_ascii_hexdigit())
}
fn field<'a>(v: &'a Value, k: &str) -> &'a str {
    v[k].as_str().unwrap_or_default()
}
fn valid(m: &Value) -> bool {
    hex(field(m, "id"), 32)
        && hex(field(m, "sessionId"), 32)
        && hex(field(m, "senderDeviceId"), 64)
        && hex(field(m, "recipientDeviceId"), 64)
        && field(m, "username").len() <= 256
        && field(m, "createdAt").len() == 24
        && field(m, "createdAt").is_ascii()
        && m["sequenceNumber"].as_u64().is_some_and(|n| n > 0)
        && matches!(field(m, "type"), "TEXT" | "CODE")
        && field(m, "language").len() <= 32
        && field(m, "language")
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b" +#".contains(&b))
        && !field(m, "content").trim().is_empty()
        && field(m, "content").len() <= 16384
        && m.to_string().len() <= 100_000
}
const MATCH: &str =
    "peer=?1 AND (?2='' OR session=?2) AND instr(lower(json_extract(body,'$.content')),lower(?3))>0
 AND (?4='' OR json_extract(body,'$.type')=?4) AND day>=?5 AND (?6='' OR day<=?6)
 AND instr(lower(json_extract(body,'$.username')),lower(?7))>0";
fn history(db: &Connection, f: &Filter, request: &Request) -> Result<Value> {
    if !hex(&f.peer, 64) {
        return Err("Select a conversation");
    }
    let args = params![
        f.peer, f.session, f.search, f.kind, f.from, f.to, f.username
    ];
    if matches!(request, Request::Clear { .. }) {
        return db
            .execute(&format!("DELETE FROM chat_v1 WHERE {MATCH}"), args)
            .map(|n| json!(n))
            .map_err(|_| DB);
    }
    let tail = if let Request::List { offset, .. } = request {
        format!("DESC LIMIT 50 OFFSET {offset}")
    } else {
        "ASC".to_owned()
    };
    let mut q=db.prepare(&format!("SELECT json_set(body,'$.status',status) FROM chat_v1 WHERE {MATCH} ORDER BY rowid {tail}")).map_err(|_|DB)?;
    let rows = q
        .query_map(args, |r| r.get::<_, String>(0))
        .map_err(|_| DB)?;
    let items = rows.map(|r| serde_json::from_str::<Value>(&r.map_err(|_| DB)?).map_err(|_| DB));
    if let Request::Export { format, .. } = request {
        if !matches!(format.as_str(), "txt" | "md" | "json") {
            return Err("Invalid export format");
        }
        let path = rfd::FileDialog::new()
            .add_filter("Chat history", &[format.as_str()])
            .set_file_name(format!("DualConnect-chat.{format}"))
            .save_file()
            .ok_or("Export cancelled")?;
        if path.extension().and_then(|e| e.to_str()) != Some(format.as_str()) {
            return Err("Use the selected file extension");
        }
        let mut file = std::fs::File::create_new(&path)
            .map_err(|_| "Choose a new filename in a writable folder.")?;
        let result =
            write_export(&mut file, format, items).and_then(|()| file.sync_all().map_err(|_| IO));
        if result.is_err() {
            drop(file);
            let _ = std::fs::remove_file(path);
        }
        return result.map(|()| Value::Null);
    }
    items.collect::<Result<Vec<_>>>().map(Value::Array)
}
fn write_export(
    out: &mut impl Write,
    format: &str,
    items: impl Iterator<Item = Result<Value>>,
) -> Result<()> {
    let structured = format == "json";
    if structured {
        write!(out, "[").map_err(|_| IO)?;
    }
    for (i, item) in items.enumerate() {
        let v = item?;
        if structured {
            write!(out, "{}{v}", if i == 0 { "" } else { "," }).map_err(|_| IO)?;
            continue;
        }
        for key in [
            "createdAt",
            "recipientDeviceId",
            "sessionId",
            "type",
            "language",
        ] {
            write!(out, "{} ", field(&v, key)).map_err(|_| IO)?;
        }
        let body = field(&v, "content");
        if format == "md" {
            let fence = "~".repeat(3 + body.matches('~').count());
            writeln!(out, "\n{fence}{}\n{body}\n{fence}\n", field(&v, "language"))
                .map_err(|_| IO)?;
        } else {
            writeln!(out, "\n{body}\n").map_err(|_| IO)?;
        }
    }
    if structured {
        write!(out, "]").map_err(|_| IO)?;
    }
    Ok(())
}
fn store(db: &Connection, req: &Request) -> Result<Value> {
    db.execute_batch("CREATE TABLE IF NOT EXISTS chat_v1(id TEXT PRIMARY KEY,peer TEXT NOT NULL,session TEXT NOT NULL,day TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS chat_peer ON chat_v1(peer);
 CREATE INDEX IF NOT EXISTS chat_session ON chat_v1(peer,session,day);").map_err(|_|DB)?;
    match req {
        Request::Save { message: m } if valid(m) => {
            db.execute(
                "INSERT INTO chat_v1 VALUES(?1,?2,?3,?4,?5,'Pending')",
                params![
                    field(m, "id"),
                    field(m, "recipientDeviceId"),
                    field(m, "sessionId"),
                    &field(m, "createdAt")[..10],
                    m.to_string()
                ],
            )
            .map_err(|_| DB)?;
        }
        Request::Status { id, status }
            if matches!(
                status.as_str(),
                "Sending" | "Delivered" | "Failed" | "Pending"
            ) =>
        {
            db.execute(
                "UPDATE chat_v1 SET status=?1 WHERE id=?2 AND status!='Delivered'",
                params![status, id],
            )
            .map_err(|_| DB)?;
        }
        Request::Peers => {
            let mut q=db.prepare("SELECT peer,json_extract(body,'$.username'),max(rowid) FROM chat_v1 GROUP BY peer ORDER BY max(rowid) DESC").map_err(|_|DB)?;
            let list = q
                .query_map([], |r| {
                    Ok(json!({"id":r.get::<_,String>(0)?,"name":r.get::<_,String>(1)?}))
                })
                .map_err(|_| DB)?;
            return list
                .collect::<rusqlite::Result<Vec<_>>>()
                .map(Value::Array)
                .map_err(|_| DB);
        }
        Request::List { filter, .. }
        | Request::Clear { filter }
        | Request::Export { filter, .. } => return history(db, filter, req),
        _ => return Err("Invalid chat record"),
    }
    Ok(Value::Null)
}
/// Archive and export only from the companion main window.
/// # Errors
/// Rejects unauthorized windows, malformed messages and storage failures.
#[tauri::command]
pub async fn chat(
    window: tauri::WebviewWindow,
    request: Request,
) -> std::result::Result<Value, &'static str> {
    super::require_console(&window)?;
    let path = window
        .path()
        .app_local_data_dir()
        .map_err(|_| DB)?
        .join("console-events.sqlite");
    tauri::async_runtime::spawn_blocking(move || {
        store(&Connection::open(path).map_err(|_| DB)?, &request)
    })
    .await
    .map_err(|_| DB)?
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn archive_round_trip() -> std::result::Result<(), Box<dyn std::error::Error>> {
        let folder = std::env::temp_dir().join(format!(
            "dualconnect-chat-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)?
                .as_nanos()
        ));
        std::fs::create_dir(&folder)?;
        let path = folder.join("console.sqlite");
        let db = Connection::open(&path)?;
        let body = "  let x = 1;\n  ~~~\n\u{03bb}";
        let message = json!({"id":"a".repeat(32),"sessionId":"b".repeat(32),"recipientDeviceId":"c".repeat(64),"senderDeviceId":"d".repeat(64),"sequenceNumber":1,"type":"CODE","language":"Rust","username":"Viewer","content":body,"createdAt":"2026-12-30T00:00:00.000Z"});
        store(
            &db,
            &Request::Save {
                message: message.clone(),
            },
        )?;
        assert!(store(&db, &Request::Save { message }).is_err());
        store(
            &db,
            &Request::Status {
                id: "a".repeat(32),
                status: "Delivered".into(),
            },
        )?;
        drop(db);
        let db = Connection::open(path)?;
        let filter = |id: &str| Filter {
            peer: id.repeat(64),
            session: "b".repeat(32),
            search: "let".into(),
            kind: "CODE".into(),
            from: "2026-12-30".into(),
            to: "2026-12-30".into(),
            username: "viewer".into(),
        };
        let list = |id: &str| {
            store(
                &db,
                &Request::List {
                    filter: filter(id),
                    offset: 0,
                },
            )
        };
        assert_eq!(list("d")?, json!([]));
        let rows = list("c")?;
        assert_eq!(rows[0]["status"], "Delivered");
        assert_eq!(rows[0]["content"], body);
        for ext in ["json", "md", "txt"] {
            let dest = folder.join(format!("export.{ext}"));
            write_export(
                &mut std::fs::File::create_new(&dest)?,
                ext,
                std::iter::once(Ok(rows[0].clone())),
            )?;
            let data = std::fs::read_to_string(&dest)?;
            if ext == "json" {
                assert_eq!(serde_json::from_str::<Value>(&data)?, rows);
            } else {
                assert!(data.contains(body));
            }
            std::fs::remove_file(dest)?;
        }
        store(
            &db,
            &Request::Clear {
                filter: filter("c"),
            },
        )?;
        assert_eq!(list("c")?, json!([]));
        drop(db);
        std::fs::remove_file(folder.join("console.sqlite"))?;
        std::fs::remove_dir(folder)?;
        Ok(())
    }
}
