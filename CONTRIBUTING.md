# Contributing to DualConnect

Thank you for your interest in contributing to DualConnect.

## Branch Strategy

- `main`: Stable, verified baseline releases
- `develop`: Active integration branch
- `feature/*`: New feature implementation
- `poc/*`: Technical proof-of-concept branches (required before integrating heavy media/native APIs)
- `bugfix/*`: Targeted fixes
- `release/*`: Release preparation

## Phase workflow

1. After each phase, run the checks below, push the feature branch and open a pull request into `develop`. Include test results and outstanding validation.
2. Before starting the next phase, fetch the remote branches and verify that GitHub marks the previous phase's pull request as merged. A closed pull request alone is insufficient.
3. Verify that production (`origin/main`) includes the merged phase. If the change is still only in `develop`, wait for the production merge. Keep the next prompt and unrelated local edits intact.
4. Create the next phase branch directly from the verified production tip using `git switch --no-track -c feature/phase-<number>-<topic> origin/main`. Begin implementation only after these checks pass.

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
