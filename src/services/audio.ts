import { observeTransport } from "./mediaLifecycle";
import { routes } from "./ice";
import { sampleReader } from "./rtpMetrics";
import { mediaPeer } from "./ice";
import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { session, useSession } from "./session";
import { useOptions, saveOptions } from "./options";
export const profiles = {
  Performance: "Mono · 48 kbps",
  Balanced: "Stereo · 96 kbps",
  High: "Stereo · 128 kbps",
};
type Profile = keyof typeof profiles;
type Signal = { source: number } & (
  | { kind: "ready"; application: boolean }
  | { kind: "offer"; ticket: number; sdp: string; profile: Profile }
  | { kind: "answer"; ticket: number; sdp: string }
  | { kind: "quality" | "live"; profile: Profile }
  | { kind: "stopped" | "suspend" }
);
type Sources = { build: number; labels: string[]; endpoints: number };
export type AudioEvent = { session: string } & (
  | { type: "audioSources"; source: number; sources: Sources }
  | { type: "audioError"; error: string }
  | { type: "audio"; signal: Signal }
);
type Command =
  | { kind: "list" | "stop" }
  | { kind: "start"; source: number; index: number }
  | { kind: "viewer"; signal: Signal };
const initial = () => ({
  source: 0,
  list: null as Sources | null,
  index: -1,
  label: "",
  authorized: false,
  status: "Disabled",
  error: "",
  track: null as MediaStreamTrack | null,
  recordOnly: false,
  listening: false,
  level: null as number | null,
  stats: "",
  effective: "",
  sink: "",
});
export const useAudio = create(() => ({
  ...initial(),
  profile: "High" as Profile,
  muted: localStorage.getItem("audio.muted") === "true",
}));
const set = useAudio.setState,
  get = useAudio.getState;
let unwatch: (() => void) | undefined;
let pc: RTCPeerConnection | undefined,
  player: HTMLAudioElement | undefined,
  ticket = 0,
  timer = 0,
  deadline = 0;
export function audioCommand(command: Command) {
  const id = session().id;
  if (!id || session().phase !== "connected") return;
  if (command.kind === "list") set({ ...initial(), status: "Checking playback sources" });
  void invoke("lan_command", {
    request: { op: "control", action: { type: "audio", session: id, command } },
  }).catch(() => {
    if (session().id === id) set({ error: "Audio command failed. Retry or disconnect." });
  });
}
function signal(value: Signal) {
  audioCommand({ kind: "viewer", signal: value });
}
function release() {
  clearTimeout(deadline);
  clearInterval(timer);
  const old = pc;
  pc = undefined;
  unwatch?.();
  unwatch = undefined;
  routes.setState({ audio: "" });
  old?.close();
  get().track?.stop();
  if (player) {
    player.onerror = null;
    player.onplaying = null;
    player.pause();
    player.srcObject = null;
    player = undefined;
  }
}
export function resetAudio() {
  release();
  set(initial());
}
export function stopListening(error = "") {
  if (
    !error &&
    get().track &&
    get().listening &&
    session().allowed.recordAudio &&
    session().allowed.record &&
    player
  ) {
    player.muted = true;
    set({ listening: false, recordOnly: true, status: "Recording audio" });
    return;
  }
  if (pc && get().authorized) signal({ kind: "suspend", source: get().source });
  release();
  set({
    track: null,
    recordOnly: false,
    listening: false,
    status: error ? "Interrupted" : "Available",
    level: null,
    error,
    stats: "",
    effective: "",
    sink: "",
  });
}
function failed(current: RTCPeerConnection) {
  if (pc === current)
    stopListening("Check your playback device and network route, then play again.");
}
export function audioEvent(e: AudioEvent) {
  if (e.session !== session().id || session().phase !== "connected") return;
  if (e.type === "audioSources") {
    set({ ...initial(), list: e.sources, source: e.source, status: "Choose an audio source" });
    return;
  }
  if (e.type === "audioError") {
    resetAudio();
    set({ error: e.error + " · Check the application or playback device and select again." });
    return;
  }
  const s = e.signal;
  if (s.kind === "ready") {
    const a = get();
    if (a.authorized || (a.list && s.source !== a.source)) return;
    set({
      source: s.source,
      label: a.list?.labels[a.index] ?? (s.application ? "Application audio" : "System audio"),
      authorized: true,
      status: a.list ? "Authorized · waiting for listener" : "Available",
      list: null,
      error: "",
    });
    return;
  }
  if (s.source !== get().source) return;
  if (s.kind === "stopped") {
    resetAudio();
    return;
  }
  if (!get().authorized) return;
  if (s.kind === "live")
    set({
      effective: profiles[s.profile],
      status: get().index >= 0 ? "Sharing audio" : get().status,
    });
  if (s.kind === "suspend") set({ status: "Authorized · playback suspended", effective: "" });
  if (s.kind === "answer" && pc && ticket === s.ticket) {
    const current = pc;
    void current.setRemoteDescription({ type: "answer", sdp: s.sdp }).catch(() => failed(current));
  }
}
export function setProfile(profile: Profile) {
  set({ profile });
  if (pc) signal({ kind: "quality", source: get().source, profile });
}
export function playback(volume: number, muted: boolean) {
  if (player) {
    player.volume = volume / 100;
    player.muted = get().recordOnly || muted;
  }
  set({ muted });
  try {
    localStorage.setItem("audio.muted", String(muted));
    saveOptions({ ...useOptions.getState(), volume });
  } catch {
    set({ error: "Unable to save playback preferences." });
  }
}
export async function output(id: string) {
  const el = player;
  if (!el) return;
  try {
    await el.setSinkId(id);
    if (player === el) set({ sink: id, error: "" });
  } catch {
    if (player === el) set({ error: "Output unavailable. Choose another playback device." });
  }
}
useSession.subscribe((s, p) => {
  if (s.id !== p.id || (s.phase !== "connected" && p.phase === "connected")) resetAudio();
});

// A positive RMS reading must never round down to the silent state.
export function activity(level: number) {
  if (!Number.isFinite(level) || level < 0) return null;
  return level === 0 ? 0 : Math.max(0.01, Math.round(10000 * Math.min(level, 1)) / 100);
}
function measure(current: RTCPeerConnection) {
  const read = sampleReader("audio");
  let busy = false;
  timer = window.setInterval(async () => {
    if (document.hidden || busy || current !== pc || !document.querySelector("[data-audio-meter]"))
      return;
    busy = true;
    try {
      const stats = await current.getStats();
      if (pc !== current) return;
      let level: number | null = null;
      stats.forEach((v) => {
        if (v.type === "inbound-rtp" && v.kind === "audio" && typeof v.audioLevel === "number")
          level = activity(v.audioLevel);
      });
      set({ level, stats: read(stats) });
    } catch {
      if (pc === current) set({ level: null, stats: "" });
    } finally {
      busy = false;
    }
  }, 400);
}
export async function listenAudio(recordOnly = false) {
  const { authorized, source, index } = get();
  if (pc && get().recordOnly && !recordOnly && player) {
    player.muted = get().muted;
    set({ recordOnly: false, listening: true, status: "Playing" });
    return;
  }
  if (!authorized || index >= 0 || pc) return;
  let current: RTCPeerConnection | undefined;
  try {
    const receiver = mediaPeer("audio");
    current = receiver;
    pc = receiver;
    set({ status: "Negotiating Opus", listening: !recordOnly, recordOnly: recordOnly, error: "" });
    ticket = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
    deadline = window.setTimeout(() => failed(receiver), 20000);
    unwatch = observeTransport(
      receiver,
      () => failed(receiver),
      (active) => {
        if (pc === receiver)
          set({
            status: active
              ? "Recovering audio"
              : get().recordOnly
                ? "Recording audio"
                : player
                  ? "Playing"
                  : "Negotiating Opus",
          });
      },
    );
    receiver.ontrack = ({ track, receiver: rtp }) => {
      if (pc !== receiver || track.kind !== "audio" || player) return;
      track.onended = () => failed(receiver);
      alignPlayout(rtp);
      const el = new Audio();
      player = el;
      el.muted = recordOnly || get().muted;
      el.volume = useOptions.getState().volume / 100;
      el.srcObject = new MediaStream([track]);
      set({ track });
      el.onerror = () => failed(receiver);
      el.onplaying = () => {
        if (pc === receiver) {
          clearTimeout(deadline);
          set({ status: get().recordOnly ? "Recording audio" : "Playing", error: "" });
        }
      };
      measure(receiver);
      void el.play().catch(() => failed(receiver));
    };
    const transceiver = receiver.addTransceiver("audio", { direction: "recvonly" });
    const codecs = RTCRtpReceiver.getCapabilities("audio")?.codecs.filter(
      (c) => c.mimeType.toLowerCase() === "audio/opus",
    );
    if (!codecs?.length) throw Error();
    transceiver.setCodecPreferences(codecs);
    const offer = await receiver.createOffer();
    if (pc !== receiver) return;
    offer.sdp = offer.sdp?.replace(
      /(a=fmtp:\d+ [^\r\n]*useinbandfec=1)/,
      "$1;stereo=1;sprop-stereo=1",
    );
    await receiver.setLocalDescription(offer);
    if (pc !== receiver) return;
    const sdp = offer.sdp
      ?.split("\r\n")
      .filter((l) => !l.startsWith("a=candidate:"))
      .join("\r\n");
    if (!sdp || sdp.length > 12000) throw Error();
    signal({ kind: "offer", source, ticket, sdp, profile: get().profile });
  } catch {
    if (current) failed(current);
    else set({ error: "WebRTC audio unavailable." });
  }
}
// Match native capture timing with a common browser jitter target, without a second buffer.
export function alignPlayout(receiver: RTCRtpReceiver) {
  try {
    if ("jitterBufferTarget" in receiver) receiver.jitterBufferTarget = 90;
  } catch {
    /* Browser controls its own delay on older WebView2. */
  }
}
