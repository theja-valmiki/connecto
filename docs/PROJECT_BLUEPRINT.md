# DualConnect — Project Blueprint

## 1. Vision & Objectives

**DualConnect** is a Windows-first, lightweight desktop application enabling secure, peer-to-peer LAN screen, application window, and audio sharing between two Windows computers (**COM 1 — Primary Device** and **COM 2 — Companion Device**) installed from a single installer.

### Primary Objectives

- Lightweight application bundle using Tauri 2 + Edge WebView2 (no bundled Chromium).
- Fast startup and low idle memory footprint.
- Reliable native Windows integration (`windows-rs`, WGC, WASAPI, Direct3D 11, DPAPI).
- Modular monolith architecture via a Rust Cargo workspace with lazy heavy-media initialization.
- Secure peer-to-peer LAN communication with no mandatory cloud infrastructure.
- Feature-wise development validated by isolated technical proof of concepts (PoCs) first.

## 2. Approved Technology Stack

| Layer                   | Technology                                    |
| ----------------------- | --------------------------------------------- |
| Desktop framework       | Tauri 2                                       |
| Frontend                | React + TypeScript + Vite                     |
| UI library & state      | Material UI + Zustand + React Router          |
| Native backend          | Rust (stable MSVC `x86_64-pc-windows-msvc`)   |
| Architecture            | Modular Monolith (Cargo Workspace)            |
| Windows API integration | `windows-rs`                                  |
| Async processing        | Tokio                                         |
| Media & discovery       | WGC, WASAPI, WebRTC, Direct3D 11, mDNS        |
| Persistence & secrets   | SQLite, Windows DPAPI                         |
| Testing                 | Vitest + React Testing Library + `cargo test` |
| CI/CD & distribution    | GitHub Actions, Windows NSIS EXE / MSI        |

## 3. Device Roles

- **COM 1 (Primary):** Accepts connections from COM 2 over LAN, shares authorized screen/audio sources, receives COM 2's selected window in a full-screen viewer with standard window controls and virtual desktop navigation, and provides pause/terminate controls.
- **COM 2 (Companion):** Receives authorized COM 1 streams, shares a selected application window to COM 1, and optionally records sessions locally with explicit consent for offline playback.

See the [architecture](ARCHITECTURE.md) for implementation boundaries and the [phase checklist](PHASE_WISE_FINAL_TESTING.md) for open work.
