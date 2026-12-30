# DualConnect Phase 14 | Chat & Suggestions

**PARTIALLY READY — ACTION REQUIRED**

Windows x64 1.0.0-rc.1 on feature/phase-14-chat-suggestions. [Phase 13 PR #18](https://github.com/theja-valmiki/connecto/pull/18) passed CI after formatting presence.ts and merged to develop at 0ed73e0. The Phase 14 branch starts at that merge. Application and test commit [b8414a0](https://github.com/theja-valmiki/connecto/commit/b8414a057ee33a230a4a7ec12391d7f3b9a15461) is under review in [PR #19](https://github.com/theja-valmiki/connecto/pull/19). Documentation follows separately. No production release, dependency changes, application ID changes or lockfile changes.

## Implementation

| Area        | Files and behavior                                                                                                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| COM 2       | ConsoleEntry.tsx routes to src/features/chat/Console.tsx. Text and code modes, per-device drafts, Ctrl+Enter, language selection, receipts, retry, search, filters and local exports.                                                   |
| COM 1       | primary-client/Home.tsx and chat/Messages.tsx display a read-only, scrollable transcript with text-only keyword highlighting, pause and resume. No composer or persistent history.                                                      |
| Transport   | src/services/chat.ts, presence.ts and lan.ts reuse the native session and existing WebRTC connection. Ordered delivery waits for matching acknowledgements and resumes unacknowledged items only for the same interrupted conversation. |
| Native      | src-tauri/src/commands/chat.rs, commands/mod.rs and lib.rs add role-checked SQLite operations and native Save dialogs. The additive chat_v1 migration leaves old data intact.                                                           |
| Diagnostics | crates/connection/src/management.rs, commands/metrics.rs, services/events.ts and diagnosticDetails.ts add finite event codes and shortened local identifiers.                                                                           |
| Tests       | tests/Chat.test.tsx covers message isolation, rendering, pause, retry, limits and reconnection. Native chat.rs tests persistence, export and deletion.                                                                                  |

See [architecture](CHAT_ARCHITECTURE.md) and [operator instructions](CHAT_USER_GUIDE.md).

## Evidence

- [Windows CI](https://github.com/theja-valmiki/connecto/actions/runs/52813956369) passed with 86 frontend and 58 Rust tests, formatting, TypeScript, lint, workspace check, Clippy and debug app build. Local typecheck, lint, frontend build, Rust formatting and 24 focused tests passed. Windows Application Control blocked local Rust build scripts with OS error 4551. No trust settings changed.
- The native archive_round_trip test wrote a real temporary SQLite file, rejected a duplicate, updated delivery status, reopened the database and checked content, device separation, session, username, date and type filters. It wrote and reread TXT, Markdown and JSON files and verified scoped deletion. The interactive Save dialog remains untested.
- Two local Edge contexts exchanged Unicode multiline text, Rust code and a third message after reconnect through real WebRTC channels. The viewer displayed all three in order and the sender received three acknowledgements. This check used local SDP exchange, synthetic identities and a test IPC storage adapter. It did not exercise two native LAN endpoints.
- COM 1 retains 200 messages in memory. Automatic recovery ends on intentional disconnect or process restart. History on COM 2 survives restart. Test paired devices, simultaneous media and routed networks before proceeding. See [Phase 15 readiness](PHASE_15_READINESS.md).

## Windows development artifacts

[Artifact-only workflow](https://github.com/theja-valmiki/connecto/actions/runs/52813955729) for b8414a0. The Phase 11 signing process uses the existing DualConnect Development key. The self-signed root is not publicly trusted. Windows warnings remain possible.

Local output directory `target/signed-development/1.0.0-rc.1-c9a967b822774aa2aed22d0992ceadb9/`. The installers contain the matching signed EXEs. The NSIS payload has a distinct Tauri bundle marker and SHA-256 569668581f976e07a2f84d5acbf9a69e8494c02b996fda1e5e97c4e2417cf95d. The MSI payload matches the standalone EXE. Each entry in SHA256SUMS.txt was checked. Signer thumbprint 5B55040FBA26061BD1B941844FBBF3E980742D3C. Authenticode reports UntrustedRoot and Windows status UnknownError without a timestamp. No certificate was installed.

| File                                 |    Bytes | SHA-256                                                          |
| ------------------------------------ | -------: | ---------------------------------------------------------------- |
| DualConnect-Development.cer          |     1048 | 052befb555cd5df8c884be938f5e6294789939116f0cddf1aaec7410de0b78a8 |
| dualconnect.exe                      | 14393104 | 1d5693f10c2e468f6c8689b64b0803ea06c2dba36b13ba2668bda858784aa29d |
| DualConnect_1.0.0-rc.1_x64-setup.exe |  5214664 | 83f045cefcedf550ecfa0a4c81b2b361984758ac9f8af344f5aecc802037c9d6 |
| DualConnect_1.0.0-rc.1_x64_en-US.msi |  7143424 | 0d06d4e173595396c657c18a4d510e5cbcc978088239e1bda6c55bba1ee8b015 |
| SHA256SUMS.txt                       |      386 | c7c434ed6397fb8d03a258c2759cfa6c91eed18c47e3a8a4ff5974aa5953c864 |
