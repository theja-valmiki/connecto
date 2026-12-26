# Changelog

All notable changes to DualConnect will be documented in this file.

## [1.0.0-rc.1] — Internal validation

- Includes LAN sessions, authorized screen and application sharing, audio, local MP4 recording, desktop integration and centralized diagnostics from Phases 2–9.
- Moves synthetic session operations into test fixtures and restricts the error simulation to development.
- Updates bundled SQLite and checks recording sizes and timestamps at database boundaries.
- Builds versioned Windows installer artifacts. Public release requires separate approval.

See [release notes](docs/RELEASE_NOTES.md) for limitations.

## [0.0.1] — Phase 1 Foundation

### Added

- Official Tauri 2 + React + TypeScript + Vite project initialization (`com.dualconnect.desktop`).
- Root Cargo workspace with `src-tauri` and 10 domain crates (`core`, `connection`, `screen`, `audio`, `media`, `recording`, `storage`, `security`, `diagnostics`, `windows-native`).
- Strict TypeScript, Material UI light/dark system-aware theme tokens, Zustand state store, React Router, and Global ErrorBoundary.
- Phase 1 React-to-Rust IPC PoC (`get_app_info`, `get_system_info`, `get_backend_status`, `ping_backend`) with structured error handling.
- Vitest + React Testing Library test suite, ESLint, Prettier, GitHub Actions CI/release workflows, and Phase 1 documentation under `docs/`.
