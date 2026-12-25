//! Versioned, user-local preferences. All readers and writers use the same file lock.
use dualconnect_core::{CoreError, DeviceRole, ErrorCode};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::{
    fs::{self, File},
    io::Write,
    path::Path,
};
use tempfile::NamedTempFile;

/// Exclusive device layout choice.
#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub enum Role {
    /// Lightweight client.
    COM1,
    /// Management console.
    COM2,
}

/// Supported appearance choices.
#[derive(Default, Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Theme {
    /// Follow Windows.
    #[default]
    System,
    /// Light palette.
    Light,
    /// Dark palette.
    Dark,
}

#[derive(Default, Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct General {
    role: Option<Role>,
    device_name: String,
    onboarding_completed: bool,
    auto_launch: bool,
}
#[derive(Default, Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Appearance {
    theme: Theme,
    sidebar_collapsed: bool,
}

/// The only data persisted to preferences.json.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Preferences {
    schema_version: u32,
    general: General,
    appearance: Appearance,
}
impl Default for Preferences {
    fn default() -> Self {
        Self {
            schema_version: 1,
            general: General::default(),
            appearance: Appearance::default(),
        }
    }
}
impl Preferences {
    /// Map the saved role to the original diagnostics contract.
    #[must_use]
    pub fn role(&self) -> DeviceRole {
        match self.general.role {
            None => DeviceRole::Unassigned,
            Some(Role::COM1) => DeviceRole::Primary,
            Some(Role::COM2) => DeviceRole::Companion,
        }
    }
    fn valid(&self) -> bool {
        let g = &self.general;
        self.schema_version == 1
            && !g.auto_launch
            && g.onboarding_completed == g.role.is_some()
            && (!g.onboarding_completed || !g.device_name.is_empty())
            && g.device_name.trim() == g.device_name
            && g.device_name.chars().count() <= 64
            && !g.device_name.chars().any(char::is_control)
    }
}

/// Load result with a one-time recovery notification.
#[derive(Debug, Serialize)]
pub struct Snapshot {
    /// Validated snapshot.
    pub preferences: Preferences,
    /// A damaged original was saved separately.
    pub recovered: bool,
}

fn invalid() -> CoreError {
    CoreError::invalid_input("dualconnect-storage", "Invalid device preferences.")
}
fn storage_error(_: impl std::fmt::Debug) -> CoreError {
    CoreError {
        code: ErrorCode::InternalError,
        message: "Cannot access local preferences. Check storage permissions and retry.".into(),
        recoverable: true,
        source_module: "dualconnect-storage".into(),
    }
}
fn lock(dir: &Path) -> Result<File, CoreError> {
    fs::create_dir_all(dir).map_err(storage_error)?;
    let file = File::options()
        .create(true)
        .truncate(false)
        .read(true)
        .write(true)
        .open(dir.join("preferences.lock"))
        .map_err(storage_error)?;
    file.lock().map_err(storage_error)?;
    Ok(file)
}
fn temporary(dir: &Path, bytes: &[u8]) -> Result<NamedTempFile, CoreError> {
    let mut temp = NamedTempFile::new_in(dir).map_err(storage_error)?;
    temp.write_all(bytes).map_err(storage_error)?;
    temp.as_file().sync_all().map_err(storage_error)?;
    Ok(temp)
}
fn replace(dir: &Path, data: &Preferences) -> Result<(), CoreError> {
    let bytes = serde_json::to_vec_pretty(data).map_err(storage_error)?;
    temporary(dir, &bytes)?
        .persist(dir.join("preferences.json"))
        .map_err(storage_error)?;
    Ok(())
}
fn read(dir: &Path) -> Result<Option<Vec<u8>>, CoreError> {
    match fs::read(dir.join("preferences.json")) {
        Ok(bytes) => Ok(Some(bytes)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(storage_error(e)),
    }
}
fn decode(bytes: &[u8]) -> Result<Option<Preferences>, CoreError> {
    let Ok(value) = serde_json::from_slice::<Value>(bytes) else {
        return Ok(None);
    };
    if value
        .get("schemaVersion")
        .and_then(Value::as_f64)
        .is_some_and(|v| v > 1.0)
    {
        return Err(CoreError::invalid_input(
            "dualconnect-storage",
            "A newer version of DualConnect is required. Preferences were left unchanged.",
        ));
    }
    Ok(serde_json::from_value::<Preferences>(value)
        .ok()
        .filter(Preferences::valid))
}

/// Read, or migrate a legacy theme when no native file exists.
/// # Errors
/// Returns a sanitized error on I/O failure or an unsupported future schema.
pub fn load(dir: &Path, legacy: Option<Theme>) -> Result<Snapshot, CoreError> {
    let _lock = lock(dir)?;
    let mut preferences = Preferences::default();
    let bytes = read(dir)?;
    if let Some(raw) = &bytes {
        if let Some(data) = decode(raw)? {
            return Ok(Snapshot {
                preferences: data,
                recovered: false,
            });
        }
        let temp = temporary(dir, raw)?;
        let backup = temp.path().with_extension("corrupt.json");
        temp.persist_noclobber(backup).map_err(storage_error)?;
    } else if let Some(mode) = legacy {
        preferences.appearance.theme = mode;
    }
    replace(dir, &preferences)?;
    Ok(Snapshot {
        preferences,
        recovered: bytes.is_some(),
    })
}

/// Atomically replace a matching snapshot. Prevent stale windows from silently winning.
/// # Errors
/// Reject invalid payloads, conflicting saves, unsupported versions and failed writes.
pub fn save(dir: &Path, payload: Value, expected: &Preferences) -> Result<Preferences, CoreError> {
    let data: Preferences = serde_json::from_value(payload).map_err(|_| invalid())?;
    if !data.valid()
        || (expected.general.onboarding_completed && !data.general.onboarding_completed)
    {
        return Err(invalid());
    }
    let _lock = lock(dir)?;
    let bytes = read(dir)?.ok_or_else(invalid)?;
    let current = decode(&bytes)?.ok_or_else(invalid)?;
    if current != data {
        if &current != expected {
            return Err(CoreError::invalid_input(
                "dualconnect-storage",
                "Preferences changed in another window. Reload the application.",
            ));
        }
        replace(dir, &data)?;
    }
    Ok(data)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use tempfile::tempdir;
    type ResultTest = Result<(), Box<dyn std::error::Error>>;
    fn selected(role: &str) -> Value {
        json!({"schemaVersion":1,"general":{"role":role,"deviceName":"Desk","autoLaunch":false,"onboardingCompleted":true},"appearance":{"theme":"light","sidebarCollapsed":true}})
    }
    #[test]
    fn missing_defaults_and_serialization() -> ResultTest {
        let dir = tempdir()?;
        let prefs = load(dir.path(), None)?.preferences;
        assert_eq!(prefs, Preferences::default());
        let value = serde_json::to_value(&prefs)?;
        assert_eq!(value["general"]["role"], Value::Null);
        assert_eq!(value["appearance"]["theme"], "system");
        assert_eq!(serde_json::from_value::<Preferences>(value)?, prefs);
        Ok(())
    }
    #[test]
    fn migration_only_when_missing() -> ResultTest {
        let dir = tempdir()?;
        let first = load(dir.path(), Some(Theme::Dark))?;
        assert_eq!(first.preferences.appearance.theme, Theme::Dark);
        assert_eq!(first.preferences.role(), DeviceRole::Unassigned);
        assert_eq!(
            load(dir.path(), Some(Theme::Light))?.preferences,
            first.preferences
        );
        Ok(())
    }
    #[test]
    fn both_roles_and_themes_reload_atomically() -> ResultTest {
        let dir = tempdir()?;
        let mut prev = load(dir.path(), None)?.preferences;
        for (role, expected) in [
            ("COM1", DeviceRole::Primary),
            ("COM2", DeviceRole::Companion),
        ] {
            for mode in ["system", "light", "dark"] {
                let mut value = selected(role);
                value["appearance"]["theme"] = json!(mode);
                prev = save(dir.path(), value, &prev)?;
                assert_eq!(prev.role(), expected);
                assert_eq!(load(dir.path(), None)?.preferences, prev);
            }
        }
        assert_eq!(fs::read_dir(dir.path())?.count(), 2);
        Ok(())
    }
    #[test]
    fn invalid_changes_preserve_last_valid_file() -> ResultTest {
        let dir = tempdir()?;
        let prefs = load(dir.path(), None)?.preferences;
        for (key, bad) in [
            ("/general/role", json!("COM3")),
            ("/general/deviceName", json!("")),
            ("/general/deviceName", json!("a".repeat(65))),
            ("/general/deviceName", json!("foo\nbar")),
            ("/general/deviceName", json!(" ")),
            ("/general/autoLaunch", json!(true)),
            ("/general/onboardingCompleted", json!(false)),
            ("/appearance/theme", json!("pink")),
            ("/schemaVersion", json!(2)),
        ] {
            let mut data = selected("COM1");
            *data.pointer_mut(key).ok_or("missing field")? = bad;
            assert!(save(dir.path(), data, &prefs).is_err());
        }
        assert_eq!(load(dir.path(), None)?.preferences, prefs);
        Ok(())
    }
    #[test]
    fn corrupt_file_is_preserved() -> ResultTest {
        for bytes in [
            b"{broken".to_vec(),
            serde_json::to_vec(&selected("invalid"))?,
        ] {
            let dir = tempdir()?;
            fs::write(dir.path().join("preferences.json"), &bytes)?;
            let result = load(dir.path(), None)?;
            assert!(result.recovered);
            assert_eq!(result.preferences, Preferences::default());
            assert!(fs::read_dir(dir.path())?.flatten().any(|e| {
                e.file_name().to_string_lossy().ends_with(".corrupt.json")
                    && fs::read(e.path()).is_ok_and(|b| b == bytes)
            }));
            assert!(!load(dir.path(), None)?.recovered);
        }
        Ok(())
    }
    #[test]
    fn future_schema_is_read_only() -> ResultTest {
        let dir = tempdir()?;
        let file = dir.path().join("preferences.json");
        let original = br#"{"schemaVersion":2,"new":true}"#;
        fs::write(&file, original)?;
        assert!(load(dir.path(), None).is_err());
        assert!(save(dir.path(), selected("COM2"), &Preferences::default()).is_err());
        assert_eq!(fs::read(file)?, original);
        Ok(())
    }
    #[test]
    fn failed_write_is_sanitized() -> ResultTest {
        let dir = tempdir()?;
        let blocked = dir.path().join("private-folder");
        fs::write(&blocked, "file")?;
        let err = save(&blocked, selected("COM1"), &Preferences::default())
            .err()
            .ok_or("unexpected success")?;
        assert!(!err.message.contains("private-folder"));
        Ok(())
    }
    #[test]
    fn concurrent_writers_reject_stale_snapshot() -> ResultTest {
        let dir = tempdir()?;
        let before = load(dir.path(), None)?.preferences;
        let handles = ["COM1", "COM2"].map(|role| {
            let path = dir.path().to_owned();
            let prefs = before.clone();
            std::thread::spawn(move || save(&path, selected(role), &prefs))
        });
        let mut saved = vec![];
        for h in handles {
            if let Ok(data) = h.join().map_err(|_| "join failed")? {
                saved.push(data);
            }
        }
        assert_eq!(saved, vec![load(dir.path(), None)?.preferences]);
        Ok(())
    }
}
