import { NetworkActions, Trust } from "@features/connection/NetworkActions";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Alert, Stack, Button, Paper, Typography, Divider } from "@mui/material";
import Computer from "@mui/icons-material/ComputerOutlined";
import { ConfirmationDialog, StatusBadge } from "@components/common";
import { Duration, Permissions } from "@components/SessionControls";
import { useAppStore } from "@stores/useAppStore";
import { useSession } from "@services/session";
import { ChangeRole } from "@features/settings/ChangeRole";
export default function Home() {
  const s = useSession(),
    name = useAppStore((v) => v.deviceName);
  useEffect(() => {
    if (!s.expires) return;
    const id = setTimeout(s.expire, Math.max(0, s.expires - Date.now()));
    return () => clearTimeout(id);
  }, [s.expires, s.expire]);
  return (
    <Paper sx={{ p: 3, width: "100%", maxWidth: 570 }}>
      <Stack spacing={2} sx={{ textAlign: "center", alignItems: "center" }}>
        <Computer color="primary" sx={{ fontSize: 40 }} />
        <Typography variant="h5" component="h1">
          Primary Client
        </Typography>
        <Typography sx={{ overflowWrap: "anywhere", maxWidth: "100%" }}>{name} · COM 1</Typography>
        <StatusBadge
          tone={s.phase === "connected" ? "success" : "default"}
          label={
            s.phase === "disconnected"
              ? "Disconnected"
              : s.phase === "connected"
                ? "Connected to " + s.peer
                : s.phase === "waiting"
                  ? "Waiting for companion"
                  : s.phase
          }
        />
        {s.error && <Alert severity="warning">{s.error.message}</Alert>}
        {["disconnected", "failed"].includes(s.phase) && (
          <>
            <Button size="large" variant="contained" onClick={s.create}>
              Create Session
            </Button>
            <Typography variant="body2" color="text.secondary">
              Connect a companion device to preview local permissions.
            </Typography>
          </>
        )}
        {(s.phase === "waiting" || s.phase === "approval") && (
          <>
            <Typography variant="h4" sx={{ letterSpacing: 8, fontFamily: "monospace" }}>
              {s.code}
            </Typography>
            <Typography>
              Code expires in <Duration until={s.expires} />
            </Typography>
            <Button variant="contained" onClick={() => s.request(s.code)}>
              Simulate pairing request
            </Button>
            <Stack direction="row">
              <Button onClick={s.create}>New code</Button>
              <Button onClick={s.disconnect}>Cancel</Button>
            </Stack>
            <ConfirmationDialog
              title="Pair with Companion PC?"
              open={s.phase === "approval"}
              onCancel={s.reject}
              onConfirm={s.approve}
            >
              This simulated pairing does not grant screen, audio or recording permission. Cancel to
              reject.
            </ConfirmationDialog>
          </>
        )}
        {s.phase === "connected" && (
          <>
            <Permissions />
            <NetworkActions />
            <Button
              onClick={() => {
                s.stop("audio");
                s.stop("screen");
              }}
            >
              Stop all sharing
            </Button>
            <Button
              onClick={() => {
                s.select("window", "Demo window");
                s.grant("window", true);
                s.start("window");
              }}
            >
              Simulate incoming window
            </Button>
            <Button disabled={!s.active.window} component={Link} to="/client/viewer">
              Open COM 2 viewer
            </Button>
          </>
        )}
        <Trust />
        <Divider flexItem />
        <Stack direction="row">
          <Button component={Link} to="/client/settings">
            Settings
          </Button>
          <ChangeRole role="COM1" />
        </Stack>
        <Typography variant="caption" color="text.secondary">
          Local device ready · Simulation mode
        </Typography>
      </Stack>
    </Paper>
  );
}
