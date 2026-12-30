import { invoke } from "@tauri-apps/api/core";
import { create } from "zustand";
import { useSession } from "./session";
import { library } from "./recordings";
import { useAppStore } from "@stores/useAppStore";
import { describe, detail, type Detail, type Site } from "./diagnosticDetails";
type Severity = "info" | "warning" | "critical" | "success";
export interface EventRow {
  id: string;
  time: string;
  device: string;
  severity: Severity;
  module: string;
  message: string;
  session: string;
  received?: number;
  source?: string;
  functionName?: string;
  stage?: string;
  reason?: string;
}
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
export type WireRow = { id: string; time: number; code: string };
type Stored = WireRow & { remote: boolean; received: number; detail?: Detail };
export const events = create(() => ({
  rows: [] as EventRow[],
  error: false,
  banner: null as EventRow | null,
}));
export function database(op: string, args: Record<string, unknown> = {}) {
  return invoke<Stored[]>("diagnostics", { request: { op, ...args } });
}
const codes: Record<string, [string, Severity]> = {
  ChatOpening: ["Chat", "info"],
  ChatReady: ["Chat", "info"],
  ChatSubmitted: ["Chat", "info"],
  ChatAcknowledged: ["Chat", "info"],
  ChatFailed: ["Chat", "warning"],
  ChatSyncStarted: ["Chat", "info"],
  ChatSyncComplete: ["Chat", "info"],
  ChatDuplicate: ["Chat", "warning"],
  ChatRejected: ["Chat", "warning"],
  ChatDatabaseError: ["Chat", "warning"],
  ChatExported: ["Chat", "info"],
  ChatExportFailed: ["Chat", "warning"],
  ChatClosed: ["Chat", "info"],

  ServerStarted: ["Connection", "info"],
  ServerStopped: ["Connection", "info"],
  PairingRequested: ["Connection", "info"],
  AuthenticationFailure: ["Connection", "warning"],
  Reconnected: ["Connection", "info"],
  SignalingReady: ["Connection", "info"],
  DevicePaired: ["Connection", "info"],
  TrustRevoked: ["Connection", "warning"],
  DirectMedia: ["Connection", "info"],
  RelayMedia: ["Connection", "info"],
  IceError: ["Connection", "warning"],
  IceNegotiation: ["Connection", "info"],
  Connected: ["Connection", "success"],
  Disconnected: ["Connection", "info"],
  Interrupted: ["Connection", "warning"],
  ConnectionFailure: ["Connection", "warning"],
  ScreenAuthorized: ["Media", "info"],
  ScreenStopped: ["Media", "info"],
  AudioAuthorized: ["Media", "info"],
  AudioStopped: ["Media", "info"],
  VideoPlaybackStarted: ["Media", "success"],
  AudioPlaybackStarted: ["Media", "success"],
  MediaInterrupted: ["Media", "warning"],
  MediaRecovered: ["Media", "success"],
  VideoFailure: ["Media", "warning"],
  AudioFailure: ["Media", "warning"],
  HardwareEncoder: ["Media", "info"],
  SoftwareEncoder: ["Media", "info"],
  QualityChanged: ["Media", "info"],
  PlaybackDeviceChanged: ["Media", "info"],
  MediaReleased: ["Media", "info"],
  MediaStarted: ["Media", "info"],
  MediaStopped: ["Media", "info"],
  RecordingChanged: ["Recording", "info"],
  RecordingFailure: ["Recording", "critical"],
  SettingsSaved: ["Settings", "success"],
  SettingsFailure: ["Settings", "critical"],
  WindowFailure: ["Window", "warning"],
  Started: ["Application", "info"],
  Allowed: ["Security", "success"],
  Denied: ["Security", "warning"],
  Proposed: ["Configuration", "info"],
  Applied: ["Configuration", "success"],
  Rejected: ["Configuration", "warning"],
  StorageFailure: ["Storage", "critical"],
};
function present(row: WireRow, device: string, context?: Detail): EventRow {
  const [module, severity] = codes[row.code] ?? ["Diagnostics", "warning"];
  return {
    ...describe(context),
    module,
    severity,
    device,
    id: row.id,
    time: new Date(row.time * 1000).toISOString(),
    message: Object.hasOwn(codes, row.code)
      ? row.code.replace(/([a-z])([A-Z])/g, "$1 $2")
      : "Unknown event",
    session: "",
  };
}
let revision = 0;
export async function refreshLogs() {
  const seq = ++revision;
  try {
    const rows: EventRow[] = [];
    for (let offset = 0; offset < 500; offset += 100) {
      const page = await database("List", { offset });
      if (seq !== revision) return;
      rows.push(
        ...page.map((r) => ({
          ...present(r, r.remote ? "COM1" : useAppStore.getState().role || "COM2", r.detail),
          received: r.received,
        })),
      );
      if (page.length < 100) break;
    }
    events.setState({ rows: retain(rows), error: false });
  } catch {
    events.setState({ error: true });
  }
}
export function record(code: string, where?: Site | Detail) {
  const device = useAppStore.getState().role;
  if (!device || !Object.hasOwn(codes, code)) return;
  const row = {
    code,
    time: Math.floor(Date.now() / 1000),
    id: crypto.randomUUID().replaceAll("-", ""),
  };
  const context = typeof where === "string" ? detail(where) : where;
  const item = present(row, device, context);
  events.setState((s) => ({
    rows: retain([item, ...s.rows]),
    banner: s.banner?.severity === "critical" ? s.banner : item,
  }));
  if ("__TAURI_INTERNALS__" in window)
    void database("Append", { row, detail: context })
      .then(() => {
        if (item.severity === "critical") window.dispatchEvent(new Event("critical-log"));
      })
      .catch(() => events.setState({ error: true }));
}
// Never forward arbitrary application errors, recording paths or window names.
export function log(module: string, _message: string, severity: Severity = "info") {
  record(
    module === "Settings"
      ? severity === "critical"
        ? "SettingsFailure"
        : "SettingsSaved"
      : module === "Window"
        ? "WindowFailure"
        : "ConnectionFailure",
    module === "Settings" ? "settings" : module === "Window" ? "window" : "windows",
  );
}
export function monitor() {
  const clean = () => {
    if ("__TAURI_INTERNALS__" in window && useAppStore.getState().role) void refreshLogs();
  };
  clean();
  const timer = setInterval(clean, 86400000);
  const role = useAppStore.subscribe((s, p) => {
    if (s.role !== p.role) {
      ++revision;
      events.setState({ rows: [], banner: null });
      clean();
    }
  });
  const off = useSession.subscribe((s, p) => {
    if (s.phase !== p.phase) {
      if (s.phase === "connected") record("Connected", "transition");
      else if (p.started) record("Disconnected", "transition");
    }
  });
  const stop = library.subscribe((s, p) => {
    if (s.notice && s.notice !== p.notice)
      record(
        s.blocked ? "RecordingFailure" : "RecordingChanged",
        s.blocked ? "recording" : "library",
      );
  });
  return () => {
    clearInterval(timer);
    role();
    off();
    stop();
  };
}
