import { RecordingControls } from "@components/RecordingControls";
import { retryRecording, stopScreen } from "@services/coordinator";
import { control } from "@services/lan";
import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Stack, Button, TextField, Alert, Typography, Box } from "@mui/material";
import { AppCard, PageHeader, ConfirmationDialog } from "@components/common";
import { library, catalog, space, type Space, type Entry } from "@services/recordings";
import { download, useOptions } from "@services/options";

export function Storage({
  path,
  minimum,
  change,
}: {
  path: string;
  minimum: number;
  change?: (v: string) => void;
}) {
  const [disk, set] = useState<Space>();
  const [error, warn] = useState("");
  useEffect(() => {
    let live = true;
    space(path)
      .then((d) => {
        if (live) {
          set(d);
          warn("");
        }
      })
      .catch(() => {
        if (live) {
          set(undefined);
          warn("Destination unavailable");
        }
      });
    return () => {
      live = false;
    };
  }, [path]);
  return (
    <Stack sx={{ overflowWrap: "anywhere" }}>
      <Typography>{disk?.path || path || "Documents / DualConnect / Recordings"}</Typography>
      {disk && (
        <Alert severity={disk.free < minimum * 2 ** 30 ? "warning" : "info"}>
          Local storage · {(disk.free / 2 ** 30).toFixed(1)} GiB free of{" "}
          {(disk.total / 2 ** 30).toFixed(1)} GiB · {minimum} GiB minimum{" "}
          {disk.free < minimum * 2 ** 30 && " · Recording blocked"}
        </Alert>
      )}
      {change && (
        <Stack direction="row">
          <Button
            onClick={() =>
              space("", true)
                .then((d) => change(d.path))
                .catch(() => warn("No folder selected"))
            }
          >
            Choose folder
          </Button>
          <Button onClick={() => change("")}>Use default folder</Button>
        </Stack>
      )}
      {error && <Alert severity="warning">{error}</Alert>}
    </Stack>
  );
}
export function RecordingPage() {
  const { items, notice } = library(),
    opts = useOptions();
  useEffect(() => {
    void catalog();
  }, []);
  const recording = items.some((e) => e.status === "Recording");
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => void catalog(), 5000);
    return () => clearInterval(timer);
  }, [recording]);
  const [status, chooseStatus] = useState(""),
    [kind, chooseKind] = useState("");
  const [q, query] = useState(""),
    [day, date] = useState(""),
    [sid, filter] = useState(""),
    [grid, toggle] = useState(true),
    [asc, sort] = useState(false),
    [remove, ask] = useState<Entry>(),
    [error, warn] = useState("");
  const entries = items.filter(
    (e) =>
      (!status || e.status === status) &&
      (!kind || e.stream === kind) &&
      e.name.toLowerCase().includes(q.toLowerCase()) &&
      e.session.includes(sid) &&
      new Date(e.started).toISOString().startsWith(day),
  );
  function open(location: boolean) {
    invoke("external_mp4", { location })
      .then(() => warn(""))
      .catch(() => warn("No local file opened"));
  }
  return (
    <Stack spacing={2}>
      <PageHeader title="Recordings" />
      <AppCard>
        <Storage {...opts} />
        <RecordingControls />
        <Typography>
          Session files · {(items.reduce((sum, e) => sum + e.bytes, 0) / 1048576).toFixed(1)} MiB.
          Destination changes apply next session.
        </Typography>
        <Button onClick={() => void catalog()}>Refresh</Button>
        <Button onClick={retryRecording}>Start or retry authorized streams</Button>
        <Button onClick={() => open(false)}>Play local MP4 externally</Button>
        <Button onClick={() => open(true)}>Locate local MP4</Button>
        {error && <Alert severity="warning">{error}</Alert>}
      </AppCard>
      {notice && <Alert severity="info">{notice}</Alert>}
      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
        <select
          aria-label="Filter by stream"
          value={kind}
          onChange={(e) => chooseKind(e.target.value)}
        >
          <option value="">All streams</option>
          <option value="record">COM 1 screen</option>
          <option value="windowRecord">COM 2 window</option>
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => chooseStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {["Recording", "Completed", "Interrupted", "Recovery required"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <TextField label="Search" onChange={(e) => query(e.target.value)} />
        <TextField label="Session ID" onChange={(e) => filter(e.target.value)} />
        <TextField type="date" aria-label="Date UTC" onChange={(e) => date(e.target.value)} />
        <Button onClick={() => toggle(!grid)}>{grid ? "List" : "Grid"}</Button>
        <Button onClick={() => sort(!asc)}>{asc ? "Oldest" : "Newest"} first</Button>
        <Button onClick={() => download("sessions.json", entries)}>Export metadata</Button>
      </Stack>
      {!entries.length && (
        <Alert severity="info">
          No matching recordings. Authorize recording and start sharing in Media.
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: grid ? "repeat(auto-fit,minmax(min(300px,100%),1fr))" : "1fr",
          overflowWrap: "anywhere",
        }}
      >
        {(asc ? entries.reverse() : entries).map((e) => (
          <AppCard key={e.id}>
            <Typography variant="h6">{e.name}</Typography>
            <Typography>
              {e.status} · {e.stream === "record" ? "COM 1 screen" : "COM 2 window"} · {e.format}
            </Typography>
            <Typography variant="caption">Session {e.session}</Typography>
            <details>
              <summary>Session details</summary>
              {new Date(e.started).toLocaleString()} ·{" "}
              {e.status !== "Recording" && e.ended
                ? Math.round((e.ended - e.started) / 1000) + " s"
                : "Live"}{" "}
              · {(e.bytes / 1048576).toFixed(2)} MiB
              <br />
              {e.path}
              <br />
              {e.gap}
            </details>
            {e.status === "Recording" ? (
              <Button
                onClick={() =>
                  e.stream === "record"
                    ? stopScreen()
                    : void control("grant", { permission: "windowRecord", allow: false })
                }
              >
                Stop recording
              </Button>
            ) : e.status === "Recovery required" ? (
              <Alert severity="warning">
                No complete file available. Original data retained for recovery.
              </Alert>
            ) : (
              <>
                <Button onClick={() => void catalog("play", e.id)}>Play externally</Button>
                <Button onClick={() => void catalog("folder", e.id)}>Open folder</Button>
                <Button onClick={() => void catalog("export", e.id)}>Export MP4</Button>
                <TextField
                  label="Session display label"
                  size="small"
                  defaultValue={e.name}
                  onBlur={(ev) => {
                    const name = ev.target.value.trim().slice(0, 96);
                    if (name && name !== e.name) void catalog("rename", e.id, name);
                  }}
                />
                <Button onClick={() => ask(e)}>Delete</Button>
              </>
            )}
          </AppCard>
        ))}
      </Box>
      <ConfirmationDialog
        open={!!remove}
        title="Delete recording?"
        onCancel={() => ask(undefined)}
        onConfirm={() => {
          if (remove) void catalog("delete", remove.id, "confirm");
          ask(undefined);
        }}
      >
        Permanently delete this MP4 and its library entry? Other recordings will be kept.
      </ConfirmationDialog>
    </Stack>
  );
}
