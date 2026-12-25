import { lazy } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Button, Paper, Stack, Typography } from "@mui/material";
import Computer from "@mui/icons-material/ComputerOutlined";
import { ClientLayout } from "@layouts/ClientLayout";
import { StatusBadge } from "@components/StatusBadge";
import { ChangeRole } from "@features/settings/ChangeRole";
import { useAppStore } from "@stores/useAppStore";
const Settings = lazy(() =>
  import("@features/settings").then((m) => ({ default: m.SettingsPage })),
);
const Diagnostics = lazy(() => import("@features/dashboard/Diagnostics"));
function Home() {
  const device = useAppStore((s) => s.deviceName);
  return (
    <Paper sx={{ p: 4, maxWidth: 510, width: "100%" }}>
      <Stack spacing={2} sx={{ alignItems: "center", textAlign: "center" }}>
        <Computer color="primary" sx={{ fontSize: 44 }} />
        <Typography variant="overline">DualConnect · COM 1</Typography>
        <Typography component="h1" variant="h5" sx={{ overflowWrap: "anywhere", maxWidth: "100%" }}>
          {device}
        </Typography>
        <StatusBadge tone="default" label="Disconnected" />
        <Typography color="text.secondary">Connection setup is not available yet.</Typography>
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ flexWrap: "wrap", justifyContent: "center" }}
        >
          <Button component={Link} variant="contained" to="/client/settings">
            Settings
          </Button>
          <ChangeRole role="COM1" />
        </Stack>
      </Stack>
    </Paper>
  );
}
export default function ClientEntry() {
  return (
    <ClientLayout>
      <Routes>
        <Route index element={<Home />} />
        <Route path="settings" element={<Settings role="COM1" />} />
        <Route path="diagnostics" element={<Diagnostics home="/client" />} />
        <Route path="*" element={<Navigate replace to="/client" />} />
      </Routes>
    </ClientLayout>
  );
}
