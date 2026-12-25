# DualConnect design system

Use the existing MUI ThemeProvider and `src/themes/theme.ts` factory. The sole token source is `src/themes/tokens.ts`. Theme mode is resolved before rendering the shell.

| Token          | Light   | Dark    |
| -------------- | ------- | ------- |
| Background     | #F5F7FA | #0F172A |
| Surface        | #FFFFFF | #182233 |
| Primary        | #2563EB | #3B82F6 |
| Primary text   | #172033 | #F1F5F9 |
| Secondary text | #64748B | #94A3B8 |
| Border         | #DCE3EB | #334155 |
| Success        | #15803D | #22C55E |
| Warning        | #B45309 | #F59E0B |
| Error          | #DC2626 | #EF4444 |

Segoe UI falls back to system UI and sans-serif. Use the 8 px spacing scale and half steps of 4 px. Surfaces have 8 px corners and a subtle outline. Page headings use h5 styling on h1 elements. Section headings use subtitle styling on h2 elements. Use text alongside status color. Compact outlined fields, 34 px minimum button height and 150 ms sidebar transitions share the theme. Reduced motion suppresses transitions. The baseline supplies focus outlines and native color scheme. Menus and dialogs inherit the themed surfaces.

Import Button, IconButton, Tooltip, FormField and Divider through the common exports where convenient. They retain native MUI props including disabled and loading behavior. PageHeader, SectionHeader, AppCard, EmptyState, LoadingState, ErrorState, ConfirmationDialog and StatusBadge compose the remaining shared UI. Confirmation uses a labelled dialog with Cancel initially focused. StatusBar and NotificationContainer are layout slots without application logic.

The existing Zustand store reads only the appearance key `dualconnect.appearance`. Unknown or unavailable storage falls back to System. Writes use localStorage and retain in-memory state if persistence fails. The system media-query listener unregisters on unmount. The HTML color-scheme hint follows the OS before React loads. An explicit preference different from the OS can still show briefly during startup.

## Phase 2 delivery · 0.2.0

The console uses MUI cards, responsive grids and compact filters. Confirmation dialogs protect destructive metadata removal and active session exit. Simulations use text labels in addition to warning colors.
