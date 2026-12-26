import { version } from "../../package.json";
import { incoming, bindManagement, type Packet } from "./management";
import { record } from "./events";
import { useAudio, audioEvent, resetAudio, type AudioEvent } from "./audio";
import { useVideo, useOutgoing, videoEvent, type VideoEvent, resetVideo } from "./video";
import { create } from "zustand";
import { listen } from "@tauri-apps/api/event";
import { invoke } from "@tauri-apps/api/core";
import { session, useSession } from "./session";
import type { Source } from "./contracts";
import { useOptions } from "./options";

type Peer = { name: string; primary: boolean; id: string };
type Pin = { peer: Peer; address: string; last: number };
type Candidate = { name: string; address: string };
type Event =
  | { type: "heartbeat"; link: string }
  | { type: "management"; link: string; packet: Packet }
  | { type: "recording"; screen: boolean; audio: boolean; window: boolean }
  | { type: "waiting"; code: string; expires: number; advertised: boolean; remaining: number }
  | { type: "approval"; peer: Peer; request: string }
  | { type: "connected"; peer: Peer; id: string; started: number; trusted: boolean }
  | { type: "warning" | "failed"; error: string }
  | { type: "requested" | "permission"; permission: Source; allow: boolean }
  | { type: "pending" | "disconnected" | "reconnecting" | "remembered" };
const messages: Record<string, string> = {
  Address: "Use an IPv4 or IPv6 address on a directly connected private subnet.",
  Port: "Choose an available port from 1024 to 65535.",
  Unreachable: "Check the address, listener and Windows Firewall private network access.",
  Timeout: "Connection timed out. Check the network and retry.",
  Protocol: "Invalid session message. Start a new session.",
  Version: "Both computers must use DualConnect " + version + ".",
  Identity:
    "TLS or pinned identity mismatch. Verify the fingerprints locally before changing trust.",
  Authentication: "Pairing failed. Check the code and remaining attempts on COM 1.",
  Expired: "Code expired. Create a fresh session.",
  Rejected: "Pairing declined on COM 1.",
  Disconnected: "Connection closed. Retry when the primary is available.",
  Busy: "Another operation is active. Cancel it first.",
  Discovery: "Discovery unavailable. Enter the address manually.",
  Storage: "Windows credential store unavailable. Check your Windows account.",
  Denied: "This role cannot perform that action.",
  Attempts: "Five attempts used. Generate a new code.",
};
const idle = () => ({
  lastContact: 0,
  phase: "Disconnected",
  error: "",
  peer: null as Peer | null,
  request: "",
  code: "",
  expires: 0,
  remaining: 0,
  advertised: false,
  trusted: false,
  recording: { screen: false, audio: false, window: false },
  requested: [] as Source[],
  awaiting: [] as Source[],
  devices: [] as Candidate[],
});
export const useLan = create(() => ({ ...idle(), pin: null as Pin | null, local: "" }));
const set = useLan.setState;
export async function devices() {
  try {
    const [local, pin] = await invoke<[string, Pin | null]>("lan_command", {
      request: { op: "devices" },
    });
    set({ local, pin });
  } catch {
    set({ error: messages.Storage });
  }
}
export function receive(e: Event) {
  switch (e.type) {
    case "heartbeat":
      if (e.link === session().id) set({ lastContact: Date.now() });
      break;
    case "management":
      void incoming(e.link, e.packet);
      break;
    case "recording":
      set({ recording: { screen: e.screen, audio: e.audio, window: e.window } });
      break;
    case "failed":
      record("ConnectionFailure");
      session().disconnect();
      set({ ...idle(), error: messages[e.error] });
      break;
    case "warning":
      set({ error: messages[e.error] });
      break;
    case "disconnected":
      session().disconnect();
      set(idle());
      break;
    case "waiting":
      set({
        code: e.code,
        expires: e.expires,
        advertised: e.advertised,
        remaining: e.remaining,
        phase: "Waiting for COM 2",
      });
      break;
    case "approval":
      set({
        phase: "Local approval required",
        peer: e.peer,
        request: e.request,
        code: "",
        error: "",
      });
      break;
    case "pending":
      set({ phase: "Waiting for COM 1 approval" });
      break;
    case "reconnecting":
      record("Interrupted");
      session().disconnect();
      set({ ...idle(), phase: "Reconnecting" });
      break;
    case "connected":
      session().disconnect();
      useSession.setState({
        phase: "connected",
        peer: e.peer.name,
        id: e.id,
        started: e.started * 1000,
      });
      set({
        ...idle(),
        phase: "Connected",
        lastContact: Date.now(),
        peer: e.peer,
        trusted: e.trusted,
      });
      break;
    case "remembered":
      set({ trusted: true });
      void devices();
      break;
    case "requested":
      set({ requested: [...useLan.getState().requested, e.permission] });
      break;
    case "permission":
      record(e.allow ? "Allowed" : "Denied");
      useSession.setState((s) => ({ allowed: { ...s.allowed, [e.permission]: e.allow } }));
      set((s) => ({
        requested: s.requested.filter((k) => k !== e.permission),
        awaiting: s.awaiting.filter((k) => k !== e.permission),
      }));
      break;
  }
}
export function bindLan() {
  if (!("__TAURI_INTERNALS__" in window)) return;
  const cleanup = bindManagement();
  const monitorMedia = (s: { authorized: boolean }, p: { authorized: boolean }) => {
    if (s.authorized !== p.authorized) record(s.authorized ? "MediaStarted" : "MediaStopped");
  };
  const observers = [
    useVideo.subscribe(monitorMedia),
    useOutgoing.subscribe(monitorMedia),
    useAudio.subscribe(monitorMedia),
  ];
  const off = [
    listen<Event | VideoEvent | AudioEvent>("lan-state", ({ payload }) =>
      !("session" in payload)
        ? receive(payload)
        : payload.type === "audio" ||
            payload.type === "audioSources" ||
            payload.type === "audioError"
          ? audioEvent(payload)
          : videoEvent(payload),
    ),
    listen<Candidate[]>("lan-devices", (e) => set({ devices: e.payload })),
  ];
  return () => {
    cleanup();
    observers.forEach((stop) => stop());
    resetVideo();
    resetAudio();
    for (const p of off) void p.then((fn) => fn());
    set({ ...idle(), pin: null, local: "" });
  };
}
type Command =
  | { op: "host"; port: number; name: string }
  | { op: "join"; address: string; code: string; name: string }
  | { op: "control"; action: Record<string, unknown> }
  | { op: "browse" | "cancel" | "forget" | "stopBrowse" };
export async function command(request: Command) {
  const { timeout, reconnect } = useOptions.getState();
  const opening = request.op === "host" || request.op === "join";
  if (opening) set({ ...idle(), phase: request.op === "host" ? "Creating" : "Connecting" });
  if (request.op === "browse") set({ ...idle(), phase: "Discovering" });
  try {
    await invoke("lan_command", {
      request: opening ? { ...request, retry: reconnect ? timeout : 0 } : request,
    });
    if (request.op === "forget") await devices();
    if (request.op === "stopBrowse") set({ phase: "Disconnected", devices: [] });
  } catch (e) {
    set({
      error: messages[String(e)] || "Native connection unavailable.",
      ...(opening || request.op === "browse" ? { phase: "Disconnected" } : {}),
    });
  }
}
export async function requestAccess(permission: Source) {
  const link = session().id;
  if (!link || useLan.getState().awaiting.includes(permission)) return;
  set((s) => ({ awaiting: [...s.awaiting, permission] }));
  try {
    await invoke("lan_command", {
      request: { op: "control", action: { type: "request", permission } },
    });
  } catch {
    if (session().id === link)
      set((s) => ({
        awaiting: s.awaiting.filter((k) => k !== permission),
        error: "Request unavailable",
      }));
  }
}
export const control = (type: string, fields: Record<string, unknown> = {}) =>
  command({ op: "control", action: { type, ...fields } });
export function endpoint(ip: string, port: number) {
  return (ip.includes(":") ? "[" + ip + "]" : ip) + ":" + port;
}
