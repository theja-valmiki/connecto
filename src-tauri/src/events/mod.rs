//! Typed Tauri event definitions for future backend-to-frontend notifications.

use serde::{Deserialize, Serialize};

/// Event name emitted when backend health status changes.
pub const EVENT_BACKEND_STATUS_CHANGED: &str = "dualconnect://backend-status-changed";

/// Event payload describing backend status transitions.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackendStatusChangedEvent {
    /// Current backend status label.
    pub status: String,
    /// Elapsed uptime in milliseconds.
    pub uptime_ms: u64,
}
