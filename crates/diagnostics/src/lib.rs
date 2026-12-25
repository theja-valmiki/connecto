//! Runtime diagnostics and host environment inspection for `DualConnect`.

use dualconnect_core::{ModuleDescriptor, ModuleLifecycleState};
use serde::{Deserialize, Serialize};

/// Non-sensitive runtime and hardware environment snapshot.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemSnapshot {
    /// Operating system identifier from `std::env::consts::OS`.
    pub os: String,
    /// Operating system family (`windows`, `unix`, etc.).
    pub os_family: String,
    /// CPU architecture (`x86_64`, `aarch64`, etc.).
    pub arch: String,
    /// Logical CPU count reported by the OS.
    pub logical_cpus: usize,
    /// Target pointer width in bits (e.g. 64).
    pub pointer_width_bits: usize,
}

/// Collects real, non-sensitive host system information without spawning external processes.
#[must_use]
pub fn collect_system_snapshot() -> SystemSnapshot {
    let logical_cpus = std::thread::available_parallelism().map_or(1, std::num::NonZeroUsize::get);

    SystemSnapshot {
        os: std::env::consts::OS.to_owned(),
        os_family: std::env::consts::FAMILY.to_owned(),
        arch: std::env::consts::ARCH.to_owned(),
        logical_cpus,
        pointer_width_bits: usize::BITS as usize,
    }
}

/// Returns the Phase 1 module inventory without initializing any heavy media subsystems.
#[must_use]
pub fn baseline_module_inventory() -> Vec<ModuleDescriptor> {
    vec![
        ModuleDescriptor {
            name: "dualconnect-core".to_owned(),
            state: ModuleLifecycleState::Ready,
            heavy_media: false,
            description: "Shared domain types and error contracts".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-diagnostics".to_owned(),
            state: ModuleLifecycleState::Ready,
            heavy_media: false,
            description: "System inspection and runtime health diagnostics".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-windows-native".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: false,
            description: "Isolated Windows OS integration skeleton".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-security".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: false,
            description: "LAN pairing, auth, and Windows DPAPI credential protection skeleton"
                .to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-storage".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: false,
            description: "Local SQLite metadata and settings storage skeleton".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-connection".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: false,
            description: "mDNS LAN discovery and P2P session signaling skeleton".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-screen".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: true,
            description: "Windows Graphics Capture screen/window capture skeleton".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-audio".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: true,
            description: "WASAPI authorized audio capture skeleton".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-media".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: true,
            description: "Direct3D 11 / WebRTC media transport pipeline skeleton".to_owned(),
        },
        ModuleDescriptor {
            name: "dualconnect-recording".to_owned(),
            state: ModuleLifecycleState::UninitializedLazy,
            heavy_media: true,
            description: "Consent-based local recording and playback skeleton".to_owned(),
        },
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn collects_valid_system_snapshot() {
        let snapshot = collect_system_snapshot();
        assert_ne!(snapshot.os, "");
        assert_ne!(snapshot.arch, "");
        assert!(snapshot.logical_cpus >= 1);
    }

    #[test]
    fn heavy_media_modules_remain_uninitialized_at_startup() {
        let inventory = baseline_module_inventory();
        assert!(
            inventory
                .iter()
                .filter(|m| m.heavy_media)
                .all(|m| m.state == ModuleLifecycleState::UninitializedLazy)
        );
    }
}
