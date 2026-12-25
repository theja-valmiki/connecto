# Phase 2.3 role lifecycle

One executable and one main WebView host both roles. The title bar, appearance provider, error boundary and preferences are shared. The first application request loads preferences. Missing device names trigger a separate display-name lookup. While pending, the route area renders a loading indicator. A storage failure offers Retry. A role cannot be inferred from the URL.

| Saved state | Home        | Additional routes                                                       |
| ----------- | ----------- | ----------------------------------------------------------------------- |
| Incomplete  | /onboarding | None                                                                    |
| COM1        | /client     | settings, diagnostics                                                   |
| COM2        | /console    | connection, media, recordings, performance, logs, settings, diagnostics |

Each additional path is relative to the selected home. The root mounts just one eligible route tree. Other roles, stale paths and unknown URLs redirect to the active home with history replacement. These checks guide navigation. Future native operations must independently enforce authorization.

The client uses ClientLayout and has no navigation sidebar. The console uses MainLayout and ConsoleLayout. Both role entries, onboarding, diagnostics and settings use dynamic imports. Only the console imports the management feature routes. Shared vendor bundles include MUI and icons. Once visited, a JavaScript module may remain in WebView cache even after React unmounts its layout.

Settings offers the other role and requests confirmation. A successful write changes the store, resets transient diagnostics and changes the Suspense key. This disposes the old layout and role-specific React effects before the next layout becomes active. The shared title bar resize and system appearance listeners survive role changes and unsubscribe on final unmount. The store's changeDeviceRole action is the future checkpoint for active sessions. There is no network, recording, session termination or media engine in this step.

The original native app-info response still uses unassigned, primary and companion. Rust maps validated preferences into that diagnostic contract. The inventory describes module readiness, not permission to share or record.

## Phase 2 delivery · 0.2.0

COM 1 controls local grants. COM 2 manages simulated streams and stores metadata. Pairing alone enables no source. Native storage and metrics commands check the main window and companion role.
