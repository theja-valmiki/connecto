# Contributing to DualConnect

Thank you for your interest in contributing to DualConnect.

## Branch Strategy

- `main`: Production branch for tested integrations
- `develop`: Integration and testing branch for all work
- `feature/*`: New feature implementation
- `poc/*`: Technical proof-of-concept branches (required before integrating heavy media/native APIs)
- `bugfix/*`: Targeted fixes
- `release/*`: Release preparation

## Phase workflow

1. Before starting a new phase, fetch origin, verify the previous phase PR was merged into `develop` and confirm that the testing branch includes its changes. Preserve unrelated local edits.
2. Create every work branch directly from the current `origin/develop` tip. For example, run `git switch --no-track -c feature/phase-<number>-<topic> origin/develop`.
3. After each phase, run the checks below, push its branch and open a pull request into `develop`. Include test results and outstanding validation.
4. Promote tested changes to production through a separate `develop` to `main` pull request when approved. Keep `develop` after merging. A production merge is independent of starting the next phase and does not authorize publishing releases.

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
