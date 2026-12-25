import { useState } from "react";
import { Stack, TextField, MenuItem, Button, Alert, Pagination } from "@mui/material";
import { AppCard, PageHeader } from "@components/common";
import { events, retain, log } from "@services/events";
import { download } from "@services/options";
export default function Logs() {
  const { rows, error, offline } = events();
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
      <PageHeader
        title="Logs"
        description="Local diagnostics and simulated batches · 30 days or 500 events"
      />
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
        <Button onClick={() => events.setState({ rows: retain(rows) })}>Refresh</Button>
        <Button onClick={() => download("diagnostics.json", result)}>Export logs</Button>
        <Button
          onClick={() => {
            events.setState({ offline: !offline });
            log(
              "Sync",
              offline ? "Batch sync enabled" : "Sync failed. Local logs retained",
              offline ? "success" : "critical",
            );
          }}
        >
          {offline ? "Retry sync" : "Simulate sync failure"}
        </Button>
      </Stack>
      {!result.length && <Alert severity="info">No matching events</Alert>}
      {result.slice(offset, offset + 20).map((r) => (
        <AppCard key={r.id}>
          <details>
            <summary>
              {r.time} · {r.device} · {r.severity} · {r.module} · {r.message}
            </summary>
            Session {r.session || "none"} · Event {r.id}
            <Button
              onClick={() =>
                navigator.clipboard
                  .writeText(JSON.stringify(r))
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
