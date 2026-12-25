# DualConnect — Coding Standards

## 1. TypeScript & React

- **Strict Mode:** `strict`, `noImplicitReturns`, `noUncheckedIndexedAccess`, `noUnusedLocals`, and `noUnusedParameters` are enforced in `tsconfig.json`.
- **No `any`:** `@typescript-eslint/no-explicit-any` is configured as an error.
- **Path Aliases:** Use `@components/*`, `@features/*`, `@layouts/*`, `@hooks/*`, `@stores/*`, `@services/*`, `@types/*`, `@themes/*`, `@utils/*`.
- **Formatting:** Prettier (`printWidth: 100`, `tabWidth: 2`, LF line endings) and `.editorconfig`.

## 2. Rust

- **Edition & Toolchain:** Rust Edition 2024 on `stable-x86_64-pc-windows-msvc`.
- **Workspace Lints:**
  - `unsafe_code = "deny"` at workspace level (isolated only where future `windows-rs` FFI strictly requires controlled wrappers).
  - `missing_docs = "warn"`.
  - Clippy `all` + `pedantic` warnings, plus `unwrap_used = "deny"`, `expect_used = "deny"`, `panic = "deny"` (except controlled runtime entrypoints or tests).
- **Error Handling:** Use `thiserror`-backed `CoreError` and serializable `CommandError`; never return misleading `Ok(())` from unimplemented skeleton APIs.

## 3. Git Commit & Branch Conventions

- Branches: `main`, `develop`, `feature/*`, `poc/*`, `bugfix/*`, `release/*`.
- Commit style: Conventional Commits (e.g., `chore: ...`, `feat: ...`, `fix: ...`, `docs: ...`).
