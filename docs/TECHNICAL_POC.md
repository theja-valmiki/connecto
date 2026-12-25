# DualConnect — Technical Proof of Concept (Phase 1)

## 1. PoC Scope

Phase 1 implements a minimal, typed React-to-Rust communication PoC without initializing any heavy media or networking subsystems.

## 2. Implemented Tauri IPC Commands (`src-tauri/src/commands/system.rs`)

- `get_app_info` -> Returns `AppInfoResponse` (`name`, `version`, `identifier`, `targetOs`, `buildProfile`, `deviceRole`).
- `get_system_info` -> Returns `SystemInfoResponse` (`os`, `osFamily`, `arch`, `logicalCpus`, `pointerWidthBits`, `isWindows`).
- `get_backend_status` -> Returns `BackendStatusResponse` (`status`, `uptimeMs`, `heavyMediaInitialized: false`, and full 10-crate module inventory).
- `ping_backend(payload?)` -> Validates input and returns `PingResponse` or structured `CommandError` (`INVALID_INPUT` when `"__simulate_error__"` or empty string is sent).

## 3. Frontend Integration

- `src/services/tauriService.ts`: Typed `@tauri-apps/api/core` `invoke` wrapper with `normalizeIpcError`.
- `src/stores/useAppStore.ts`: Zustand store tracking loading flags, diagnostics payloads, ping state, and structured errors.
- `src/features/dashboard/DevLandingPage.tsx`: Displays application metadata, active theme, OS/host info, backend readiness, module inventory, and interactive ping / error-simulation buttons.

## 4. Verification Status

- **Verified via Vitest + React Testing Library (mocked IPC):** `6/6` frontend tests passed, confirming loading states, typed responses, theme switching, error boundary fallback, and structured error handling.
- **Unverified at Native Desktop Runtime:** Live React-to-Rust IPC execution inside `dualconnect.exe` and `cargo test --workspace` are currently **BLOCKED** on this host by Windows Smart App Control (`os error 4551`).
