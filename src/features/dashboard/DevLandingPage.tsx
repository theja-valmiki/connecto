import { version } from "../../../package.json";
import { memo, useEffect } from "react";
import { PageHeader, SectionHeader } from "@components/common";
import Apps from "@mui/icons-material/Apps";
import Computer from "@mui/icons-material/ComputerOutlined";
import Terminal from "@mui/icons-material/Terminal";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SendIcon from "@mui/icons-material/Send";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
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
      <SectionHeader>Module inventory</SectionHeader>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Media modules stay inactive until needed.
      </Typography>
      <Divider sx={{ mb: 1.5 }} />
      {modules ? (
        <Table
          size="small"
          sx={{
            "& th": { fontSize: 12, color: "text.secondary", fontWeight: 600 },
            "& td, & th": { px: 1, py: 1, fontSize: 13, overflowWrap: "anywhere" },
            "& code": { fontSize: 12 },
            "& tr:last-child td": { borderBottom: 0 },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>Module</TableCell>
              <TableCell>State</TableCell>
              <TableCell>Media</TableCell>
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
                    label={mod.state === "ready" ? "Ready" : "Lazy"}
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
    if (!useAppStore.getState().isLoadingDiagnostics) void loadDiagnostics();
  }, [loadDiagnostics]);

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Dashboard"
        description="Local application and backend diagnostics"
        actions={
          <Stack
            direction="row"
            useFlexGap
            sx={{ gap: 1, flexWrap: "wrap", "& button": { fontSize: 13, px: 1.5 } }}
          >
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
            {import.meta.env.DEV && (
              <Button
                variant="outlined"
                color="warning"
                startIcon={<ErrorOutlineOutlinedIcon />}
                disabled={isPinging}
                onClick={() => void pingBackend("__simulate_error__")}
              >
                Test Error State
              </Button>
            )}
          </Stack>
        }
      />

      {diagnosticsError && (
        <Alert severity="error">
          <strong>[{diagnosticsError.code}]</strong>{" "}
          {diagnosticsError.code === "IPC_UNAVAILABLE"
            ? "Native diagnostics unavailable."
            : diagnosticsError.message}{" "}
          (source: {diagnosticsError.sourceModule})
        </Alert>
      )}

      {pingError && (
        <Alert severity="warning" onClose={clearPingError}>
          <strong>IPC Error [{pingError.code}]</strong>:{" "}
          {pingError.code === "IPC_UNAVAILABLE" ? "Backend ping unavailable." : pingError.message}{" "}
          (source: {pingError.sourceModule})
        </Alert>
      )}

      {lastPing && (
        <Alert severity="success">
          Backend ping succeeded: echo=<code>{lastPing.echo}</code>, backend uptime=
          {formatUptime(lastPing.backendUptimeMs)}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3,minmax(0,1fr))",
          gap: 1.5,
          "@container (max-width: 710px)": { gridTemplateColumns: "1fr" },
          "& > div": { overflowWrap: "anywhere", fontSize: 13 },
          "& .MuiTypography-body2": { fontSize: 13, color: "text.secondary" },
          "& .MuiTypography-subtitle2": {
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 1.5,
            fontWeight: 600,
            color: "text.primary",
          },
          "& svg": { color: "primary.main" },
        }}
      >
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            <Apps fontSize="small" /> Application
          </Typography>
          <Stack spacing={1}>
            <Typography variant="h6">{appInfo?.name ?? "DualConnect"}</Typography>
            <Typography variant="body2">Version: {appInfo?.version ?? version}</Typography>
            <Typography variant="body2">
              Identifier: {appInfo?.identifier ?? "com.dualconnect.desktop"}
            </Typography>
            <Typography variant="body2">
              Current Theme: {resolvedTheme} (pref: {themePreference})
            </Typography>
          </Stack>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            <Computer fontSize="small" /> System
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

        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            <Terminal fontSize="small" /> Native backend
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
            <Typography variant="body2">React + TypeScript + MUI + Zustand + Tauri 2</Typography>
          </Stack>
        </Paper>
      </Box>

      <ModuleInventoryCard modules={backendStatus?.modules} />
    </Stack>
  );
}
