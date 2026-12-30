import { openPresence, closePresence, receivePresence } from "./presence";
import { loadIce, routes } from "./ice";
import { messages, connectionDetail } from "./diagnosticDetails";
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
  | { type: "dataSdp"; link: string; sdp: string }
  | { type: "heartbeat"; link: string }
  | { type: "management"; link: string; packet: Packet }
  | { type: "recording"; screen: boolean; audio: boolean; window: boolean }
  | { type: "waiting"; code: string; expires: number; advertised: boolean; remaining: number }
  | { type: "approval"; peer: Peer; request: string }
  | { type: "connected"; peer: Peer; id: string; started: number; trusted: boolean }
  | { type: "warning" | "failed"; error: string; site?: string; line?: number }
  | { type: "requested" | "permission"; permission: Source; allow: boolean }
  | { type: "pending" | "disconnected" | "reconnecting" | "remembered" };
const idle = () => ({
  selectedOnly: false,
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
export const useLan = create(() => ({
  ...idle(),
  addresses: [] as string[],
  peers: [] as Pin[],
  pin: null as Pin | null,
  local: "",
}));
const set = useLan.setState;
export async function devices() {
  try {
    const [local, pin] = await invoke<[string, Pin | null]>("lan_command", {
      request: { op: "devices" },
    });
    const peers = await invoke<Pin[]>("lan_command", { request: { op: "peers" } });
    const addresses = await invoke<string[]>("lan_command", { request: { op: "interfaces" } });
    set({ local, pin, peers, addresses });
  } catch (e) {
    record("ConnectionFailure", connectionDetail("devices", e));
    set({ error: messages.Storage });
  }
}
export function receive(e: Event) {
  if (["failed", "disconnected", "reconnecting"].includes(e.type)) {
    closePresence(e.type === "reconnecting");
    routes.setState({ audio: "", video: "" });
  }
  switch (e.type) {
    case "dataSdp":
      void receivePresence(e.link, e.sdp);
      break;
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
      record("ConnectionFailure", connectionDetail(e.site, e.error, e.line));
      session().disconnect();
      set({ ...idle(), error: messages[e.error] });
      break;
    case "warning":
      record(
        e.error === "Authentication" || e.error === "Identity"
          ? "AuthenticationFailure"
          : "ConnectionFailure",
        connectionDetail(e.site, e.error, e.line),
      );
      set({ error: messages[e.error] });
      break;
    case "disconnected":
      localStorage.setItem("dualconnect.pause", "yes");
      session().disconnect();
      set(idle());
      break;
    case "waiting":
      if (!useLan.getState().code) record("ServerStarted", "waiting");
      set({
        code: e.code,
        expires: e.expires,
        advertised: e.advertised,
        remaining: e.remaining,
        phase: "Waiting for COM 1",
      });
      break;
    case "approval":
      record("PairingRequested", "receive");
      set({
        phase: "Local approval required",
        peer: e.peer,
        request: e.request,
        code: "",
        error: "",
      });
      break;
    case "pending":
      set({ phase: "Waiting for COM 2 approval" });
      break;
    case "reconnecting":
      record("Interrupted", "receive");
      session().disconnect();
      set({ ...idle(), phase: "Reconnecting" });
      break;
    case "connected":
      localStorage.removeItem("dualconnect.pause");
      record(
        useLan.getState().phase === "Reconnecting" ? "Reconnected" : "SignalingReady",
        "receive",
      );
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
      void openPresence(
        e.id,
        !e.peer.primary,
        (sdp) => void control("dataSdp", { session: e.id, sdp }),
        e.peer,
        useLan.getState().local,
      );
      break;
    case "remembered":
      record("DevicePaired", "receive");
      set({ trusted: true });
      void devices();
      break;
    case "requested":
      set({ requested: [...useLan.getState().requested, e.permission] });
      break;
    case "permission":
      record(e.allow ? "Allowed" : "Denied", "receive");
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
  type State = { authorized: boolean; status: string; effective: string; error: string };
  const monitor = (audio: boolean) => (s: State, p: State) => {
    if (s.authorized !== p.authorized)
      record(
        audio
          ? s.authorized
            ? "AudioAuthorized"
            : "AudioStopped"
          : s.authorized
            ? "ScreenAuthorized"
            : "ScreenStopped",
        "media",
      );
    if (s.error && s.error !== p.error)
      record(
        audio ? "AudioFailure" : "VideoFailure",
        audio
          ? s.error.startsWith("Output unavailable.")
            ? "audioDevice"
            : s.error.endsWith("Check the application or playback device and select again.")
              ? "audioCapture"
              : "audio"
          : s.error.startsWith("Video failed.")
            ? "playback"
            : s.error.endsWith("Check the source and graphics support, then select again.")
              ? "capture"
              : "video",
      );
    if (s.effective && s.effective !== p.effective) record("QualityChanged", "media");
    if (s.status !== p.status) {
      if (s.status.startsWith("Recovering")) record("MediaInterrupted", "media");
      else if (s.status === "Playing")
        record(
          p.status.startsWith("Recovering")
            ? "MediaRecovered"
            : audio
              ? "AudioPlaybackStarted"
              : "VideoPlaybackStarted",
          "media",
        );
    }
  };
  const observers = [
    useVideo.subscribe(monitor(false)),
    useOutgoing.subscribe(monitor(false)),
    useAudio.subscribe(monitor(true)),
    useAudio.subscribe((s, p) => {
      if (s.sink !== p.sink && s.listening) record("PlaybackDeviceChanged", "media");
      if (!s.track && p.track) record("MediaReleased", "media");
    }),
    useVideo.subscribe((s, p) => {
      if (!s.media && p.media) record("MediaReleased", "media");
    }),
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
    closePresence();
    resetVideo();
    resetAudio();
    for (const p of off) void p.then((fn) => fn());
    set({ ...idle(), peers: [], pin: null, local: "" });
  };
}
type Command =
  | { op: "revoke"; id: string }
  | { op: "host"; port: number; name: string; selected?: string; remote?: boolean }
  | { op: "join"; address: string; code: string; name: string; selected?: string; remote?: boolean }
  | { op: "control"; action: Record<string, unknown> }
  | { op: "browse" | "cancel" | "forget" | "stopBrowse" };
export async function command(request: Command) {
  const { timeout, reconnect } = useOptions.getState();
  const opening = request.op === "host" || request.op === "join";
  if (
    request.op === "cancel" ||
    request.op === "revoke" ||
    (request.op === "control" && request.action.type === "disconnect")
  )
    localStorage.setItem("dualconnect.pause", "yes");
  const stopping = request.op === "cancel" && !!useLan.getState().code;
  if (opening) {
    set({
      ...idle(),
      selectedOnly: !!request.selected,
      phase: request.op === "host" ? "Creating" : "Connecting",
    });
    if ("__TAURI_INTERNALS__" in window) await loadIce();
    if (!["Creating", "Connecting"].includes(useLan.getState().phase)) return;
  }
  if (request.op === "browse") set({ ...idle(), phase: "Discovering" });
  try {
    await invoke("lan_command", {
      request: opening ? { ...request, retry: reconnect ? timeout : 0 } : request,
    });
    if (stopping) record("ServerStopped", "stop");
    if (request.op === "revoke") record("TrustRevoked", "command");
    if (request.op === "forget" || request.op === "revoke") await devices();
    if (request.op === "stopBrowse") set({ phase: "Disconnected", devices: [] });
  } catch (e) {
    record(
      "ConnectionFailure",
      connectionDetail(
        request.op === "join" ? "joinCommand" : request.op === "host" ? "hostCommand" : "command",
        e,
      ),
    );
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
  } catch (e) {
    record("ConnectionFailure", connectionDetail("request", e));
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

let initialized = false;
export async function resumeLocal(primary: boolean, name: string) {
  if (initialized || !("__TAURI_INTERNALS__" in window)) return;
  initialized = true;
  await devices();
  const { pin, phase, error } = useLan.getState();
  if (error || phase !== "Disconnected" || localStorage.getItem("dualconnect.pause")) return;
  if (!primary && !pin) {
    await command({ op: "host", port: 47921, name });
    return;
  }
  if (!pin || pin.peer.primary === primary || !useOptions.getState().reconnect) return;
  const selected = pin.peer.id;
  if (primary) await command({ op: "join", address: pin.address, code: "", name, selected });
  else
    await command({
      op: "host",
      port: Number(pin.address.slice(pin.address.lastIndexOf(":") + 1)),
      name,
      selected,
    });
}
