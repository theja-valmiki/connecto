import { useState, useEffect } from "react";
import {
  Alert,
  Stack,
  Button,
  Typography,
  MenuItem,
  TextField,
  Slider,
  LinearProgress,
} from "@mui/material";
import {
  audioCommand,
  useAudio,
  listenAudio,
  stopListening,
  profiles,
  setProfile,
  playback,
  output,
} from "@services/audio";
import { useOptions } from "@services/options";
export function AudioSource({ peer }: { peer: string }) {
  const a = useAudio();
  const stop = () => audioCommand({ kind: "stop" });
  return (
    <Stack spacing={1} sx={{ overflowWrap: "anywhere" }}>
      <Typography>
        Audio · {a.status} {a.effective}
      </Typography>
      {a.error && <Alert severity="error">{a.error}</Alert>}
      {a.authorized ? (
        <>
          <Alert severity="success">
            {a.label} → {peer}
          </Alert>
          <Button color="error" onClick={stop}>
            Stop Audio Sharing
          </Button>
          <Button
            onClick={() => {
              stop();
              audioCommand({ kind: "list" });
            }}
          >
            Change Audio Source
          </Button>
        </>
      ) : a.list ? (
        <>
          <Typography variant="caption">
            Windows build {a.list.build || "unknown"} · {a.list.endpoints} playback devices
          </Typography>
          {!a.list.endpoints && <Alert severity="warning">No active playback devices.</Alert>}
          {a.list.build < 20348 && (
            <Alert severity="info">
              Application capture unavailable on this Windows build. System audio requires separate
              consent.
            </Alert>
          )}
          <TextField
            select
            fullWidth
            label="Audio source"
            value={a.index}
            onChange={(e) => useAudio.setState({ index: Number(e.target.value) })}
          >
            <MenuItem value={-1}>Disabled</MenuItem>
            {a.list.labels.map((name, index) => (
              <MenuItem key={index} value={index}>
                {name}
              </MenuItem>
            ))}
          </TextField>
          {a.index >= 0 && (
            <Alert severity="warning">
              Share {a.list.labels[a.index]} with {peer}?{" "}
              {a.index < a.list.endpoints
                ? "All sounds on this playback device, including notifications, may be heard."
                : "This application and its child processes may be heard."}{" "}
              No microphone.
            </Alert>
          )}
          <Button
            variant="contained"
            disabled={a.index < 0}
            onClick={() => audioCommand({ kind: "start", source: a.source, index: a.index })}
          >
            Start Audio Sharing
          </Button>
          <Button onClick={stop}>Cancel</Button>
        </>
      ) : (
        <Button onClick={() => audioCommand({ kind: "list" })}>Choose audio source</Button>
      )}
    </Stack>
  );
}
export function AudioPlayback({ compact = false }: { compact?: boolean }) {
  const a = useAudio(),
    volume = useOptions((s) => s.volume);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  useEffect(() => {
    if (
      !a.listening ||
      compact ||
      typeof HTMLMediaElement === "undefined" ||
      !("setSinkId" in HTMLMediaElement.prototype) ||
      !navigator.mediaDevices
    )
      return;
    let live = true;
    const refresh = () => {
      void navigator.mediaDevices
        .enumerateDevices()
        .then((items) => {
          if (!live) return;
          const available = items.filter((d) => d.kind === "audiooutput" && d.deviceId);
          setDevices(available);
          if (a.sink && !available.some((d) => d.deviceId === a.sink))
            stopListening("Playback device disconnected. Select Play audio to restart.");
        })
        .catch(() => {
          if (live) setDevices([]);
        });
    };
    refresh();
    navigator.mediaDevices.addEventListener("devicechange", refresh);
    return () => {
      live = false;
      navigator.mediaDevices.removeEventListener("devicechange", refresh);
    };
  }, [a.listening, a.sink, compact]);
  if (!a.authorized) return compact ? null : <Typography>Incoming audio · Not shared</Typography>;
  return (
    <Stack spacing={1}>
      <Typography>
        {a.label} · {a.status} {a.muted ? "· Muted" : ""} {a.effective}
      </Typography>
      {a.error && <Alert severity="warning">{a.error}</Alert>}
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
        <Button onClick={() => (a.listening ? stopListening() : void listenAudio())}>
          {a.listening ? "Stop listening" : "Play audio"}
        </Button>
        <Button onClick={() => playback(volume, !a.muted)}>{a.muted ? "Unmute" : "Mute"}</Button>
        <Slider
          aria-label="Playback volume"
          sx={{ width: 110 }}
          value={volume}
          onChange={(_, v) => playback(Number(v), a.muted)}
        />
        <Typography>{volume}%</Typography>
      </Stack>
      {!compact && (
        <>
          <Typography variant="caption">
            Signal · {a.level === null ? "Unavailable" : a.level === 0 ? "Silent" : a.level + "%"}
          </Typography>
          {a.stats && <Typography variant="caption">{a.stats}</Typography>}
          <LinearProgress
            data-audio-meter
            aria-label="Incoming audio activity"
            variant="determinate"
            value={a.level ?? 0}
          />
          <TextField
            select
            label="Requested Opus quality"
            value={a.profile}
            onChange={(e) => setProfile(e.target.value as keyof typeof profiles)}
          >
            {Object.entries(profiles).map(([name, label]) => (
              <MenuItem key={name} value={name}>
                {name} · {label}
              </MenuItem>
            ))}
          </TextField>
          {a.listening && devices.length > 0 && (
            <TextField
              select
              label="Playback device"
              value={a.sink}
              onChange={(e) => void output(e.target.value)}
            >
              <MenuItem value="">Windows default</MenuItem>
              {devices.map((d, i) => (
                <MenuItem key={d.deviceId} value={d.deviceId}>
                  {d.label || "Output " + (i + 1)}
                </MenuItem>
              ))}
            </TextField>
          )}
        </>
      )}
    </Stack>
  );
}
export function AudioStop() {
  const active = useAudio((s) => s.authorized && s.index >= 0);
  return active ? (
    <Button variant="contained" color="error" onClick={() => audioCommand({ kind: "stop" })}>
      Stop Audio Sharing
    </Button>
  ) : null;
}
