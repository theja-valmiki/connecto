import { memo, useEffect } from "react";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SendIcon from "@mui/icons-material/Send";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { StatusBadge } from "@components/StatusBadge";
import { useAppStore } from "@stores/useAppStore";
import type { ResolvedThemeMode } from "@themes/theme";
import { formatUptime } from "@utils/format";

interface DevLandingPageProps {
  resolvedTheme: ResolvedThemeMode;
}

import type { BackendStatusResponse } from "../../types/ipc";

interface ModuleInventoryCardProps {
  modules: BackendStatusResponse["modules"] | undefined;
}

const ModuleInventoryCard = memo(function ModuleInventoryCard({
  modules,
}: ModuleInventoryCardProps) {
  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography variant="h6" gutterBottom>
        Modular Monolith Crate Inventory
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Heavy media modules remain uninitialized at startup and load lazily only when future PoCs
        activate them.
      </Typography>
      <Divider sx={{ mb: 1.5 }} />
      {modules ? (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Module</TableCell>
              <TableCell>State</TableCell>
              <TableCell>Heavy Media</TableCell>
              <TableCell>Responsibility</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {modules.map((mod) => (
              <TableRow key={mod.name}>
                <TableCell>
                  <code>{mod.name}</code>
                </TableCell>
                <TableCell>
                  <StatusBadge
                    label={mod.state === "ready" ? "Ready" : "Lazy (Uninitialized)"}
                    tone={mod.state === "ready" ? "success" : "default"}
                  />
                </TableCell>
                <TableCell>{mod.heavyMedia ? "Yes" : "No"}</TableCell>
                <TableCell>{mod.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Typography variant="body2" color="text.secondary">
          Module inventory will populate once the Tauri backend responds.
        </Typography>
      )}
    </Paper>
  );
});

export function DevLandingPage({ resolvedTheme }: DevLandingPageProps) {
  const themePreference = useAppStore((state) => state.themePreference);
  const appInfo = useAppStore((state) => state.appInfo);
  const systemInfo = useAppStore((state) => state.systemInfo);
  const backendStatus = useAppStore((state) => state.backendStatus);
  const lastPing = useAppStore((state) => state.lastPing);
  const isLoadingDiagnostics = useAppStore((state) => state.isLoadingDiagnostics);
  const isPinging = useAppStore((state) => state.isPinging);
  const diagnosticsError = useAppStore((state) => state.diagnosticsError);
  const pingError = useAppStore((state) => state.pingError);
  const loadDiagnostics = useAppStore((state) => state.loadDiagnostics);
  const pingBackend = useAppStore((state) => state.pingBackend);
  const clearPingError = useAppStore((state) => state.clearPingError);

  useEffect(() => {
    void loadDiagnostics();
  }, [loadDiagnostics]);

  return (
    <Stack spacing={3}>
      <Paper sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
          }}
        >
          <Box>
            <Typography variant="h5" gutterBottom>
              {appInfo?.name ?? "DualConnect"} — Development Foundation
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Phase 1 modular monolith baseline & React-to-Rust Tauri 2 IPC proof of concept.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
            <Button
              variant="outlined"
              startIcon={isLoadingDiagnostics ? <CircularProgress size={16} /> : <RefreshIcon />}
              disabled={isLoadingDiagnostics}
              onClick={() => void loadDiagnostics()}
            >
              Refresh Backend
            </Button>
            <Button
              variant="contained"
              startIcon={isPinging ? <CircularProgress size={16} /> : <SendIcon />}
              disabled={isPinging}
              onClick={() => void pingBackend("hello-from-react")}
            >
              Ping Rust Backend
            </Button>
            <Button
              variant="outlined"
              color="warning"
              startIcon={<ErrorOutlineOutlinedIcon />}
              disabled={isPinging}
              onClick={() => void pingBackend("__simulate_error__")}
            >
              Test Error State
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {diagnosticsError && (
        <Alert severity="error">
          <strong>[{diagnosticsError.code}]</strong> {diagnosticsError.message} (source:{" "}
          {diagnosticsError.sourceModule})
        </Alert>
      )}

      {pingError && (
        <Alert severity="warning" onClose={clearPingError}>
          <strong>IPC Error [{pingError.code}]</strong>: {pingError.message} (source:{" "}
          {pingError.sourceModule})
        </Alert>
      )}

      {lastPing && (
        <Alert severity="success">
          Backend ping succeeded: echo=<code>{lastPing.echo}</code>, backend uptime=
          {formatUptime(lastPing.backendUptimeMs)}
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, height: "100%" }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Application
            </Typography>
            <Stack spacing={1}>
              <Typography variant="h6">{appInfo?.name ?? "DualConnect"}</Typography>
              <Typography variant="body2">Version: {appInfo?.version ?? "0.0.1"}</Typography>
              <Typography variant="body2">
                Identifier: {appInfo?.identifier ?? "com.dualconnect.desktop"}
              </Typography>
              <Typography variant="body2">
                Current Theme: {resolvedTheme} (pref: {themePreference})
              </Typography>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, height: "100%" }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Operating System & Host
            </Typography>
            {isLoadingDiagnostics && !systemInfo ? (
              <CircularProgress size={24} />
            ) : systemInfo ? (
              <Stack spacing={1}>
                <Typography variant="h6">
                  {systemInfo.snapshot.os} ({systemInfo.snapshot.arch})
                </Typography>
                <Typography variant="body2">
                  Family: {systemInfo.snapshot.osFamily} ({systemInfo.snapshot.pointerWidthBits}
                  -bit)
                </Typography>
                <Typography variant="body2">
                  Logical CPUs: {systemInfo.snapshot.logicalCpus}
                </Typography>
                <Typography variant="body2">
                  Windows Native Target: {systemInfo.isWindows ? "Yes" : "No"}
                </Typography>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Waiting for Rust backend response.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 2.5, height: "100%" }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Native Backend & Environment
            </Typography>
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Typography variant="h6">
                  {backendStatus ? backendStatus.status.toUpperCase() : "UNCONNECTED"}
                </Typography>
                <StatusBadge
                  label={backendStatus ? "IPC Ready" : "No Native IPC"}
                  tone={backendStatus ? "success" : "warning"}
                />
              </Stack>
              <Typography variant="body2">
                Uptime: {backendStatus ? formatUptime(backendStatus.uptimeMs) : "N/A"}
              </Typography>
              <Typography variant="body2">
                Heavy Media Initialized:{" "}
                {backendStatus ? String(backendStatus.heavyMediaInitialized) : "unknown"}
              </Typography>
              <Typography variant="body2">
                Dev Environment: React + TypeScript + MUI + Zustand + Tauri 2
              </Typography>
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      <ModuleInventoryCard modules={backendStatus?.modules} />
    </Stack>
  );
}
