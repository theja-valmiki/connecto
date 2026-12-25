//! Shared domain types, structured error definitions, and module descriptors for `DualConnect`.

use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Structured error codes shared across Rust crates and Tauri IPC boundaries.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ErrorCode {
    /// Requested capability is intentionally unimplemented in the current phase.
    NotImplemented,
    /// Caller supplied invalid input parameters.
    InvalidInput,
    /// Module has not been initialized yet (e.g. lazy media modules).
    NotInitialized,
    /// Unexpected internal error.
    InternalError,
}

/// Shared error type for all `DualConnect` core and domain crates.
#[derive(Debug, Error, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[error("[{source_module}] {code:?}: {message}")]
pub struct CoreError {
    /// Machine-readable error code.
    pub code: ErrorCode,
    /// Human-readable error explanation.
    pub message: String,
    /// Whether the operation can be retried or safely recovered from.
    pub recoverable: bool,
    /// Originating crate or module identifier.
    pub source_module: String,
}

impl CoreError {
    /// Creates a structured `NotImplemented` error so skeletons never return misleading success.
    #[must_use]
    pub fn not_implemented(source_module: impl Into<String>, feature: impl Into<String>) -> Self {
        let module = source_module.into();
        let feat = feature.into();
        Self {
            code: ErrorCode::NotImplemented,
            message: format!("{feat} is not implemented in Phase 1"),
            recoverable: true,
            source_module: module,
        }
    }

    /// Creates a structured `InvalidInput` error.
    #[must_use]
    pub fn invalid_input(source_module: impl Into<String>, detail: impl Into<String>) -> Self {
        Self {
            code: ErrorCode::InvalidInput,
            message: detail.into(),
            recoverable: true,
            source_module: source_module.into(),
        }
    }
}

/// Device role persisted by `DualConnect` (COM 1 primary vs COM 2 companion).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DeviceRole {
    /// Role has not been chosen yet.
    Unassigned,
    /// Primary computer (COM 1).
    Primary,
    /// Companion computer (COM 2).
    Companion,
}

/// Lifecycle state for modular monolith subsystems.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ModuleLifecycleState {
    /// Ready and active.
    Ready,
    /// Intentionally deferred until first explicit use.
    UninitializedLazy,
}

/// Metadata describing each internal `DualConnect` module.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModuleDescriptor {
    /// Crate/module name.
    pub name: String,
    /// Current lifecycle state.
    pub state: ModuleLifecycleState,
    /// Whether this module is classified as a heavy media module.
    pub heavy_media: bool,
    /// Short responsibility summary.
    pub description: String,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn not_implemented_error_contains_module_and_code() {
        let err = CoreError::not_implemented("dualconnect-screen", "WGC capture");
        assert_eq!(err.code, ErrorCode::NotImplemented);
        assert_eq!(err.source_module, "dualconnect-screen");
        assert!(err.recoverable);
        assert!(err.message.contains("WGC capture"));
    }

    #[test]
    fn invalid_input_error_sets_expected_fields() {
        let err = CoreError::invalid_input("dualconnect-core", "empty payload");
        assert_eq!(err.code, ErrorCode::InvalidInput);
        assert_eq!(err.message, "empty payload");
    }
}
