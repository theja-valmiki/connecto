//! On-demand, local process-tree sample.
use dualconnect_connection::management::{Sample, sample};
/// Read CPU percentages and resident memory in bytes.
/// # Errors
/// Returns an error if the application process cannot be sampled.
#[tauri::command]
pub async fn local_metrics(window: tauri::WebviewWindow) -> Result<Sample, &'static str> {
    super::require_console(&window)?;
    tauri::async_runtime::spawn_blocking(sample)
        .await
        .map_err(|_| "Metrics unavailable")?
}

use dualconnect_connection::management::Row;
use dualconnect_core::DeviceRole;
use serde_json::{Value, json};
use tauri::Manager;
/// Local-only source metadata. No free text or connection arguments.
#[derive(serde::Deserialize, serde::Serialize)]
#[serde(deny_unknown_fields)]
pub struct Detail {
    site: u16,
    session: Option<u32>,
    message: Option<u32>,
    line: Option<u32>,
    fault: Option<dualconnect_connection::Fault>,
}
/// Restricted operations on a fixed per-role database.
#[derive(serde::Deserialize)]
#[serde(tag = "op", deny_unknown_fields)]
#[allow(missing_docs, reason = "Diagnostic operations")]
pub enum Request {
    Append { row: Row, detail: Option<Detail> },
    Import { rows: Vec<Row> },
    Ack { rows: Vec<Row> },
    Pending,
    List { offset: u32 },
    Clear { remote: bool },
}
/// Persist sanitized events without blocking media or the UI.
/// # Errors
/// Rejects the wrong window, wrong role, invalid rows or unavailable storage.
#[tauri::command]
pub async fn diagnostics(
    window: tauri::WebviewWindow,
    request: Request,
) -> Result<Value, &'static str> {
    let role = *window
        .state::<crate::state::AppState>()
        .role
        .lock()
        .map_err(|_| "Role unavailable")?;
    if window.label() != "main" || role == DeviceRole::Unassigned {
        return Err("Role required");
    }
    let primary = role == DeviceRole::Primary;
    let path = window
        .path()
        .app_local_data_dir()
        .map_err(|_| "Storage unavailable")?
        .join(if primary {
            "primary-events.sqlite"
        } else {
            "console-events.sqlite"
        });
    tauri::async_runtime::spawn_blocking(move || {
        let mut db = rusqlite::Connection::open(path)?;
        store(&mut db, primary, request)
    })
    .await
    .map_err(|_| "Storage interrupted")?
    .map_err(|_| "Diagnostics unavailable")
}
fn initialize(tx: &rusqlite::Transaction<'_>) -> rusqlite::Result<()> {
    tx.execute_batch("CREATE TABLE IF NOT EXISTS events(remote INTEGER,id TEXT,stamp INTEGER,received INTEGER,code TEXT,acked INTEGER,day INTEGER,PRIMARY KEY(remote,id));
CREATE INDEX IF NOT EXISTS recent ON events(stamp);
CREATE INDEX IF NOT EXISTS queue ON events(acked,stamp);
CREATE INDEX IF NOT EXISTS rotation ON events(day);
DELETE FROM events WHERE day < unixepoch()/86400-30;
DELETE FROM events WHERE day=unixepoch()/86400-30 AND stamp<=unixepoch()-2592000;")?;
    tx.execute_batch(
        "CREATE TABLE IF NOT EXISTS local_detail(id TEXT PRIMARY KEY,detail TEXT);
CREATE TRIGGER IF NOT EXISTS remove_detail AFTER DELETE ON events WHEN OLD.remote=0
BEGIN DELETE FROM local_detail WHERE id=OLD.id; END;",
    )?;
    Ok(())
}
fn store(
    db: &mut rusqlite::Connection,
    primary: bool,
    request: Request,
) -> rusqlite::Result<Value> {
    use rusqlite::{Error::InvalidQuery, params};
    let tx = db.transaction_with_behavior(rusqlite::TransactionBehavior::Immediate)?;
    initialize(&tx)?;
    let mut out = Value::Null;
    match request {
        Request::List { .. } | Request::Pending
            if matches!(request, Request::List { .. }) || primary =>
        {
            let offset = if let Request::List { offset } = request {
                offset
            } else {
                0
            };
            let pending = matches!(request, Request::Pending);
            let sql = if pending {
                "SELECT remote,id,stamp,code,received FROM events WHERE acked=0 ORDER BY code IN ('RecordingFailure','SettingsFailure','StorageFailure') DESC,stamp,rowid LIMIT 32 OFFSET ?1"
            } else {
                "SELECT remote,id,stamp,code,received,(SELECT detail FROM local_detail d WHERE events.remote=0 AND d.id=events.id) FROM events ORDER BY stamp DESC,rowid DESC LIMIT 100 OFFSET ?1"
            };
            let mut query = tx.prepare(sql)?;
            let rows = query.query_map([offset], |r| {
                let code: String = r.get(3)?;
                let row = Row {
                    id: r.get(1)?,
                    time: u64::try_from(r.get::<_, i64>(2)?).map_err(|_| InvalidQuery)?,
                    code: serde_json::from_value(json!(code)).map_err(|_| InvalidQuery)?,
                };
                if !row.valid() {
                    return Err(InvalidQuery);
                }
                let mut item = json!({
                    "remote": r.get::<_, bool>(0)?,
                    "id": row.id,
                    "time": row.time,
                    "code": row.code,
                    "received": r.get::<_, i64>(4)?
                });
                if !pending && let Some(raw) = r.get::<_, Option<String>>(5)? {
                    item["detail"] =
                        serde_json::from_str::<Detail>(&raw).map_or(Value::Null, |d| json!(d));
                }
                Ok(item)
            })?;
            out = Value::Array(rows.collect::<Result<Vec<_>, _>>()?);
        }
        Request::Clear { remote } if !primary || !remote => {
            tx.execute("DELETE FROM events WHERE remote=?1", [remote])?;
        }
        other => {
            let mut context = None;
            let (rows, remote, ack) = match other {
                Request::Append { row, detail } => {
                    context = detail.map(|d| json!(d).to_string());
                    (vec![row], false, false)
                }
                Request::Import { rows } if !primary => (rows, true, false),
                Request::Ack { rows } if primary => (rows, false, true),
                _ => return Err(InvalidQuery),
            };
            if rows.len() > 32 || !rows.iter().all(Row::valid) {
                return Err(InvalidQuery);
            }
            for row in rows {
                if ack {
                    tx.execute("UPDATE events SET acked=1 WHERE id=?1", [row.id])?;
                } else {
                    let inserted = tx.execute(
                        "INSERT OR IGNORE INTO events VALUES(?1,?2,?3,unixepoch(),?4,?5,?3/86400)",
                        params![
                            remote,
                            row.id,
                            i64::try_from(row.time).map_err(|_| InvalidQuery)?,
                            format!("{:?}", row.code),
                            !primary
                        ],
                    )?;
                    if inserted == 1
                        && let Some(detail) = &context
                    {
                        tx.execute(
                            "INSERT INTO local_detail VALUES(?1,?2)",
                            params![row.id, detail],
                        )?;
                    }
                }
            }
            tx.execute_batch("DELETE FROM events WHERE rowid IN (SELECT rowid FROM events ORDER BY stamp DESC,rowid DESC LIMIT -1 OFFSET 10000)")?;
        }
    }
    tx.commit()?;
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn deduplicate_and_restrict_import() -> rusqlite::Result<()> {
        let mut db = rusqlite::Connection::open_in_memory()?;
        let row = Row {
            id: "a".repeat(32),
            time: std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .map_err(|_| rusqlite::Error::InvalidQuery)?
                .as_secs(),
            code: dualconnect_connection::management::Code::Started,
        };
        store(
            &mut db,
            true,
            Request::Append {
                row: row.clone(),
                detail: Some(Detail {
                    session: None,
                    message: None,
                    site: 1,
                    line: Some(13),
                    fault: Some(dualconnect_connection::Fault::Timeout),
                }),
            },
        )?;
        assert_eq!(
            store(&mut db, true, Request::List { offset: 0 })?[0]["detail"]["fault"],
            "Timeout"
        );
        assert!(
            store(&mut db, true, Request::Pending)?[0]
                .get("detail")
                .is_none()
        );
        store(&mut db, true, Request::Clear { remote: false })?;
        assert_eq!(
            db.query_row("SELECT count(*) FROM local_detail", [], |r| r
                .get::<_, i64>(0))?,
            0
        );
        assert!(
            store(
                &mut db,
                true,
                Request::Import {
                    rows: vec![row.clone()]
                }
            )
            .is_err()
        );
        let mut db = rusqlite::Connection::open_in_memory()?;
        store(
            &mut db,
            false,
            Request::Import {
                rows: vec![row.clone(), row],
            },
        )?;
        assert_eq!(
            store(&mut db, false, Request::List { offset: 0 })?
                .as_array()
                .map(Vec::len),
            Some(1)
        );
        Ok(())
    }
}
