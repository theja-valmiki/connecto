# DualConnect

DualConnect is a lightweight Windows desktop application (built with **Tauri 2**, **React**, **TypeScript**, and a **Rust Cargo Workspace** modular monolith) designed for secure peer-to-peer LAN screen, window, and audio sharing between a Primary Windows device (**COM 1**) and a Companion Windows device (**COM 2**).

**Windows desktop simulation · v0.2.0**

COM 1 is the compact primary client. COM 2 provides the management console, viewer, recording history, device performance and event logs. Choose a role on first launch. Appearance, identity and console defaults persist locally.

Connections, consent workflows, remote telemetry, sharing, recording, synchronization and updates are simulations. There is no capture, network pairing, remote input or MP4 writer. See [the demo guide](docs/MOCK_SERVICE_GUIDE.md).

![Management console](docs/phase-2-console.png)

## Technology Stack

- **Desktop Framework:** Tauri 2 (`com.dualconnect.desktop` — provisional identifier)
- **Frontend:** React 19, TypeScript (strict), Vite, Material UI, Zustand, React Router
- **Backend:** Rust (stable MSVC `x86_64-pc-windows-msvc`), Cargo Workspace (11 workspace members), Tokio
- **Testing & Quality:** Vitest, React Testing Library, ESLint, Prettier, `cargo fmt`, `cargo clippy`, `cargo test`

## Quick Start

Use Windows x64 with Node.js, npm, Rust MSVC, Visual Studio C++ Build Tools, Windows SDK and WebView2. See [development setup](docs/DEVELOPMENT_SETUP.md).

```powershell
# Install project-local npm dependencies
npm ci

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

# Build the Windows application and local NSIS and MSI packages
npm run tauri:build
```

## Documentation

See [Phase 2 delivery](docs/PHASE_2_REPORT.md), [validation](docs/PHASE_2_TEST_REPORT.md), [measurements](docs/PHASE_2_PERFORMANCE_REPORT.md) and the [roadmap](docs/DEVELOPMENT_ROADMAP.md).
