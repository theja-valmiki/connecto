import { Link } from "react-router-dom";
import { Paper, Stack, Button, Typography } from "@mui/material";
import { LanPanel } from "@features/connection";
import { Trust } from "@features/connection/NetworkActions";
import { useAppStore } from "@stores/useAppStore";
import { ChangeRole } from "@features/settings/ChangeRole";
export default function Home() {
  const name = useAppStore((s) => s.deviceName);
  return (
    <Paper sx={{ p: 3, width: "100%", maxWidth: 570, maxHeight: "100%", overflow: "auto" }}>
      <Stack spacing={2} sx={{ textAlign: "center" }}>
        <Typography variant="h5" component="h1">
          Primary Client
        </Typography>
        <Typography>{name} · COM 1</Typography>
        <LanPanel primary />
        <Trust />
        <Stack direction="row">
          <Button component={Link} to="/client/settings">
            Settings
          </Button>
          <ChangeRole role="COM1" />
        </Stack>
      </Stack>
    </Paper>
  );
}
