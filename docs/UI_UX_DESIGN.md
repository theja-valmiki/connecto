# Phase 2.2 desktop shell

The centered main window starts at 1100 × 720 logical pixels with an 800 × 500 minimum. One 40 px title bar stays above the scrollable content. Its logo uses the existing app icon. Role comes from app metadata. The optional connection label is supplied only when a real status exists.

The title strip uses Tauri's drag region for dragging and double-click. Window buttons are separate siblings. Resize events update the maximize icon from the actual native state. Each button has a tooltip, accessible name and keyboard action. Hovering Close uses the error palette.

The console groups Workspace and System links. Toggle the sidebar between 220 and 64 px. NavLink exposes the current page and the collapsed rail retains accessible labels and tooltips. Appearance controls stay in the sidebar. Narrow dashboards stack their cards. Scroll regions keep the title bar and status bar available.

Dashboard retains diagnostics and the module inventory. Media and Recordings reuse /viewer and /recording. Performance and Logs are placeholders. The existing onboarding and settings links remain accessible. /client is a layout preview with a return link. ViewerLayout and OnboardingLayout are reusable foundations for future route integration. No roles are assigned or stored.

## Actual Windows captures

[System](phase-2-2-system-theme.png) · [Light](phase-2-2-light-theme.png) · [Dark](phase-2-2-dark-theme.png) · [Expanded](phase-2-2-sidebar-expanded.png) · [Collapsed](phase-2-2-sidebar-collapsed.png) · [Client](phase-2-2-client-layout.png) · [Console](phase-2-2-console-layout.png) · [Maximized](phase-2-2-maximized-window.png)

Captured from the running release WebView at 125% scaling. The dark appearance and expanded sidebar captures show the same state. The images show application content, including custom controls, without the surrounding Windows desktop.

## Phase 2.3 first launch and settings

The first screen offers two radio cards without a default selection. Tab to a card and use Space or arrow keys to choose. Continue saves the choice. The client has no rail. The console restores its previous rail width. Both settings pages let the user save or cancel a device-name edit, switch appearance and open diagnostics. To change roles, choose the other role and confirm. Cancel leaves the current layout intact.

The following captures show live Windows release content in an isolated profile. The test environment used STUDIO-PC to avoid publishing the local hostname.

- [Onboarding](phase-2-3-onboarding.png), [COM 1 selected](phase-2-3-com1-selected.png), [COM 2 selected](phase-2-3-com2-selected.png)
- [Primary client](phase-2-3-com1-client.png), [Management console](phase-2-3-com2-console.png)
- [Settings](phase-2-3-device-settings.png), [Confirmation](phase-2-3-role-change-dialog.png)
- [Light](phase-2-3-light-theme.png), [Dark](phase-2-3-dark-theme.png)

## Phase 2 delivery · 0.2.0

Client controls stay visible during active sharing. Console routes separate overview, connection, media, recordings, performance, logs and settings. Viewer controls support keyboard operation and independent playback. [Client](phase-2-client.png) · [Console](phase-2-console.png) · [Media](phase-2-media.png).
