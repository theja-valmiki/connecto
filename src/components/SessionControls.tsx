import { library } from "@services/recordings";
import { useEffect, useState } from "react";
import {
  Stack,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  TextField,
  MenuItem,
  Box,
} from "@mui/material";
import { session, useSession, recording } from "@services/session";
import type { Channel } from "@services/contracts";
export function Duration({ since, until }: { since?: number; until?: number }) {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const sec = Math.max(0, Math.round(((until ?? now) - (since ?? now)) / 1000));
  return (
    <span>
      {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, "0")}
    </span>
  );
}
export function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <TextField
      select
      fullWidth
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((o) => (
        <MenuItem key={o} value={o}>
          {o || "None"}
        </MenuItem>
      ))}
    </TextField>
  );
}
export function StreamControl({ channel, label }: { channel: Channel; label: string }) {
  const s = useSession();
  const available =
    channel === "audio" ? s.audioSource !== "Disabled" : channel !== "window" || !!s.windowSource;
  return (
    <Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}>
      <FormControlLabel
        sx={{ flex: 1, minWidth: 155 }}
        label={label}
        control={
          <Checkbox
            disabled={!available}
            checked={s.allowed[channel]}
            onChange={(e) => s.grant(channel, e.target.checked)}
          />
        }
      />
      <Typography variant="body2" color={s.active[channel] ? "success.main" : "text.secondary"}>
        {s.active[channel] ? "Sharing" : s.allowed[channel] ? "Authorized" : "Off"}
      </Typography>
      <Button
        variant="outlined"
        disabled={!s.allowed[channel]}
        onClick={() => (s.active[channel] ? s.stop(channel) : s.start(channel))}
      >
        {s.active[channel] ? "Stop" : "Start"} {channel}
      </Button>
    </Stack>
  );
}
export function Permissions() {
  const s = useSession();
  return (
    <Stack spacing={1}>
      <Choice
        label="Screen source"
        value={s.screenSource}
        options={["Display 1", "Display 2", "Selected application"]}
        onChange={(v) => s.select("screen", v)}
      />
      <StreamControl channel="screen" label="Allow screen sharing" />
      <Choice
        label="Audio source"
        value={s.audioSource}
        options={["Disabled", "Application audio", "System audio"]}
        onChange={(v) => s.select("audio", v)}
      />
      <StreamControl channel="audio" label="Allow audio sharing" />
      <FormControlLabel
        label="Allow COM 2 to record my shared screen and any shared audio"
        control={
          <Checkbox
            checked={s.allowed.record}
            onChange={(e) => s.grant("record", e.target.checked)}
          />
        }
      />
      <Typography variant="caption" color="text.secondary">
        Session only. No microphone. Recording on COM 2 continues if the viewer closes.
      </Typography>
    </Stack>
  );
}
export function SessionStrip() {
  const { notice, blocked, items } = library();
  const s = useSession();
  useEffect(() => {
    if (s.phase !== "reconnecting") return;
    const id = setTimeout(s.retry, Math.max(0, s.retryAt - Date.now()));
    return () => clearTimeout(id);
  }, [s.phase, s.retryAt, s.retry]);
  if (s.phase === "reconnecting")
    return (
      <Stack direction="row" sx={{ alignItems: "center", gap: 2, px: 2 }}>
        Simulation / Reconnecting / Attempt {s.attempt + 1}
        <Duration until={s.deadline} />
        <Button onClick={s.disconnect}>Cancel reconnect</Button>
      </Stack>
    );
  if (s.phase !== "connected") return null;
  return (
    <Box
      sx={{
        px: 1.5,
        py: 0.5,
        bgcolor: "background.paper",
        borderBottom: 1,
        borderColor: "divider",
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        flexWrap: "wrap",
        fontSize: 13,
      }}
    >
      <strong>Simulation · {s.phase}</strong>
      <Duration since={s.started} />
      {(["screen", "audio", "window"] as const).map(
        (c) =>
          s.active[c] && (
            <Button key={c} size="small" color="warning" onClick={() => s.stop(c)}>
              Stop {c}
            </Button>
          ),
      )}
      {s.peer === "Primary PC" &&
        (blocked
          ? notice
          : items.some((e) => e.status === "Recording")
            ? "REC · Simulated"
            : "")}{" "}
      {s.allowed.windowRecord && (
        <Button onClick={() => s.grant("windowRecord", false)}>Stop window recording</Button>
      )}
      {recording(s) && (
        <Button size="small" color="error" onClick={() => s.grant("record", false)}>
          Stop recording
        </Button>
      )}
      <Button sx={{ ml: "auto" }} size="small" color="error" onClick={() => session().disconnect()}>
        Disconnect
      </Button>
    </Box>
  );
}
