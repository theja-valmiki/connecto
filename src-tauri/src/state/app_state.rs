//! Managed Tauri application state.

use std::time::Instant;

use dualconnect_core::{DeviceRole, ModuleDescriptor};
use dualconnect_diagnostics::baseline_module_inventory;

/// Shared immutable/thread-safe backend state registered with Tauri.
#[derive(Debug)]
pub struct AppState {
    started_at: Instant,
    pub(crate) role: std::sync::Mutex<DeviceRole>,
    modules: Vec<ModuleDescriptor>,
}

impl Default for AppState {
    fn default() -> Self {
        Self::new()
    }
}

impl AppState {
    /// Creates initial application state without initializing heavy media modules.
    #[must_use]
    pub fn new() -> Self {
        Self {
            started_at: Instant::now(),
            role: std::sync::Mutex::new(DeviceRole::Unassigned),
            modules: baseline_module_inventory(),
        }
    }

    /// Returns elapsed milliseconds since backend startup.
    #[must_use]
    pub fn uptime_ms(&self) -> u64 {
        u64::try_from(self.started_at.elapsed().as_millis()).unwrap_or(u64::MAX)
    }

    /// Returns the currently selected device role.
    #[must_use]
    pub fn device_role(&self) -> DeviceRole {
        *self
            .role
            .lock()
            .unwrap_or_else(std::sync::PoisonError::into_inner)
    }

    /// Returns the module inventory slice.
    #[must_use]
    pub fn modules(&self) -> &[ModuleDescriptor] {
        &self.modules
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use dualconnect_core::ModuleLifecycleState;

    #[test]
    fn app_state_keeps_heavy_media_uninitialized() {
        let state = AppState::new();
        assert_eq!(state.device_role(), DeviceRole::Unassigned);
        assert!(
            state
                .modules()
                .iter()
                .filter(|m| m.heavy_media)
                .all(|m| m.state == ModuleLifecycleState::UninitializedLazy)
        );
    }
}
