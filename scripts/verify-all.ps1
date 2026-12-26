$ErrorActionPreference = 'Stop'
foreach ($task in 'typecheck', 'lint', 'format:check', 'test:run', 'build') {
    npm.cmd run $task
    if ($LASTEXITCODE) { throw "Frontend check failed ($task)" }
}
cargo fmt --all -- --check
if ($LASTEXITCODE) { throw 'Rust formatting failed' }
cargo check --workspace --locked
if ($LASTEXITCODE) { throw 'Workspace check failed' }
cargo clippy --workspace --locked --all-targets -- -D warnings
if ($LASTEXITCODE) { throw 'Clippy failed' }
cargo test --workspace --locked
if ($LASTEXITCODE) { throw 'Workspace tests failed' }
Write-Host 'All checks completed.'
