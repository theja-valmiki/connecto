import { useLan } from "@services/lan";
import { Typography } from "@mui/material";
import { useEffect } from "react";
import { useAppStore } from "@stores/useAppStore";
import { resumeLocal } from "@services/lan";
import { AppCard, PageHeader } from "@components/common";
import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import { MainLayout } from "@layouts/MainLayout";
const Logs = lazy(() => import("../monitor/Logs"));
const Performance = lazy(() => import("../monitor/Performance"));
import { Dashboard } from "./Dashboard";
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
export default function ConsoleEntry() {
  useEffect(() => {
    void resumeLocal(false, useAppStore.getState().deviceName);
  }, []);
  const phase = useLan((s) => s.phase);
  const theme = useTheme();
  return (
    <MainLayout resolvedTheme={theme.palette.mode}>
      <Routes>
        <Route
          path="chat"
          element={
            <AppCard>
              <PageHeader
                title="Chat & Suggestions"
                description="Messaging is planned for Phase 14. No messages can be sent yet."
              />
            </AppCard>
          }
        />
        <Route index element={<Dashboard />} />
        <Route path="settings" element={<Settings role="COM2" />} />
        <Route path="diagnostics" element={<Diagnostics home="/console" />} />
        <Route path="connection" element={<Connection />} />
        <Route path="media" element={<Media />} />
        <Route path="recordings" element={<Recordings />} />
        <Route path="performance" element={<Performance />} />
        <Route path="logs" element={<Logs />} />
        <Route path="*" element={<Navigate replace to="/console" />} />
      </Routes>
      <Typography
        role="status"
        variant="caption"
        sx={{
          position: "fixed",
          bottom: 4,
          right: 12,
          pointerEvents: "none",
          bgcolor: "background.paper",
          px: 1,
          color: phase === "Connected" ? "success.main" : "text.secondary",
        }}
      >
        ● {phase}
      </Typography>
    </MainLayout>
  );
}
