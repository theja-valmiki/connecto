$ErrorActionPreference = "Stop"

Write-Host "=== Frontend Checks ==="
npm run typecheck
npm run lint
npm run format:check
npm run test:run

Write-Host "`n=== Rust Workspace Checks ==="
cargo fmt --all -- --check
cargo check --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace

Write-Host "`nAll checks completed."
