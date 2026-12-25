# Contributing to DualConnect

Thank you for your interest in contributing to DualConnect.

## Branch Strategy

- `main`: Stable, verified baseline releases
- `develop`: Active integration branch
- `feature/*`: New feature implementation
- `poc/*`: Technical proof-of-concept branches (required before integrating heavy media/native APIs)
- `bugfix/*`: Targeted fixes
- `release/*`: Release preparation

## Local Verification Before Opening a PR

Run all frontend and Rust quality gates:

```powershell
npm run typecheck
npm run lint
npm run format:check
npm run test:run
cargo fmt --all -- --check
cargo check --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

## Architectural & Security Rules

- Keep platform-specific Windows code isolated in `crates/windows-native` (and media capture crates).
- Never route raw video frames through Tauri IPC.
- Never initialize heavy media modules during startup.
- Never commit secrets, personal recordings, local databases, or machine-specific sensitive data.
