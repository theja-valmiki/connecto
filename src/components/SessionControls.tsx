import { Approvals } from "./Management";
import { RecordingStatus } from "./RecordingControls";
import { AudioStop } from "./AudioControls";
import { useOutgoing, callVideo } from "@services/video";
import { control, useLan, command } from "@services/lan";
import { Link } from "react-router-dom";
import { useAppStore } from "@stores/useAppStore";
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
import { useSession } from "@services/session";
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
  const video = useOutgoing();
  const lan = useLan(),
    s = useSession(),
    primary = useAppStore((a) => a.role === "COM1");
  if (lan.phase === "Disconnected" || lan.phase === "Discovering") return null;
  return (
    <Box sx={{ display: "flex", gap: 2, px: 2, alignItems: "center", flexWrap: "wrap" }}>
      <strong>LAN · {lan.phase}</strong>
      <RecordingStatus primary={primary} />
      {primary && lan.phase === "Connected" && <Approvals />}
      {primary && <AudioStop />}
      {video.authorized && (
        <>
          <Typography variant="body2" noWrap sx={{ maxWidth: 240 }} title={video.name}>
            {video.status} · {video.name}
          </Typography>
          <Button variant="contained" color="error" onClick={() => callVideo({ kind: "stop" })}>
            Stop sharing
          </Button>
        </>
      )}
      {s.started > 0 && <Duration since={s.started} />}
      <Button component={Link} to={primary ? "/client" : "/console/connection"}>
        {lan.requested.length ? "Review permission requests" : "Session controls"}
      </Button>
      {lan.phase === "Connected" ? (
        <Button color="error" onClick={() => control("disconnect")}>
          Disconnect
        </Button>
      ) : (
        <Button onClick={() => command({ op: "cancel" })}>Cancel connection</Button>
      )}
    </Box>
  );
}
