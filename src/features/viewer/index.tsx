import { Link } from "react-router-dom";
import { Button, Stack, Switch, FormControlLabel, Typography } from "@mui/material";
import { PageHeader, AppCard, SectionHeader } from "@components/common";
import { Choice } from "@components/SessionControls";
import { Preview } from "@components/Preview";
import { useMedia, profiles, profilePatch, type Media } from "@services/media";
import { requested, sendSignal, useVideo } from "@services/video";
export function ViewerPage() {
  const video = useVideo(),
    m = useMedia();
  function patch(value: Partial<Media>) {
    useMedia.setState(value);
    if (video.authorized)
      sendSignal({ kind: "quality", source: video.source, quality: requested() });
  }
  return (
    <Stack spacing={2}>
      <PageHeader
        title="Media"
        description="Incoming screen · View only"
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
          <Typography>{video.stats || "Waiting for playback measurements"}</Typography>
        </Stack>
      </AppCard>
      <AppCard>
        <Stack spacing={2}>
          <SectionHeader>Video quality</SectionHeader>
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
          <FormControlLabel
            label="Adaptive bitrate"
            control={
              <Switch checked={m.adaptive} onChange={(_, adaptive) => patch({ adaptive })} />
            }
          />
          <Typography>
            Requested {m.resolution} / {m.fps} FPS · Encoder {video.effective || "unavailable"}
          </Typography>
          <Typography color="text.secondary">
            Audio, recording and outgoing window sharing are unavailable.
          </Typography>
        </Stack>
      </AppCard>
    </Stack>
  );
}
