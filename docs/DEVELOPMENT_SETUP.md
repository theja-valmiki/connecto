# DualConnect — Development Setup

## 1. Prerequisites

- **OS:** Windows 10 or Windows 11 (x64)
- **Node.js:** LTS (`v24.18.0` verified on host) + `npm` (`11.16.0` verified)
- **Rust:** `rustup` + `stable-x86_64-pc-windows-msvc` (`rustc 1.100.0`, `cargo 1.100.0` verified) with `rustfmt` and `clippy` components
- **C++ Toolchain:** Visual Studio Build Tools (Desktop development with C++ workload, MSVC x64 compiler/linker)
- **Windows SDK:** Windows 10/11 SDK (`10.0.26100.0` verified)
- **WebView2:** Microsoft Edge WebView2 Evergreen Runtime (`158.0.4370.33` verified)
- **Git:** Git for Windows (`2.55.0` verified)

## 2. Project-Level Installation

All JavaScript/TypeScript dependencies are installed strictly at project scope (`node_modules/`), with zero global npm or Cargo binary dependencies required:

```powershell
npm install
```

## 3. Build & Verification Commands

### Frontend

```powershell
npm run dev           # Vite dev server
npm run typecheck     # Strict TypeScript check
npm run lint          # ESLint check
npm run format:check  # Prettier format verification
npm run test:run      # Vitest + React Testing Library
npm run build         # Production frontend bundle
```

### Rust & Tauri

```powershell
cargo fmt --all -- --check
cargo check --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
npm run tauri:dev
npm run tauri:build
```

## 4. Windows Smart App Control Note

On Windows 11 systems with **Smart App Control** in Enforcement mode (`VerifiedAndReputablePolicyState = 1`), Windows blocks execution of unsigned locally compiled binaries — including Cargo build scripts (`build_script_build.exe`) and local debug executables (`os error 4551`). Local Rust compilation and execution require an environment where Smart App Control / Application Control permits locally compiled developer binaries.
