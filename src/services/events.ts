import { create } from "zustand";
import { session, useSession } from "./session";
import { library } from "./recordings";
import { useAppStore } from "@stores/useAppStore";
type Severity = "info" | "warning" | "critical" | "success";
export interface EventRow {
  id: string;
  time: string;
  device: string;
  severity: Severity;
  module: string;
  message: string;
  session: string;
}
const key = "demo.events.v1";
export function retain(rows: EventRow[]) {
  const seen = new Set<string>();
  return rows
    .filter((r) => {
      if (
        !r ||
        typeof r.message !== "string" ||
        typeof r.time !== "string" ||
        !(Date.parse(r.time) > Date.now() - 2592000000) ||
        seen.has(r.id)
      )
        return false;
      seen.add(r.id);
      return true;
    })
    .slice(0, 500);
}
function read(): EventRow[] {
  try {
    const rows = retain(JSON.parse(localStorage.getItem(key) || "[]"));
    if (localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(rows));
    return rows;
  } catch {
    return [];
  }
}
export const events = create(() => ({
  rows: read(),
  banner: null as EventRow | null,
  error: false,
  offline: false,
}));
export function log(
  module: string,
  message: string,
  severity: Severity = "info",
  device = useAppStore.getState().role || "COM2",
) {
  const row = {
    module,
    message,
    severity,
    device,
    id: crypto.randomUUID(),
    session: session().id,
    time: new Date().toISOString(),
  };
  const { rows, banner } = events.getState();
  const next = retain([row, ...rows]);
  let error = false;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    error = true;
  }
  events.setState({
    rows: next,
    error,
    banner: banner?.severity === "critical" && severity !== "critical" ? banner : row,
  });
}
export function monitor() {
  let timer: ReturnType<typeof setInterval> | undefined;
  const off = useSession.subscribe((s, p) => {
    if (s.phase !== p.phase) {
      clearInterval(timer);
      if (s.phase === "connected" && useAppStore.getState().role === "COM2") {
        const batch = () => {
          if (!events.getState().offline)
            log("Sync", "Simulated COM 1 batch received", "info", "COM1");
        };
        timer = setInterval(batch, 30000);
      }
      if (s.phase === "connected")
        log(
          "Connection",
          p.phase === "reconnecting" ? "Connection restored" : "Connection established",
          "success",
        );
      if (s.phase === "reconnecting") log("Connection", "Connection interrupted", "warning");
      if (s.phase === "disconnected" && p.started) log("Connection", "Session ended");
    }
    if (s.error && s.error !== p.error) log("Connection", s.error.message, "warning");
    if (s.phase === "connected")
      for (const k of ["screen", "audio", "window"] as const)
        if (s.active[k] !== p.active[k])
          log("Media", k + (s.active[k] ? " started" : " stopped or unavailable"));
  });
  const stop = library.subscribe((s, p) => {
    if (s.notice && s.notice !== p.notice)
      log("Recording", s.notice, s.blocked ? "critical" : "info");
  });
  return () => {
    clearInterval(timer);
    stop();
    off();
  };
}
