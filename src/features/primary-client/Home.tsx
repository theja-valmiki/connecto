import { Link } from "react-router-dom";
import { Paper, Stack, IconButton, Tooltip, Typography } from "@mui/material";
import Settings from "@mui/icons-material/SettingsOutlined";
import { LanPanel } from "@features/connection";
import { useAppStore } from "@stores/useAppStore";
import { useLan } from "@services/lan";
export default function Home() {
  const name = useAppStore((s) => s.deviceName);
  const { phase, error } = useLan();
  const connected = phase === "Connected";
  return (
    <Paper sx={{ p: 3, width: "100%", maxWidth: 570, maxHeight: "100%", overflow: "auto" }}>
      <Stack spacing={2} sx={{ textAlign: "center" }}>
        <Typography variant="overline">{name} · COM 1</Typography>
        <Typography variant="h5" component="h1">
          {connected
            ? "Chat & Suggestions"
            : phase === "Disconnected"
              ? "Waiting for connection"
              : phase}
        </Typography>
        {connected && (
          <Typography color="text.secondary">
            No suggestions yet. Messages will appear here in read-only mode.
          </Typography>
        )}
        <LanPanel primary />
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "flex-end" }}
          spacing={1}
        >
          <Tooltip title="Settings">
            <IconButton component={Link} to="/client/settings" aria-label="Settings">
              <Settings />
            </IconButton>
          </Tooltip>
          <Typography
            role="status"
            color={connected ? "success.main" : error ? "error.main" : "text.secondary"}
          >
            <span aria-hidden>● </span>
            {phase}
          </Typography>
        </Stack>
      </Stack>
    </Paper>
  );
}
