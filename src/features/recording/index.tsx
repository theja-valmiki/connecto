import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Stack, Button, TextField, Alert, Typography, Box } from "@mui/material";
import { AppCard, PageHeader, ConfirmationDialog } from "@components/common";
import {
  library,
  save,
  checkStorage,
  fail,
  space,
  type Space,
  type Entry,
} from "@services/recordings";
import { download, useOptions } from "@services/options";
import { session } from "@services/session";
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
          Local storage · {(disk.free / 2 ** 30).toFixed(1)} GiB free · {minimum} GiB minimum{" "}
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
          <Button onClick={() => change("")}>Use Documents</Button>
        </Stack>
      )}
      {error && <Alert severity="warning">{error}</Alert>}
    </Stack>
  );
}
export function RecordingPage() {
  const { items, notice } = library(),
    opts = useOptions();
  const [q, query] = useState(""),
    [day, date] = useState(""),
    [sid, filter] = useState(""),
    [grid, toggle] = useState(true),
    [asc, sort] = useState(false),
    [remove, ask] = useState<Entry>(),
    [error, warn] = useState("");
  const entries = items.filter(
    (e) =>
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
        <Typography>
          Simulation · Separate streams with session.json metadata. No media files created. Change
          destination in Settings for future sessions.
        </Typography>
        <Button
          onClick={() => {
            library.setState({ blocked: false });
            void checkStorage(true);
          }}
        >
          Start or retry authorized streams
        </Button>
        <Button onClick={() => open(false)}>Play local MP4 externally</Button>
        <Button onClick={() => open(true)}>Locate local MP4</Button>
        {error && <Alert severity="warning">{error}</Alert>}
        <details>
          <summary>Simulate recovery</summary>
          {["Storage exhausted", "Recording interrupted", "Crash", "Finalization failed"].map(
            (v) => (
              <Button
                key={v}
                onClick={() => {
                  fail(v, v !== "Storage exhausted");
                  if (v === "Recording interrupted") {
                    library.setState({ blocked: false });
                    void checkStorage();
                  }
                }}
              >
                {v}
              </Button>
            ),
          )}
        </details>
      </AppCard>
      {notice && <Alert severity="info">{notice}</Alert>}
      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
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
              {e.status} · {e.stream === "record" ? "COM 1 screen" : "COM 2 window"} · Mock
            </Typography>
            <details>
              <summary>Session details</summary>
              {new Date(e.started).toLocaleString()} ·{" "}
              {e.ended ? Math.round((e.ended - e.started) / 1000) + " s" : "Live"} · Size
              unavailable
              <br />
              {e.path}
              <br />
              {e.gap}
            </details>
            {e.status === "Recording" ? (
              <Button onClick={() => session().grant(e.stream, false)}>Stop recording</Button>
            ) : (
              <>
                <TextField
                  label="Rename"
                  size="small"
                  defaultValue={e.name}
                  onBlur={(ev) => {
                    const name = ev.target.value.trim().slice(0, 96);
                    if (name)
                      save(
                        library.getState().items.map((x) => (x.id === e.id ? { ...x, name } : x)),
                      );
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
        title="Delete simulated entry?"
        onCancel={() => ask(undefined)}
        onConfirm={() => {
          save(items.filter((x) => x.id !== remove?.id));
          ask(undefined);
        }}
      >
        Only this metadata entry will be removed.
      </ConfirmationDialog>
    </Stack>
  );
}
