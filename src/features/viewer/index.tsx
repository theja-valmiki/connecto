import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Stack,
  Switch,
  FormControlLabel,
  Slider,
  Typography,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
} from "@mui/material";
import { PageHeader, AppCard, SectionHeader } from "@components/common";
import { Permissions, Choice, StreamControl } from "@components/SessionControls";
import { Preview } from "@components/Preview";
import { useSession } from "@services/session";
import { useMedia, profiles, quality, profilePatch, unavailable } from "@services/media";
export function ViewerPage() {
  const s = useSession(),
    m = useMedia(),
    patch = useMedia.setState;
  const [peer, show] = useState(false);
  const connected = s.active.screen || s.active.window;
  return (
    <Stack spacing={2}>
      <PageHeader
        title="Media"
        description="Simulation mode · Local playback and outgoing window"
        actions={
          <Button
            variant="contained"
            component={Link}
            to="/console/viewer"
            disabled={!s.active.screen}
          >
            Open viewer
          </Button>
        }
      />
      {!connected && (
        <Alert severity="info">
          Media transport is unavailable. Manage LAN permissions in Connection.
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(290px,100%),1fr))",
          gap: 2,
        }}
      >
        <AppCard>
          <Stack spacing={2}>
            <SectionHeader>Incoming screen</SectionHeader>
            <Preview />
            <Button variant="outlined" disabled={!connected} onClick={() => show(true)}>
              Simulate COM 1 response
            </Button>
            <Typography>Audio · {s.active.audio ? s.audioSource : "Unavailable"}</Typography>
            <Slider
              aria-label="Playback volume"
              disabled={!s.active.audio}
              value={m.volume}
              onChange={(_, v) => patch({ volume: Number(v) })}
            />
            <Button disabled={!s.active.audio} onClick={() => patch({ muted: !m.muted })}>
              {m.muted ? "Unmute" : "Mute"} · {m.volume}%
            </Button>
          </Stack>
        </AppCard>
        <AppCard>
          <Stack spacing={2}>
            <SectionHeader>Outgoing window</SectionHeader>
            <Preview incoming={false} />
            {connected && (
              <>
                <Choice
                  label="Application window"
                  value={s.windowSource}
                  options={["", "Presentation", "Design review", "Whiteboard"]}
                  onChange={(v) => s.select("window", v)}
                />
                <StreamControl channel="window" label="Share selected window" />
                <FormControlLabel
                  label="Allow recording this window on COM 2, even after viewer closes"
                  control={
                    <Switch
                      disabled={!s.allowed.window}
                      checked={s.allowed.windowRecord}
                      onChange={(e) => s.grant("windowRecord", e.target.checked)}
                    />
                  }
                />
              </>
            )}
            <Typography variant="body2">View only. No keyboard or mouse input is sent.</Typography>
          </Stack>
        </AppCard>
      </Box>
      <AppCard>
        <Stack spacing={2}>
          <SectionHeader>Live quality</SectionHeader>
          <Stack direction="row" spacing={1}>
            <Choice
              label="Profile"
              value={m.profile}
              options={Object.keys(profiles)}
              onChange={(v) => patch(profilePatch(v as keyof typeof profiles))}
            />
            <Choice
              label="Resolution"
              value={m.resolution}
              options={["720p", "1080p", "1440p", "Original"]}
              onChange={(resolution) => patch({ resolution })}
            />
            <Choice
              label="FPS"
              value={String(m.fps)}
              options={["15", "30", "60"]}
              onChange={(v) => patch({ fps: Number(v) })}
            />
          </Stack>
          <Typography>
            Requested {m.resolution} / {m.fps} FPS · Effective {quality(m)}
          </Typography>
          <Stack direction="row" sx={{ flexWrap: "wrap" }}>
            {(["adaptive", "weak", "encoderFailed"] as const).map((k, i) => (
              <FormControlLabel
                key={k}
                label={["Adaptive quality", "Simulate weak link", "Simulate encoder failure"][i]}
                control={
                  <Switch checked={m[k]} onChange={(e) => patch({ [k]: e.target.checked })} />
                }
              />
            ))}
          </Stack>
          {m.encoderFailed && (
            <Alert severity="warning">
              {m.fallback
                ? "Simulated software encoder fallback"
                : "Encoder unavailable. Clear failure to retry."}
            </Alert>
          )}
          <Stack direction="row" sx={{ flexWrap: "wrap" }}>
            {(["screen", "audio", "window"] as const).map((c) => (
              <Button key={c} disabled={!s.active[c]} onClick={() => unavailable(c)}>
                Simulate {c} loss
              </Button>
            ))}
          </Stack>
        </Stack>
      </AppCard>
      <Dialog open={peer && connected} onClose={() => show(false)}>
        <DialogTitle>Demo peer · COM 1</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Role-play local authorization on a fictional primary device. This does not grant access
            to any computer.
          </Alert>
          <Permissions />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => show(false)}>Done</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
