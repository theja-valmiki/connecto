//! On-demand, local process-tree sample.
use sysinfo::{Pid, ProcessesToUpdate, System};
/// Read CPU percentages and resident memory in bytes.
/// # Errors
/// Returns an error if the application process cannot be sampled.
#[tauri::command]
pub async fn local_metrics(
    window: tauri::WebviewWindow,
) -> Result<serde_json::Value, &'static str> {
    super::require_console(&window)?;
    tauri::async_runtime::spawn_blocking(sample)
        .await
        .map_err(|_| "Metrics unavailable")?
}
fn sample() -> Result<serde_json::Value, &'static str> {
    let root = Pid::from_u32(std::process::id());
    let mut sys = System::new();
    sys.refresh_cpu_all();
    sys.refresh_processes(ProcessesToUpdate::All, true);
    std::thread::sleep(sysinfo::MINIMUM_CPU_UPDATE_INTERVAL);
    sys.refresh_cpu_all();
    sys.refresh_memory();
    sys.refresh_processes(ProcessesToUpdate::All, true);
    let app = sys.process(root).ok_or("Application sample unavailable")?;
    let mut ids = std::collections::HashSet::from([root]);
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
    let mut memory = 0;
    let mut cpu = 0.;
    for p in ids.iter().filter_map(|id| sys.process(*id)) {
        memory += p.memory();
        cpu += f64::from(p.cpu_usage());
    }
    let cores = u32::try_from(sys.cpus().len()).unwrap_or(1).max(1);
    Ok(serde_json::json!({
        "native":app.memory(),
        "memory":memory,
        "cpu":cpu/f64::from(cores),
        "uptime":app.run_time(),
        "system":sys.global_cpu_usage(),
        "used":sys.used_memory(),
        "total":sys.total_memory()
    }))
}
