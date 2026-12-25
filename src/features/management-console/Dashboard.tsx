import { library } from "@services/recordings";
import { useMedia, quality } from "@services/media";
import { Button, Stack, Box, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { AppCard, PageHeader, SectionHeader, StatusBadge } from "@components/common";
import { Duration } from "@components/SessionControls";
import { Preview } from "@components/Preview";
import { useAppStore } from "@stores/useAppStore";
import { useSession } from "@services/session";
export function Dashboard() {
  const running = library((x) => x.items.some((e) => e.status === "Recording"));
  const s = useSession(),
    device = useAppStore((v) => v.deviceName);
  const m = useMedia();
  const connected = s.phase === "connected";
  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Session overview"
        description={device + " · Management Console · LAN control · Media unavailable"}
        actions={
          <StatusBadge
            label={connected ? "Connected" : s.phase === "disconnected" ? "Disconnected" : s.phase}
            tone={connected ? "success" : "default"}
          />
        }
      />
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
            <Preview />
            <Typography variant="body2">
              Audio · {s.active.audio ? "Active ▂▄▆▃" : "Off"} · Recording ·{" "}
              {running ? "Recording" : "Off"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {m.profile} · {quality(m)} · {connected ? "TLS connected" : "No link"}
            </Typography>
            {connected ? (
              <Button
                variant="contained"
                disabled={!s.active.screen}
                component={Link}
                to="/console/viewer"
              >
                Open viewer
              </Button>
            ) : (
              <Button variant="contained" component={Link} to="/console/connection">
                Find a primary device
              </Button>
            )}
          </Stack>
        </AppCard>
        <AppCard>
          <Stack spacing={2}>
            <SectionHeader>Outgoing window</SectionHeader>
            <Preview incoming={false} />
            <Button variant="outlined" component={Link} to="/console/media">
              Manage media
            </Button>
            <SectionHeader>Recording storage</SectionHeader>
            <Typography variant="body2" color="text.secondary">
              Check storage before recording.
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
