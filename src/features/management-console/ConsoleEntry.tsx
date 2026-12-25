import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { MainLayout } from "@layouts/MainLayout";
import { EmptyState, PageHeader, StatusBadge } from "@components/common";
import { useAppStore } from "@stores/useAppStore";
const Diagnostics = lazy(() => import("@features/dashboard/Diagnostics"));
const Connection = lazy(() =>
  import("@features/connection").then((m) => ({ default: m.ConnectionPage })),
);
const Media = lazy(() => import("@features/viewer").then((m) => ({ default: m.ViewerPage })));
const Recordings = lazy(() =>
  import("@features/recording").then((m) => ({ default: m.RecordingPage })),
);
const Settings = lazy(() =>
  import("@features/settings").then((m) => ({ default: m.SettingsPage })),
);
function Home() {
  const name = useAppStore((s) => s.deviceName);
  return (
    <Stack spacing={2} sx={{ overflowWrap: "anywhere" }}>
      <Typography variant="overline">DualConnect · COM 2</Typography>
      <PageHeader
        title="Management Console"
        description={name}
        actions={<StatusBadge label="Disconnected" tone="default" />}
      />
      <EmptyState
        title="No connected devices"
        message="Session management and monitoring are not available yet."
      />
    </Stack>
  );
}
export default function ConsoleEntry() {
  const theme = useTheme();
  return (
    <MainLayout resolvedTheme={theme.palette.mode}>
      <Routes>
        <Route index element={<Home />} />
        <Route path="settings" element={<Settings role="COM2" />} />
        <Route path="diagnostics" element={<Diagnostics home="/console" />} />
        <Route path="connection" element={<Connection />} />
        <Route path="media" element={<Media />} />
        <Route path="recordings" element={<Recordings />} />
        <Route
          path="performance"
          element={
            <EmptyState
              title="Performance"
              message="Performance monitoring is not available yet."
            />
          }
        />
        <Route
          path="logs"
          element={<EmptyState title="Logs" message="Centralized logs are not available yet." />}
        />
        <Route path="*" element={<Navigate replace to="/console" />} />
      </Routes>
    </MainLayout>
  );
}
