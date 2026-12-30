import { resolutions } from "@services/options";
import { RecordingControls } from "@components/RecordingControls";
import { AudioPlayback } from "@components/AudioControls";
import { Link } from "react-router-dom";
import { Button, Stack, Switch, FormControlLabel, Typography } from "@mui/material";
import { PageHeader, AppCard, SectionHeader } from "@components/common";
import { Choice } from "@components/SessionControls";
import { Preview } from "@components/Preview";
import { useMedia, profiles, profilePatch, type Media } from "@services/media";
import { WindowShare } from "./WindowShare";
import {
  requested,
  sendSignal,
  useVideo,
  useOutgoing,
  useWindowQuality,
  callVideo,
} from "@services/video";
export function ViewerPage() {
  const video = useVideo(),
    outgoing = useOutgoing();
  return (
    <Stack spacing={2}>
      <PageHeader
        title="Media"
        description="Encrypted WebRTC · View-only video"
        actions={
          <Button
            variant="contained"
            component={Link}
            to="/console/viewer"
            disabled={!video.authorized}
          >
            Open viewer
          </Button>
        }
      />
      <AppCard>
        <Stack spacing={1}>
          <SectionHeader>COM 1 · {video.status}</SectionHeader>
          <Preview />
          <AudioPlayback />
          <Typography>{video.stats || "Waiting for playback measurements"}</Typography>
        </Stack>
      </AppCard>
      <AppCard>
        <QualityPanel outgoing={false} />
      </AppCard>
      <AppCard>
        <Stack spacing={2}>
          <SectionHeader>Outgoing application window</SectionHeader>
          <WindowShare />
          <RecordingControls />
          <QualityPanel outgoing />
          <Typography>
            Combined video target · {((video.rate + outgoing.rate) / 1e6).toFixed(2)} Mbps
          </Typography>
          <Typography variant="caption">
            Keep the incoming viewer outside the shared source to avoid a repeating picture.
          </Typography>
        </Stack>
      </AppCard>
    </Stack>
  );
}
function QualityPanel({ outgoing }: { outgoing: boolean }) {
  const incoming = useVideo(),
    local = useOutgoing(),
    screenQuality = useMedia(),
    windowQuality = useWindowQuality();
  const video = outgoing ? local : incoming,
    m = outgoing ? windowQuality : screenQuality;
  function patch(value: Partial<Media>) {
    const store = outgoing ? useWindowQuality : useMedia;
    store.setState(value);
    if (!video.authorized) return;
    const quality = requested(store.getState()),
      source = video.source;
    if (outgoing) callVideo({ kind: "configure", source, quality });
    else sendSignal({ kind: "quality", source, quality });
  }
  return (
    <Stack spacing={2}>
      <SectionHeader>{outgoing ? "Outgoing" : "Incoming"} quality</SectionHeader>
      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
        <Choice
          label="Profile"
          value={m.profile}
          options={Object.keys(profiles)}
          onChange={(v) => patch(profilePatch(v as keyof typeof profiles))}
        />
        <Choice
          label="Resolution"
          value={m.resolution}
          options={resolutions}
          onChange={(resolution) => patch({ resolution })}
        />
        <Choice
          label="FPS"
          value={String(m.fps)}
          options={["15", "30", "60"]}
          onChange={(v) => patch({ fps: Number(v) })}
        />
      </Stack>
      <FormControlLabel
        label="Adaptive bitrate"
        control={<Switch checked={m.adaptive} onChange={(_, adaptive) => patch({ adaptive })} />}
      />
      <Typography>
        Requested {m.resolution} / {m.fps} FPS · Encoder {video.effective || "unavailable"}
      </Typography>
    </Stack>
  );
}
