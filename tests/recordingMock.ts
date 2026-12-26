import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { useSession, session } from "@services/session";
import { useOptions } from "@services/options";
export interface Space {
  path: string;
  free: number;
  total: number;
}
export const space = (path: string, pick = false) =>
  invoke<Space>("recording_space", { path, pick });
export type Stream = "record" | "windowRecord";
export interface Entry {
  id: string;
  session: string;
  name: string;
  path: string;
  stream: Stream;
  started: number;
  ended: number;
  status: "Recording" | "Completed" | "Recovery required" | "Interrupted";
  gap: string;
}
const key = "demo.library.v1";
function restore(): Entry[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]").map((e: Entry) => {
      if (
        typeof e.name !== "string" ||
        typeof e.path !== "string" ||
        typeof e.id !== "string" ||
        typeof e.session !== "string" ||
        !Number.isFinite(e.started)
      )
        throw Error();
      return e.status === "Recording"
        ? {
            ...e,
            ended: e.started,
            status: "Recovery required",
            gap: "Unexpected exit. Duration unknown",
          }
        : e;
    });
  } catch {
    return [];
  }
}
export const library = create(() => ({ items: [] as Entry[], notice: "", blocked: false }));
export function save(items: Entry[], notice = "") {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    library.setState({ items, notice });
  } catch {
    library.setState({ items, notice: "Library storage failed. Export metadata before closing." });
  }
}
const streams = ["record", "windowRecord"] as const;
export function eligible(k: Stream) {
  const s = session();
  return s.phase === "connected" && s.allowed[k] && s.active[k === "record" ? "screen" : "window"];
}
export function finalize(reason = "", failed = false) {
  const now = Date.now();
  let changed = false;
  const items = library.getState().items.map((e): Entry => {
    if (e.status !== "Recording" || (!reason && eligible(e.stream))) return e;
    changed = true;
    return {
      ...e,
      ended: now,
      gap: reason,
      status: failed ? "Recovery required" : reason ? "Interrupted" : "Completed",
    };
  });
  if (changed) save(items, reason || "Recording stopped and finalized");
}
let destination = "",
  id = "",
  pending = false;
export async function checkStorage(manual = false) {
  const s = session(),
    opts = useOptions.getState();
  if (pending || library.getState().blocked || !streams.some(eligible)) return;
  if (id !== s.id) {
    destination = opts.path;
    id = s.id;
  }
  pending = true;
  try {
    const disk = await space(destination);
    if (session().id !== s.id) return;
    if (library.getState().blocked) return;
    if (disk.free < opts.minimum * 2 ** 30) {
      fail("Low storage. Recording finalized", false);
      return;
    }
    const items = [...library.getState().items];
    for (const k of streams) {
      if (
        !eligible(k) ||
        (!manual && !opts.automatic) ||
        items.some((e) => e.status === "Recording" && e.stream === k)
      )
        continue;
      const name = k === "record" ? "COM1_Screen.mp4" : "COM2_Window.mp4";
      items.unshift({
        id: crypto.randomUUID(),
        session: s.id,
        stream: k,
        started: Date.now(),
        ended: 0,
        status: "Recording",
        name,
        path: [
          disk.path,
          new Date(s.started).toISOString().slice(0, 10),
          "Session_" + s.id,
          name,
        ].join("/"),
        gap: "",
      });
    }
    if (items.length !== library.getState().items.length) save(items, "Recording started");
  } catch {
    if (session().id === s.id) fail("Check recording destination", true);
  } finally {
    pending = false;
    if (session().id !== s.id) void checkStorage();
  }
}
export function fail(reason: string, failed = true) {
  library.setState({ blocked: true });
  finalize(reason, failed);
  library.setState({ blocked: true, notice: reason });
}
export function watchRecording() {
  if (!library.getState().items.length) library.setState({ items: restore() });
  const off = useSession.subscribe((s, p) => {
    if (s.id !== p.id) {
      library.setState({ blocked: false, notice: "" });
      if (s.started) {
        destination = useOptions.getState().path;
        id = s.id;
      }
    }
    finalize(s.phase === "reconnecting" ? "Network interruption" : "");
    void checkStorage();
  });
  let timer: ReturnType<typeof setInterval> | undefined;
  const stop = library.subscribe(({ items }) => {
    const running = items.some((e) => e.status === "Recording");
    if (running && !timer) timer = setInterval(() => void checkStorage(), 15000);
    if (!running) {
      clearInterval(timer);
      timer = undefined;
    }
  });
  return () => {
    off();
    stop();
    clearInterval(timer);
  };
}
