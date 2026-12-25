# DualConnect

DualConnect is a lightweight Windows desktop application (built with **Tauri 2**, **React**, **TypeScript**, and a **Rust Cargo Workspace** modular monolith) designed for secure peer-to-peer LAN screen, window, and audio sharing between a Primary Windows device (**COM 1**) and a Companion Windows device (**COM 2**).

> **Current Status:** Phase 1 — Development Environment & Project Foundation (`v0.0.1`).  
> Future streaming, capture, LAN discovery, and recording features are intentionally deferred to Phases 2–10.

## Technology Stack

- **Desktop Framework:** Tauri 2 (`com.dualconnect.desktop` — provisional identifier)
- **Frontend:** React 19, TypeScript (strict), Vite, Material UI, Zustand, React Router
- **Backend:** Rust (stable MSVC `x86_64-pc-windows-msvc`), Cargo Workspace (11 workspace members), Tokio
- **Testing & Quality:** Vitest, React Testing Library, ESLint, Prettier, `cargo fmt`, `cargo clippy`, `cargo test`

## Quick Start

```powershell
# Install project-local npm dependencies
npm install

# Run frontend quality checks
npm run typecheck
npm run lint
npm run format:check
npm run test:run

# Run Rust workspace checks
cargo fmt --all -- --check
cargo check --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace

# Launch desktop development app
npm run tauri:dev
```

## Documentation

See the [`docs/`](./docs) directory for full architectural, security, setup, performance, and Phase 1 verification documentation.
