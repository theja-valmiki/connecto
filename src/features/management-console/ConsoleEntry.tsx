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
  const theme = useTheme();
  return (
    <MainLayout resolvedTheme={theme.palette.mode}>
      <Routes>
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
    </MainLayout>
  );
}
