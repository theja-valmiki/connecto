# DualConnect development setup

Use PowerShell on Windows 11 x64. Windows 10 remains unverified. Run commands from the repository root, where both `package.json` and `Cargo.toml` live.

DualConnect runs the same Tauri 2 application on both PCs. React renders the interface in WebView2. Rust handles Windows integration, permissions, LAN connections and media. **One PC is enough to build, run automated checks and test startup.** Use two PCs on a private LAN to test a real session.

## 1. Install the tools

For browser UI work, install Git for Windows and Node.js with npm. For the desktop app and workspace checks, install the remaining tools as well.

| Tool                      | What to install                                                                                                                                                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js                   | Use Node 22.22.2 or later in the 22.x line to match [Windows CI](../.github/workflows/ci.yml). Node 24.18.0 also works on the development host. Older patch releases can fail the engine requirements in `package-lock.json`. |
| Visual Studio Build Tools | In Visual Studio Installer, select **Desktop development with C++**. Include the MSVC x64/x86 tools, a Windows 10 or 11 SDK and C++ CMake tools for Windows. The native Opus build needs CMake.                               |
| Rust                      | Install rustup. Use stable MSVC for x64, with rustfmt and Clippy. The [workspace](../Cargo.toml) declares Rust 1.92 as its minimum and uses edition 2024.                                                                     |
| WebView2                  | Check Installed apps for Microsoft Edge WebView2 Runtime. Install the Evergreen Runtime if missing.                                                                                                                           |

Open a new PowerShell window after installation. Check the frontend tools first.

```powershell
git --version
node --version
npm.cmd --version
```

For desktop development, install the toolchain and check CMake.

```powershell
rustup toolchain install stable-x86_64-pc-windows-msvc --component rustfmt --component clippy
cmake --version
```

If PowerShell cannot find CMake, add the copy bundled with Visual Studio to this terminal's PATH. Run this again in each new terminal if needed.

```powershell
$cmake = Get-ChildItem 'C:/Program Files*/Microsoft Visual Studio/*/*/Common7/IDE/CommonExtensions/Microsoft/CMake/CMake/bin/cmake.exe' | Select-Object -First 1
if ($cmake) { $env:Path = "$($cmake.DirectoryName);$env:Path" }
cmake --version
```

If that still fails, check the CMake component in Visual Studio Installer. For a custom installation, add the directory containing `cmake.exe` to PATH.

## 2. Prepare the checkout

Skip the clone commands if you already have a checkout. For new work, follow the [branch workflow](../CONTRIBUTING.md) and replace the example branch name with your own.

```powershell
git clone https://github.com/theja-valmiki/connecto.git dualconnect
Set-Location dualconnect
git switch --no-track -c feature/my-change origin/develop
```

Install the dependencies from the npm lockfile. This replaces any existing `node_modules` and includes the project-local Tauri CLI. The examples use `npm.cmd` so PowerShell can run them even if script policy blocks `npm.ps1`.

```powershell
npm.cmd ci
npm.cmd run typecheck
```

For desktop work, select the toolchain for this checkout and compile-check the Rust workspace. Confirm that `rustc -Vv` reports `host: x86_64-pc-windows-msvc`.

```powershell
rustup override set stable-x86_64-pc-windows-msvc
rustc -Vv
cargo --version
cargo check --locked --workspace
```

Allow network access for the initial npm and Cargo downloads. No global Tauri CLI, separate database server, manual schema import or project `.env` file is needed for local startup. The desktop app uses bundled SQLite.

## 3. Start one development mode

**Desktop app** — use this for native commands, saved settings, capture, audio, pairing and recording.

```powershell
npm.cmd run tauri:dev
```

[Tauri](../src-tauri/tauri.conf.json) starts Vite at `http://localhost:1420`, builds Rust and opens the DualConnect window. The first native build can take several minutes. On a fresh profile, expect role selection. Choose COM 1 or COM 2, open Settings and restart to confirm that the role persists. An existing profile may go straight to the saved role.

**Browser UI** — for layout and component work, run the following command and open [localhost:1420](http://localhost:1420). Native commands and desktop events require the Tauri window.

```powershell
npm.cmd run dev
```

Stop the running command with Ctrl+C before switching modes. [Vite](../vite.config.ts) requires port 1420 and will exit if it is busy. To identify the listener, run `Get-NetTCPConnection -LocalPort 1420 -State Listen | Select-Object OwningProcess` and inspect that PID with `Get-Process -Id <PID>`.

### Optional two-PC smoke test

1. Start the desktop app from the same revision on both PCs. Choose COM 1 on the client and COM 2 on the hosting console.
2. Open Connection on COM 2. On COM 1 discover the host or enter its private LAN address and code. Verify and approve the peer on COM 2. See the [pairing guide](CONNECTION_GUIDE.md).
3. Approve a test screen source on COM 1 and confirm COM 2 displays it. Stop sharing and disconnect. Audio and recording have separate approvals.

See the [operator guide](USER_GUIDE.md) for further tests and [troubleshooting](TROUBLESHOOTING.md) for connection problems.

## 4. Verify changes and build

Run the [local verification script](../scripts/verify-all.ps1) before opening a pull request. It stops at the first failure and prints `All checks completed.` on success.

```powershell
.\scripts\verify-all.ps1
```

To isolate a failure or run the checks individually, use the commands below.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run format:check
npm.cmd run test:run
npm.cmd run build
cargo fmt --all -- --check
cargo check --workspace --locked
cargo clippy --workspace --locked --all-targets -- -D warnings
cargo test --workspace --locked
```

For faster iteration, use `npm.cmd test` for Vitest watch mode or run a single crate's tests with `cargo test --locked -p dualconnect-storage`.

| Goal                                                  | Command                                          | Default output                                                 |
| ----------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| Production web assets                                 | `npm.cmd run build`                              | `dist/`                                                        |
| Additional desktop build performed by CI after checks | `npm.cmd run tauri build -- --debug --no-bundle` | `target/debug/dualconnect.exe`                                 |
| Local Windows installers                              | `npm.cmd run tauri:build`                        | `target/release/bundle/nsis/` and `target/release/bundle/msi/` |

Tauri builds run the frontend build automatically. Installer tooling may require additional downloads. This candidate is for internal testing only. Follow the [release guide](RELEASE_GUIDE.md) for packaging and distribution.

## 5. Find code and local state

- Start with `src/App.tsx` for startup, `src/features/` and `src/components/` for UI, and `src/services/` and `src/stores/` for native calls and Zustand state. Vitest discovers tests under `tests/` and `src/`.
- Trace desktop requests through `src-tauri/src/commands/` into the Rust libraries under `crates/`. The [architecture guide](ARCHITECTURE.md) maps each subsystem to its crate.
- Inspect `$env:LOCALAPPDATA\com.dualconnect.desktop` for `preferences.json`, role-specific event databases and `recordings.sqlite` as they are created. The recording catalog and the MP4 files are separate. Check Settings for the recording folder. Keep local data out of Git.

## Windows build failures

- **Missing linker or SDK** — verify the C++ workload and x64 tools, then retry in a fresh Developer PowerShell for Visual Studio. Confirm the Rust host is MSVC.
- **Opus build cannot launch CMake** — run `cmake --version` in the same terminal as Cargo and apply the PATH step above.
- **Windows error 4551 while running a Cargo build script or debug executable** — check whether Application Control or Smart App Control blocked the locally built executable. Use an approved development environment that permits local builds.
- **Rust E0463 for `muxide`** — the recording crate already declares this dependency. Run `cargo check --locked -p dualconnect-recording -v` to isolate the failure and inspect the first compiler error before changing dependencies.

## Coding standards and review

### 1. TypeScript & React

- **Strict Mode:** `strict`, `noImplicitReturns`, `noUncheckedIndexedAccess`, `noUnusedLocals`, and `noUnusedParameters` are enforced in `tsconfig.json`.
- **No `any`:** `@typescript-eslint/no-explicit-any` is configured as an error.
- **Path Aliases:** Use `@components/*`, `@features/*`, `@layouts/*`, `@hooks/*`, `@stores/*`, `@services/*`, `@types/*`, `@themes/*`, `@utils/*`.
- **Formatting:** Prettier (`printWidth: 100`, `tabWidth: 2`, LF line endings) and `.editorconfig`.

### 2. Rust

- **Edition & Toolchain:** Rust Edition 2024 on `stable-x86_64-pc-windows-msvc`.
- **Workspace Lints:**
  - `unsafe_code = "deny"` at workspace level (keep Windows FFI isolated in reviewed wrappers).
  - `missing_docs = "warn"`.
  - Clippy `all` + `pedantic` warnings, plus `unwrap_used = "deny"`, `expect_used = "deny"`, `panic = "deny"` (except controlled runtime entrypoints or tests).
- **Error Handling:** Use `thiserror`-backed `CoreError` and serializable `CommandError`; never return misleading `Ok(())` from unimplemented skeleton APIs.

### 3. Branches and review

Follow the [contribution guide](../CONTRIBUTING.md). Create work branches from develop. Promote tested changes to main through a separate pull request.
