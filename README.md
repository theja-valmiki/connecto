# DualConnect

**Windows x64 · 1.0.0-rc.1 · Internal testing only**

DualConnect connects two Windows PCs on a private LAN. COM 1 controls screen and application or system audio sharing. COM 2 views approved media, sends a selected window back and manages local recordings, diagnostics and approved settings. Phase 12 adds optional routed connections and user-configured TURN. Remote input is unavailable.

```text
COM 1 primary                         COM 2 console
Screen and playback audio  -------->  Viewer and local MP4 library
Return viewer              <--------  Selected window
Local approval             <------->  Authenticated management requests
```

## First session

Use Windows 11 x64 with WebView2 and current graphics drivers. Hardware acceleration, available memory, display configuration and LAN quality affect results. Windows 10 22H2 remains unverified. The original RC is unsigned. Phase 12 internal builds use a development certificate. Unresolved dependency advisories remain. Do not distribute it publicly.

1. Verify the package checksum and install one format on each test PC. Follow the [installation guide](docs/INSTALLATION_GUIDE.md).
2. Select COM 1 and COM 2 on first launch. For Phase 12, open Connection on COM 2, discover it or enter its address and code on COM 1, then verify and approve on COM 2. See the [connection guide](docs/CONNECTION_GUIDE.md).
3. Approve each media source separately. Recording also requires consent. Confirm the local folder in Settings and keep over 2 GiB free. Closing the viewer may leave a recording active.
4. Use Performance, Logs and Device Configuration only after permission. Diagnostic sharing can include unsent history. Disconnect to clear session grants.

Ctrl+Shift+V focuses an authorized viewer. F11 toggles fullscreen and Escape leaves it. See the [operator guide](docs/USER_GUIDE.md), [troubleshooting](docs/TROUBLESHOOTING.md) and [security review](docs/SECURITY_REPORT.md).

## Builds and distribution

Use the release workflow with draft creation disabled to obtain an internal test artifact. [Release procedure](docs/RELEASE_GUIDE.md) covers checksums, signing and approval. No production release is approved. [Release readiness](docs/RELEASE_READINESS.md) and the [phase checklist](docs/PHASE_WISE_FINAL_TESTING.md) distinguish existing results from pending manual tests.

## Quick Start

Use Windows x64 with Node.js, npm, Rust MSVC, Visual Studio C++ Build Tools, CMake on PATH for libopus, Windows SDK and WebView2. See [development setup](docs/DEVELOPMENT_SETUP.md).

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

[Browse all guides, test evidence and release procedures](docs/README.md)

[Architecture](docs/ARCHITECTURE.md) · [Known limitations](docs/KNOWN_LIMITATIONS.md) · [Performance](docs/PERFORMANCE_REPORT.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

## Windows development signing

See the [Phase 11 status](docs/PHASE_11_REPORT.md) and [signed build guide](docs/SIGNED_BUILD_GUIDE.md) for internal testing. Existing release artifacts retain their original signatures and hashes.
