# Phase 2.2 design system and application shell

25 December 2026 • DualConnect 0.0.1 • Windows 11 x64

See [readiness](PHASE_2_3_READINESS.md), [performance](PHASE_2_2_PERFORMANCE_REPORT.md), [captures](UI_UX_DESIGN.md) and [tokens](DESIGN_SYSTEM.md).

## Implementation

- Updated index.html, src/App.tsx, src/layouts/MainLayout.tsx, src/features/dashboard/DevLandingPage.tsx, src/stores/useAppStore.ts and src/themes/{theme,tokens}.ts. Preserved lazy imports and diagnostic commands. Guarded in-flight diagnostic loads against duplicate mounts.
- Added src/components/{TitleBar,Sidebar,common}/index.tsx and src/layouts/{AppLayout,ClientLayout,ConsoleLayout,OnboardingLayout,ViewerLayout}.tsx. The five layouts share one native window. Existing placeholder routes remain available. Added tests/Shell.test.tsx without removing existing tests.
- Updated src-tauri/tauri.conf.json and src-tauri/capabilities/default.json. No version, dependency, native handler, workspace or installer target changes.
- Added the two Phase 2.2 reports, Phase 2.3 readiness, UI_UX_DESIGN and DESIGN_SYSTEM. Updated ARCHITECTURE, KNOWN_LIMITATIONS and PHASE_2_PROGRESS. Formatted the supplied prompt. Eight captures are linked above.

## Quality checks

| Command                                               | Exit | Wall seconds | Passed | Failed |
| ----------------------------------------------------- | ---: | -----------: | -----: | -----: |
| npm.cmd run typecheck                                 |    0 |         7.24 |      — |      — |
| npm.cmd run lint                                      |    0 |        11.92 |      — |      — |
| npm.cmd run format:check                              |    0 |         7.20 |      — |      — |
| npm.cmd run test:run                                  |    0 |        23.12 |     15 |      0 |
| npm.cmd run build                                     |    0 |         9.07 |      — |      — |
| cargo fmt --all -- --check                            |    0 |         0.66 |      — |      — |
| cargo check --workspace                               |    0 |        15.49 |      — |      — |
| cargo clippy --workspace --all-targets -- -D warnings |    0 |         5.51 |      — |      — |
| cargo test --workspace                                |    0 |        39.78 |     16 |      0 |
| npm.cmd run tauri:build                               |    0 |       246.79 |      — |      — |

An earlier typecheck rejected three direct MUI fontWeight props. Moving them into sx resolved the errors. Vitest reported jsdom startup cost for four environments. Isolation was retained. No final compiler or lint warnings observed. Four test files include the six original frontend tests. Rust covered all eleven workspace members.

## Windows checks

On the running release app at 125% scaling, the WebView measured 1100 × 720 logical pixels and 1536 × 816 maximized. The main content scroll width matched client width. Windows reported minimum tracking bounds of 1018 × 635 physical pixels including the 18 × 10 frame overhead, consistent with 800 × 500 logical content. Forced Win32 SetWindowPos bypassed normal tracking and produced a smaller viewport. This is a limitation of the automated resize test.

The title bar moved the window from (272,60) to (312,80). Top-edge Snap maximized to the work area. Button minimize, Win32 restore, maximize, restore, synthetic drag-region double-click, Close and a targeted Alt+F4 system key message were exercised. Close and Alt+F4 exited with code 0. The initial probe selected a tooltip wrapper. Retargeting the buttons resolved that test error. A separate inspection timeout was corrected for repeated interaction checks.

System, Light and Dark switched live. Light was restored after restarting, then System was reselected. Sidebar collapse and expansion were captured. The native app info returned release, system info returned x86_64, backend status reported heavyMediaInitialized false and ping echoed shell. Tests cover simulated errors, keyboard activation, accessible names, Escape, selected links and listener disposal.

## Security and repository

The main capability retains core:default with only window minimize, toggle-maximize, close and start-dragging added. The release CSP limits default sources to self, permits IPC, data images and inline styles for MUI and blocks objects, frames and base changes. Development additionally permits the local Vite WebSocket. Existing opener registration has no new grants. No shell or filesystem access was added. Ping length limits and diagnostic redaction remain follow-up work.

Fetched origin/main at 52797fc. It contained the MIT license for Boya Theja (2026). Retained that license and the configured Git identity. Saved the original index separately under refs/backup/pre-phase22-index. Foundation 46a9fa5 descends from the remote commit. Local develop and feature/phase-2-ui-ux branched from the foundation. The shell is a separate feature commit. No releases or installers were published.
