import { Access } from "@components/Management";
import { useState } from "react";
import { Stack, TextField, MenuItem, Button, Alert, Pagination } from "@mui/material";
import { AppCard, PageHeader } from "@components/common";
import { events, retain, database, refreshLogs } from "@services/events";
import { download } from "@services/options";
export default function Logs() {
  const { rows, error } = events();
  const [filters, set] = useState({ device: "", severity: "", module: "", time: "", search: "" });
  const [asc, sort] = useState(false),
    [page, go] = useState(1),
    [msg, notify] = useState("");
  const result = retain(rows).filter((r) =>
    Object.entries(filters).every(
      ([k, v]) =>
        !v ||
        (k === "search"
          ? JSON.stringify(r).toLowerCase().includes(v.toLowerCase())
          : k === "time"
            ? r.time.startsWith(v)
            : r[k as keyof typeof r] === v),
    ),
  );
  if (asc) result.reverse();
  const count = Math.max(1, Math.ceil(result.length / 20)),
    offset = 20 * (Math.min(page, count) - 1);
  return (
    <Stack spacing={2}>
      <PageHeader title="Logs" description="Authorized diagnostics · 30 days · Latest 500 events" />
      <Access scope="logs" />
      {error && <Alert severity="error">Local log storage failed</Alert>}
      {msg && <Alert onClose={() => notify("")}>{msg}</Alert>}
      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
        {(["device", "severity", "module", "time", "search"] as const).map((k) => {
          const select = k !== "time" && k !== "search";
          return (
            <TextField
              key={k}
              label={k === "time" ? "UTC date" : k}
              slotProps={{ inputLabel: { shrink: true } }}
              select={select}
              sx={{ minWidth: 125 }}
              type={k === "time" ? "date" : "text"}
              size="small"
              value={filters[k]}
              onChange={(e) => {
                set({ ...filters, [k]: e.target.value });
                go(1);
              }}
            >
              {select
                ? [
                    <MenuItem key="all" value="">
                      All
                    </MenuItem>,
                    ...Array.from(
                      new Set(k === "device" ? ["COM1", "COM2"] : rows.map((r) => r[k])),
                    ).map((v) => (
                      <MenuItem key={v} value={v}>
                        {v}
                      </MenuItem>
                    )),
                  ]
                : null}
            </TextField>
          );
        })}
        <Button onClick={() => sort(!asc)}>{asc ? "Oldest" : "Newest"} first</Button>
        <Button onClick={() => refreshLogs()}>Refresh</Button>
        <Button onClick={() => download("diagnostics.json", result)}>Export logs</Button>
        <Button onClick={() => download("diagnostics.csv", result)}>Export CSV</Button>
        {[false, true].map((remote) => (
          <Button
            key={String(remote)}
            color="error"
            onClick={async () => {
              if (
                window.confirm(
                  "Delete all stored " +
                    (remote ? "COM 1 copies" : "local diagnostics") +
                    " on this console?",
                )
              )
                try {
                  await database("Clear", { remote });
                  await refreshLogs();
                } catch {
                  notify("Deletion failed");
                }
            }}
          >
            Clear {remote ? "COM 1 copies" : "local"}
          </Button>
        ))}
      </Stack>
      {!result.length && <Alert severity="info">No matching events</Alert>}
      {result.slice(offset, offset + 20).map((r) => (
        <AppCard key={r.id}>
          <details>
            <summary>
              {r.time} · {r.device} · {r.severity} · {r.module} · {r.message}
            </summary>
            <Stack spacing={0.5} sx={{ my: 1, overflowWrap: "anywhere" }}>
              {r.stage ? (
                <>
                  <div>
                    <strong>Stage</strong> &middot; {r.stage}
                  </div>
                  {r.reason && (
                    <div>
                      <strong>Reason</strong> &middot; {r.reason}
                    </div>
                  )}
                  <div>
                    <strong>Reported by</strong> &middot; <code>{r.functionName}</code>
                  </div>
                  <div>
                    <strong>Source</strong> &middot; <code>{r.source}</code>
                  </div>
                </>
              ) : (
                <div>No source details recorded for this event.</div>
              )}
            </Stack>
            {r.received && r.received - Date.parse(r.time) / 1000 > 30 ? "Delayed" : "Diagnostic"} ·
            Event {r.id}
            <Button
              onClick={() =>
                navigator.clipboard
                  .writeText(JSON.stringify(r, null, 2))
                  .then(() => notify("Copied"))
                  .catch(() => notify("Clipboard unavailable"))
              }
            >
              Copy
            </Button>
          </details>
        </AppCard>
      ))}
      <Pagination count={count} page={Math.min(page, count)} onChange={(_, i) => go(i)} />
    </Stack>
  );
}
