## Summary

Describe the changes in this pull request.

## Phase / Scope

- [ ] Phase 1 — Foundation / PoC
- [ ] Future Phase (specify):

## Verification Checklist

- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm run format:check`
- [ ] `npm run test:run`
- [ ] `cargo fmt --all -- --check`
- [ ] `cargo check --workspace`
- [ ] `cargo clippy --workspace --all-targets -- -D warnings`
- [ ] `cargo test --workspace`

## Security & Architecture Notes

- [ ] No raw video frames routed through Tauri IPC
- [ ] No secrets or sensitive data committed
- [ ] Least-privilege Tauri capabilities preserved
