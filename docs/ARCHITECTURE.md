# DualConnect — Architecture

## 1. Architectural Pattern: Modular Monolith

DualConnect uses a **Modular Monolith** split into a strict React + TypeScript frontend and a Rust Cargo Workspace backend:

- **Application Integration Layer (`src-tauri`):** Owns Tauri window management, least-privilege capabilities, managed `AppState`, typed IPC commands (`commands/`), and backend events (`events/`).
- **Domain & Platform Crates (`crates/*`):** Pure Rust libraries with zero Tauri dependency so core logic remains testable, decoupled, and reusable.

## 2. Cargo Workspace Dependency Graph (Acyclic)

| Crate                   | Package Name                 | Responsibility                                                    | Heavy Media |
| ----------------------- | ---------------------------- | ----------------------------------------------------------------- | ----------- |
| `crates/core`           | `dualconnect-core`           | Shared `CoreError`, `ErrorCode`, `DeviceRole`, `ModuleDescriptor` | No          |
| `crates/diagnostics`    | `dualconnect-diagnostics`    | Non-sensitive host snapshot & module readiness inventory          | No          |
| `crates/windows-native` | `dualconnect-windows-native` | Isolated Windows native API boundary                              | No          |
| `crates/security`       | `dualconnect-security`       | Six-digit pairing validation, auth, DPAPI contracts               | No          |
| `crates/storage`        | `dualconnect-storage`        | Local SQLite persistence contracts                                | No          |
| `crates/connection`     | `dualconnect-connection`     | mDNS LAN discovery & peer session signaling contracts             | No          |
| `crates/screen`         | `dualconnect-screen`         | WGC screen/window capture contracts (lazy)                        | Yes         |
| `crates/audio`          | `dualconnect-audio`          | WASAPI audio capture contracts (lazy)                             | Yes         |
| `crates/media`          | `dualconnect-media`          | D3D11 / WebRTC media transport contracts (lazy)                   | Yes         |
| `crates/recording`      | `dualconnect-recording`      | Consent-gated local recording contracts (lazy)                    | Yes         |

## 3. Startup & IPC Design Rules

1. **Lazy Heavy Media:** `dualconnect-screen`, `dualconnect-audio`, `dualconnect-media`, and `dualconnect-recording` remain `UninitializedLazy` during startup.
2. **No Raw Media Over Tauri IPC:** Future video/audio frames must stream directly over WebRTC/native media pipelines, never serialized through Tauri JSON IPC.
3. **Strict Frontend Separation:** React features (`src/features/*`) communicate exclusively through typed wrappers in `src/services/tauriService.ts` and Zustand state in `src/stores/useAppStore.ts`.

## Phase 2.2 application shell

AppContent owns the sole theme provider and resolves the existing Zustand appearance preference against useSystemTheme. AppLayout owns the persistent title bar, error boundary and notification slot. MainLayout provides ConsoleLayout with footer status. The sidebar owns navigation configuration and ConsoleLayout owns its collapsed flag. The client preview bypasses the console. OnboardingLayout and ViewerLayout provide future content slots. Diagnostic reads remain event-driven through the typed Tauri service. No additional WebView, backend service or media initialization was introduced. See [design system](DESIGN_SYSTEM.md).

## Phase 2.3 role initialization

The [role lifecycle](ROLE_BASED_ARCHITECTURE.md) supersedes the preview routing described above. The existing storage crate now owns validated versioned JSON persistence for device preferences. The earlier SQLite contract remains a placeholder. Tauri resolves the app directory and provides narrowly scoped commands. The [Zustand store](STATE_MANAGEMENT.md) uses the native [preferences schema](PREFERENCES_SCHEMA.md) and mounts one role entry only after validation.

## Phase 2 delivery · 0.2.0

A single Tauri process owns the role and primary WebView. A fixed second window is created for detached playback. BroadcastChannel carries simulated display state only. Local disk and process information comes from Rust commands. See [contracts](SERVICE_CONTRACTS.md).
