import { useLan } from "@services/lan";
import { management } from "@services/management";
import { library } from "@services/recordings";
import { AudioPlayback } from "@components/AudioControls";
import { useVideo, useOutgoing } from "@services/video";
import { useMedia, quality } from "@services/media";
import { Button, Stack, Box, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { AppCard, PageHeader, SectionHeader, StatusBadge } from "@components/common";
import { Duration } from "@components/SessionControls";
import { Preview } from "@components/Preview";
import { useAppStore } from "@stores/useAppStore";
import { useSession } from "@services/session";
export function Dashboard() {
  const video = useVideo(),
    outgoing = useOutgoing();
  const s = useSession(),
    device = useAppStore((v) => v.deviceName);
  const m = useMedia();
  const issue = useLan((s) => s.error);
  const phase = useLan((v) => v.phase);
  const lastContact = useLan((v) => v.lastContact);
  const sync = management((v) => v.sync);
  const connected = s.phase === "connected";
  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Session overview"
        description={device + " · Management Console · Secure WebSocket · Screen sharing"}
        actions={
          <StatusBadge
            label={connected ? "Connected" : phase}
            tone={connected ? "success" : "default"}
          />
        }
      />
      {issue && (
        <Typography role="alert" color="error">
          {issue}
        </Typography>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0,1.6fr) minmax(220px,1fr)",
          gap: 2,
          "@container (max-width:680px)": { gridTemplateColumns: "1fr" },
        }}
      >
        <AppCard>
          <Stack spacing={2}>
            <Stack direction="row" sx={{ justifyContent: "space-between" }}>
              <SectionHeader>{connected ? s.peer : "No connected device"}</SectionHeader>
              {connected && <Duration since={s.started} />}
            </Stack>
            {connected && (
              <Typography variant="body2">
                Last contact {lastContact ? new Date(lastContact).toLocaleTimeString() : "pending"}{" "}
                · Diagnostics {s.allowed.logs ? sync : "off"} · Monitoring{" "}
                {s.allowed.metrics ? "authorized" : "off"}
              </Typography>
            )}
            <Preview />
            <AudioPlayback />
            <Typography variant="body2">
              {video.status} · {video.stats || video.effective}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {m.profile} · {quality(m)} · {connected ? "TLS connected" : "No link"}
            </Typography>
            {connected ? (
              <Button
                variant="contained"
                disabled={!video.authorized}
                component={Link}
                to="/console/viewer"
              >
                Open viewer
              </Button>
            ) : (
              <Button variant="contained" component={Link} to="/console/connection">
                {phase === "Waiting for COM 1"
                  ? "View pairing and server controls"
                  : "Host or select a device"}
              </Button>
            )}
          </Stack>
        </AppCard>
        <AppCard>
          <Stack spacing={2}>
            <SectionHeader>Outgoing window</SectionHeader>
            <Typography>
              {outgoing.name || "No window selected"} · {outgoing.status}
            </Typography>
            <Button variant="outlined" component={Link} to="/console/media">
              Manage media
            </Button>
            <SectionHeader>Recording storage</SectionHeader>
            <Typography variant="body2" color="text.secondary">
              <RecordingSummary />
            </Typography>
            <Button component={Link} to="/console/recordings">
              Manage recordings
            </Button>
          </Stack>
        </AppCard>
      </Box>
    </Stack>
  );
}

function RecordingSummary() {
  const l = library();
  return (
    <>
      {l.screen || l.window ? "Recording" : "Idle"} · {l.items.length} entries ·{" "}
      {(l.items.reduce((sum, e) => sum + e.bytes, 0) / 1048576).toFixed(1)} MiB
    </>
  );
}
