# DualConnect Phase 2 implementation plan

Only step 2.1 is active. Each later step requires approval. Keep both roles in one installer and preserve the typed IPC boundary and the Cargo workspace.

| Step | Development area                            | Scope and acceptance criteria                                                                                                                                   |
| ---- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1  | Existing project validation                 | Verify quality, native diagnostics, release artifacts, shutdown and idle budgets. Resolve Git and licensing prerequisites and record approval of any exception. |
| 2.2  | Design system and application shell         | Reuse MainLayout, theme tokens, ErrorBoundary and StatusBadge. Test keyboard navigation, resizing and all three themes without adding device control.           |
| 2.3  | Onboarding and role-based initialization    | Choose COM 1 or COM 2 locally. Verify unassigned, restart and recovery paths without starting media.                                                            |
| 2.4  | COM 1 lightweight client                    | Show authorization, sharing state and an accessible stop action. Verify refusal and cancellation with fixtures.                                                 |
| 2.5  | COM 2 management console                    | Present sessions, permissions and media state. Test empty and error states and prevent actions outside granted permissions.                                     |
| 2.6  | Connection and session management           | Validate authorized LAN pairing, timeout, disconnect and revocation. Reject unauthorized sessions.                                                              |
| 2.7  | Viewer and media management                 | Verify view-only playback, visible sharing state, explicit permission and immediate stop. Confirm idle resources are released.                                  |
| 2.8  | Automatic recording and storage             | Require authorization and visible recording state. Verify stop, storage limits and recovery from write failures.                                                |
| 2.9  | Performance monitoring and centralized logs | Verify role-scoped metrics, redaction and bounded retention against known session events.                                                                       |
| 2.10 | Settings, notifications and recovery        | Validate settings persistence, reset and interruption handling without silently restoring sharing.                                                              |
| 2.11 | Testing and performance optimization        | Exercise both roles on Windows 10 and 11 x64. Compare repeatable startup and resource samples to approved budgets.                                              |
| 2.12 | Release build and documentation             | Verify signed packages, approved install and uninstall tests, checksums, release notes and reproducible build instructions.                                     |

Keep route modules under `src/features`, preference and diagnostic state in Zustand, and command contracts in `src/types/ipc.ts` and the Tauri service. Validate native input in Rust. Preserve lazy routes and avoid background work before authorization.
