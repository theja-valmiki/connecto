# Changelog

All notable changes to DualConnect will be documented in this file.

## [0.0.1] — Phase 1 Foundation

### Added

- Official Tauri 2 + React + TypeScript + Vite project initialization (`com.dualconnect.desktop`).
- Root Cargo workspace with `src-tauri` and 10 domain crates (`core`, `connection`, `screen`, `audio`, `media`, `recording`, `storage`, `security`, `diagnostics`, `windows-native`).
- Strict TypeScript, Material UI light/dark system-aware theme tokens, Zustand state store, React Router, and Global ErrorBoundary.
- Phase 1 React-to-Rust IPC PoC (`get_app_info`, `get_system_info`, `get_backend_status`, `ping_backend`) with structured error handling.
- Vitest + React Testing Library test suite, ESLint, Prettier, GitHub Actions CI/release workflows, and Phase 1 documentation under `docs/`.
