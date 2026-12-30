import { useEffect, useState } from "react";
import { Stack, Button, Alert, MenuItem, TextField, Typography, Paper, Chip } from "@mui/material";
import { useLan } from "@services/lan";
import {
  archive,
  languages,
  submit,
  useChat,
  refresh,
  retry,
  validContent,
  type Row,
} from "@services/chat";
import { record } from "@services/events";
import { Bubble } from "./Messages";
type Peer = { id: string; name: string };
const drafts = new Map<string, { body: string; code: boolean; language: string }>();
function Composer({ peer }: { peer: string }) {
  const { ready, busy, blocked } = useChat();
  const [draft, set] = useState(
    () => drafts.get(peer) ?? { body: "", code: false, language: "TypeScript" },
  );
  const disabled = !ready || busy || !!blocked || !validContent(draft.body);
  async function sendDraft() {
    if (
      !disabled &&
      (await submit(
        draft.body,
        draft.code ? "CODE" : "TEXT",
        draft.code ? draft.language : "Plain Text",
      ))
    )
      update({ body: "" });
  }
  function update(change: Partial<typeof draft>) {
    const next = { ...draft, ...change };
    drafts.set(peer, next);
    set(next);
  }
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1}>
        <Stack direction="row" spacing={1}>
          {[false, true].map((code) => (
            <Button
              key={String(code)}
              disabled={busy}
              variant={code === draft.code ? "contained" : "outlined"}
              onClick={() => update({ code })}
            >
              {code ? "Code" : "Text"}
            </Button>
          ))}
          {draft.code && (
            <TextField
              size="small"
              select
              label="Language"
              disabled={busy}
              value={draft.language}
              onChange={(e) => update({ language: e.target.value })}
            >
              {languages.map((l) => (
                <MenuItem key={l} value={l}>
                  {l}
                </MenuItem>
              ))}
            </TextField>
          )}
        </Stack>
        <TextField
          label={draft.code ? "Code snippet" : "Message"}
          onKeyDown={(e) => {
            if (e.ctrlKey && e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void sendDraft();
            }
          }}
          multiline
          minRows={3}
          maxRows={10}
          disabled={busy}
          value={draft.body}
          onChange={(e) => update({ body: e.target.value })}
          sx={{ "& textarea": { fontFamily: draft.code ? "monospace" : "inherit" } }}
        />
        <Stack direction="row" sx={{ alignItems: "center" }} spacing={2}>
          <Typography variant="caption" sx={{ flex: 1 }}>
            {new TextEncoder().encode(draft.body).length} / 16384 bytes | Ctrl+Enter to send
          </Typography>
          {blocked && (
            <Button disabled={!ready} onClick={retry}>
              Retry delivery
            </Button>
          )}
          <Button variant="contained" disabled={disabled} onClick={() => void sendDraft()}>
            Send
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
const empty = { search: "", session: "", from: "", to: "", kind: "", username: "" };
function History({ peer }: { peer: string }) {
  const revision = useChat((s) => s.revision);
  const [filters, set] = useState(empty),
    [rows, show] = useState<Row[]>([]),
    [offset, page] = useState(0),
    [notice, notify] = useState(""),
    [error, warn] = useState("");
  useEffect(() => {
    let live = true;
    const timer = setTimeout(
      () =>
        void archive<Row[]>({ op: "List", filter: { ...filters, peer }, offset })
          .then((r) => {
            if (live) {
              show(r.reverse());
              warn("");
            }
          })
          .catch((e: Error) => {
            if (live) warn(e.message);
          }),
      150,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [filters, peer, offset, revision]);
  async function manage(format: string) {
    if (
      !format &&
      !window.confirm(
        "Delete ALL matching messages for this device across all pages? This cannot be undone.",
      )
    )
      return;
    warn("");
    notify("");
    try {
      await archive({
        op: format ? "Export" : "Clear",
        filter: { ...filters, peer },
        format: format || undefined,
      });
      if (format) {
        record("ChatExported", "chatExport");
        notify("Export saved");
      } else {
        page(0);
        refresh();
        notify("Matching history deleted");
      }
    } catch (e) {
      if (format) record("ChatExportFailed", "chatExport");
      warn((e as Error).message);
    }
  }
  return (
    <Stack spacing={1.5}>
      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
        {(Object.keys(empty) as (keyof typeof empty)[]).map((k) => (
          <TextField
            key={k}
            size="small"
            label={
              {
                from: "From (UTC)",
                to: "To (UTC)",
                kind: "Type",
                search: "Search",
                username: "Username",
                session: "Session ID",
              }[k]
            }
            type={k === "from" || k === "to" ? "date" : "text"}
            select={k === "kind"}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={{ width: 165 }}
            value={filters[k]}
            onChange={(e) => {
              set({ ...filters, [k]: e.target.value });
              page(0);
            }}
          >
            {k === "kind"
              ? ["", "TEXT", "CODE"].map((v) => (
                  <MenuItem key={v} value={v}>
                    {v || "All"}
                  </MenuItem>
                ))
              : null}
          </TextField>
        ))}
      </Stack>
      <Stack direction="row" sx={{ flexWrap: "wrap" }}>
        <Button onClick={refresh}>Refresh</Button>
        {["txt", "md", "json"].map((f) => (
          <Button key={f} disabled={!rows.length} onClick={() => void manage(f)}>
            Export {f.toUpperCase()}
          </Button>
        ))}
        <Button color="error" disabled={!rows.length} onClick={() => void manage("")}>
          Clear matching history
        </Button>
      </Stack>
      {notice && <Alert severity="success">{notice}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      <Stack direction="row">
        <Button disabled={rows.length < 50} onClick={() => page(offset + 50)}>
          Older
        </Button>
        <Button disabled={!offset} onClick={() => page(offset - 50)}>
          Newer
        </Button>
      </Stack>
      {!rows.length && !error && (
        <Typography color="text.secondary">No messages match this conversation.</Typography>
      )}
      {rows.map((m) => (
        <Bubble key={m.id} m={m} status={m.status} />
      ))}
    </Stack>
  );
}
export default function Console() {
  const { peer, phase } = useLan(),
    { ready, error, revision, paused } = useChat();
  const active = phase === "Connected" ? peer : null;
  const [peers, list] = useState<Peer[]>([]),
    [selected, select] = useState(""),
    [failure, warn] = useState("");
  useEffect(() => {
    let live = true;
    void archive<Peer[]>({ op: "Peers" })
      .then((p) => {
        if (live) {
          list(p);
          warn("");
        }
      })
      .catch(() => {
        if (live) warn("Cannot load conversations. Check local storage.");
      });
    return () => {
      live = false;
    };
  }, [revision]);
  const id = active?.id || peers.find((p) => p.id === selected)?.id || peers[0]?.id;
  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
        <Typography variant="h5" component="h1">
          Chat &amp; Suggestions
        </Typography>
        <Chip
          color={ready ? "success" : "default"}
          label={
            active
              ? active.name +
                " / " +
                (paused ? "Paused" : ready ? "Connected" : "Channel unavailable")
              : phase
          }
        />
      </Stack>
      {failure && (
        <Alert severity="error" action={<Button onClick={refresh}>Retry</Button>}>
          {failure}
        </Alert>
      )}
      {error && <Alert severity="warning">{error}</Alert>}
      {active ? (
        <Composer key={active.id} peer={active.id} />
      ) : (
        <Alert severity="info">
          Connect to COM 1 to send suggestions. Saved conversations are available offline.
        </Alert>
      )}
      {!active && !!peers.length && (
        <TextField
          select
          label="Saved conversation"
          value={id}
          onChange={(e) => select(e.target.value)}
        >
          {peers.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.name} / {p.id.slice(0, 12)}
            </MenuItem>
          ))}
        </TextField>
      )}
      {id && <History key={id} peer={id} />}
    </Stack>
  );
}
