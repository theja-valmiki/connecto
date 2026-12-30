import { create } from "zustand";
import { database, record, refreshLogs, type WireRow } from "./events";
import { session, useSession } from "./session";
import { useAppStore } from "@stores/useAppStore";
import { control } from "./lan";
export type Sample = Record<
  | "private"
  | "native_private"
  | "webview_cpu"
  | "native"
  | "memory"
  | "cpu"
  | "used"
  | "total"
  | "native_cpu"
  | "system"
  | "webview"
  | "cores"
  | "uptime"
  | "read"
  | "written",
  number
> & { os: string; version: string };
type Change = { id: number; seconds: number };
export type Packet =
  | ({ kind: "Propose" } & Change)
  | ({ kind: "Decision"; accepted: boolean } & Change)
  | { kind: "Current"; seconds: number }
  | { kind: "Sample"; id: number; data: Sample | null }
  | { kind: "Batch"; id: number; rows: WireRow[] }
  | { kind: "Ack"; id: number }
  | { kind: "Poll"; id: number };
const initial = () => ({
  remote: null as Sample | null,
  received: 0,
  change: null as Change | null,
  seconds: 0,
  status: "Idle",
  sync: "Waiting",
  last: 0,
});
export const management = create(initial);
const set = management.setState;
const primary = () => useAppStore.getState().role === "COM1";
let seq = 0,
  poll = 0,
  started = 0,
  critical = 0,
  reading = false;
let batch: { id: number; rows: WireRow[]; sent: number } | undefined;
let timeout: ReturnType<typeof setTimeout> | undefined;
function send(packet: Packet) {
  void control("manage", { session: session().id, packet });
}
function effective() {
  try {
    const n = Number(localStorage.getItem("diagnostic-period"));
    return [3, 5, 10].includes(n) ? n : 3;
  } catch {
    return 3;
  }
}
export function pollRemote() {
  if (!session().allowed.metrics || primary() || (poll && Date.now() - started < 9000)) return;
  started = Date.now();
  poll = ++seq;
  send({ kind: "Poll", id: poll });
}
export function cancelPoll() {
  poll = 0;
  set({ remote: null, received: 0 });
}
function pending(change: Change) {
  set({ change, status: "Awaiting COM 1 approval" });
  record("Proposed", "proposed");
  clearTimeout(timeout);
  timeout = setTimeout(() => set({ change: null, status: "Expired" }), 60000);
}
export function propose(seconds: number) {
  if (primary() || !session().allowed.configuration || management.getState().change) return;
  const change = { id: ++seq, seconds };
  pending(change);
  send({ kind: "Propose", ...change });
}
export function decide(accepted: boolean) {
  const change = management.getState().change;
  if (!primary() || !change || !session().allowed.configuration) return;
  let failed = false;
  try {
    if (accepted) localStorage.setItem("diagnostic-period", String(change.seconds));
  } catch {
    accepted = false;
    failed = true;
  }
  clearTimeout(timeout);
  const seconds = effective();
  send({ kind: "Decision", id: change.id, seconds, accepted });
  set({
    seconds,
    change: null,
    status: failed ? "Save failed" : accepted ? "Applied" : "Rejected",
  });
  record(accepted ? "Applied" : "Rejected", "decision");
}
async function sync() {
  const link = session().id;
  if (
    !primary() ||
    !session().allowed.logs ||
    reading ||
    (batch && Date.now() - batch.sent < 10000)
  )
    return;
  reading = true;
  try {
    const rows = (await database("Pending")).map(({ id, time, code }) => ({ id, time, code }));
    if (link !== session().id || !session().allowed.logs) return;
    if (!rows.length) {
      set({ sync: "Up to date" });
      return;
    }
    batch = { rows, id: ++seq, sent: Date.now() };
    send({ kind: "Batch", id: batch.id, rows });
    set({ sync: "Awaiting acknowledgment" });
  } catch {
    set({ sync: "Storage unavailable · retrying" });
  } finally {
    reading = false;
  }
}
export async function incoming(link: string, p: Packet) {
  if (link !== session().id || !link) return;
  const { allowed } = session();
  if (p.kind === "Sample" && allowed.metrics && p.id === poll) {
    poll = 0;
    set({ remote: p.data, received: Date.now() });
  } else if (p.kind === "Current" && allowed.configuration)
    set({ seconds: p.seconds, status: "Retrieved" });
  else if (p.kind === "Propose" && allowed.configuration) pending({ id: p.id, seconds: p.seconds });
  else if (
    p.kind === "Decision" &&
    allowed.configuration &&
    management.getState().change?.id === p.id
  ) {
    clearTimeout(timeout);
    set({ seconds: p.seconds, change: null, status: p.accepted ? "Applied" : "Rejected" });
    record(p.accepted ? "Applied" : "Rejected", "incoming");
  } else if (allowed.logs) {
    try {
      if (p.kind === "Batch" && !primary()) {
        await database("Import", { rows: p.rows });
        if (session().id !== link || !session().allowed.logs) return;
        send({ kind: "Ack", id: p.id });
        void refreshLogs();
      } else if (p.kind === "Ack" && batch?.id === p.id && primary()) {
        await database("Ack", { rows: batch.rows });
        batch = undefined;
      } else return;
      if (link === session().id && session().allowed.logs)
        set({ last: Date.now(), sync: "Synchronized" });
    } catch {
      set({ sync: "Storage failed · retry pending" });
    }
  }
}
export function bindManagement() {
  let timer: ReturnType<typeof setInterval> | undefined;
  const urgent = () => {
    if (Date.now() - critical >= 5000) {
      critical = Date.now();
      void sync();
    }
  };
  window.addEventListener("critical-log", urgent);
  function reset() {
    clearInterval(timer);
    clearTimeout(timeout);
    batch = undefined;
    poll = 0;
    set(initial());
  }
  const off = useSession.subscribe((s, p) => {
    if (s.id !== p.id || s.phase !== "connected") {
      reset();
      if (s.id && s.phase === "connected" && primary())
        void control("cadence", { session: s.id, seconds: effective() });
      return;
    }
    if (!s.allowed.metrics && p.allowed.metrics) cancelPoll();
    if (s.allowed.configuration !== p.allowed.configuration) {
      clearTimeout(timeout);
      const seconds = primary() && s.allowed.configuration ? effective() : 0;
      set({ seconds, change: null, status: "Idle" });
      if (seconds) send({ kind: "Current", seconds });
    }
    if (s.allowed.logs !== p.allowed.logs) {
      clearInterval(timer);
      batch = undefined;
      set({ sync: "Waiting", last: 0 });
      if (primary() && s.allowed.logs) {
        void sync();
        timer = setInterval(() => void sync(), 30000);
      }
    }
  });
  return () => {
    off();
    reset();
    window.removeEventListener("critical-log", urgent);
  };
}
