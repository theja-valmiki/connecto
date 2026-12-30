import { streamHeight } from "./options";
import { record } from "./events";
import { observeTransport } from "./mediaLifecycle";
import { routes } from "./ice";
import { mediaPeer } from "./ice";
import { listen } from "@tauri-apps/api/event";
import { library } from "./recordings";
import { desktop } from "./windows";
import { useAudio, audioCommand } from "./audio";
import { alignPlayout } from "./audio";
import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { session, useSession } from "./session";
import { useMedia, mediaDefaults } from "./media";

type Quality = { height: number; fps: number; adaptive: boolean };
type Signal = { source: number } & (
  | { kind: "ready" | "stopped" | "suspend" }
  | { kind: "minimized"; paused: boolean }
  | { kind: "offer"; ticket: number; sdp: string; quality: Quality }
  | { kind: "quality"; quality: Quality }
  | { kind: "answer"; ticket: number; sdp: string }
  | { kind: "live"; width: number; height: number; fps: number; rate: number; hardware: boolean }
);
export type VideoEvent = { session: string } & (
  | { type: "choices"; source: number; labels: string[] }
  | { type: "picked"; source: number; name: string }
  | { type: "captureError"; error: string }
  | { type: "video"; outgoing: boolean; signal: Signal }
);
type Call =
  | { kind: "pick" | "stop" }
  | { kind: "select"; source: number; index: number }
  | { kind: "configure"; source: number; quality: Quality }
  | { kind: "change"; source: number }
  | { kind: "start"; source: number; quality?: Quality }
  | { kind: "viewer"; signal: Signal };
const initial = () => ({
  source: 0,
  name: "",
  labels: [] as string[],
  minimized: false,
  rate: 0,
  authorized: false,
  status: "Not sharing",
  error: "",
  effective: "",
  media: null as MediaStream | null,
  stats: "",
});
export const useVideo = create(initial);
export const useOutgoing = create(initial);
export const useWindowQuality = create(() => ({ ...mediaDefaults }));
const set = useVideo.setState;
const sendState = useOutgoing.setState;
let unwatch: (() => void) | undefined;
let receiver: RTCPeerConnection | undefined,
  ticket = 0,
  alarm = 0,
  users = 0,
  detach = false;
const detached = location.search === "?detached";
let bus: BroadcastChannel | undefined;
export function requested(m = useMedia.getState()): Quality {
  return {
    height: streamHeight(m.resolution),
    fps: m.fps,
    adaptive: m.adaptive,
  };
}
export function callVideo(command: Call) {
  const id = session().id;
  if (!id) return;
  if (command.kind === "pick") sendState({ status: "Choosing source", error: "" });
  if (command.kind === "stop") sendState({ status: "Stopping" });
  void invoke("lan_command", {
    request: { op: "control", action: { type: "video", session: id, command } },
  }).catch(() => {
    if (session().id === id)
      (command.kind === "viewer" ? set : sendState)({
        error: "Video command failed. Retry or disconnect.",
      });
  });
}
export function sendSignal(signal: Signal) {
  if (detached) bus?.postMessage({ kind: "send", signal });
  else callVideo({ kind: "viewer", signal });
}
function closeReceiver(suspend: boolean) {
  const pc = receiver;
  receiver = undefined;
  unwatch?.();
  unwatch = undefined;
  routes.setState({ video: "" });
  clearTimeout(alarm);
  pc?.close();
  useVideo
    .getState()
    .media?.getTracks()
    .forEach((t) => t.stop());
  const { source, authorized } = useVideo.getState();
  if (suspend && pc && authorized) sendSignal({ kind: "suspend", source });
  set({
    media: null,
    stats: "",
    ...(suspend && authorized
      ? { rate: 0, effective: "", status: "Authorized · viewer suspended" }
      : {}),
  });
}
export function resetVideo() {
  sendState(initial());
  resetReceiver();
}
function resetReceiver() {
  closeReceiver(false);
  detach = false;
  set(initial());
  if (!detached) bus?.postMessage({ kind: "reset" });
}
export function videoEvent(e: VideoEvent) {
  if (e.session !== session().id || session().phase !== "connected") return;
  if (e.type === "choices") {
    sendState({ ...initial(), source: e.source, labels: e.labels, status: "Choose a window" });
    return;
  }
  if (e.type === "picked") {
    sendState({
      ...initial(),
      source: e.source,
      name: e.name || "Selected Windows source",
      status: "Confirm source",
    });
    return;
  }
  if (e.type === "captureError") {
    sendState(initial());
    if (e.error !== "Cancelled")
      sendState({
        error: e.error + " · Check the source and graphics support, then select again.",
      });
    return;
  }
  const s = e.signal;
  const store = e.outgoing ? useOutgoing : useVideo;
  const update = store.setState;
  const current = store.getState();
  if (s.kind === "ready") {
    if (current.authorized || (e.outgoing && s.source !== current.source)) return;
    update({
      authorized: true,
      source: s.source,
      status: e.outgoing ? "Authorized · waiting for viewer" : "Available",
      error: "",
    });
    if (!e.outgoing && users && !detach) void startReceiver();
  } else if (s.source === current.source) {
    if (s.kind === "stopped") {
      if (e.outgoing) sendState(initial());
      else resetReceiver();
      return;
    }
    if (s.kind === "minimized") {
      if (!e.outgoing && s.paused) clearTimeout(alarm);
      update({
        minimized: s.paused,
        status: s.paused
          ? "Paused · window minimized"
          : current.authorized
            ? e.outgoing
              ? "Authorized"
              : current.media
                ? "Playing"
                : "Available"
            : "Confirm source",
        rate: 0,
        effective: "",
      });
    }
    if (s.kind === "live") {
      if (!current.effective || current.effective.includes("Hardware") !== s.hardware)
        record(s.hardware ? "HardwareEncoder" : "SoftwareEncoder", "encoder");
      update({
        status: e.outgoing ? "Sending video" : current.status,
        minimized: false,
        rate: s.rate,
        effective:
          s.width +
          " × " +
          s.height +
          " · " +
          s.fps +
          " FPS target · " +
          (s.rate / 1e6).toFixed(2) +
          " Mbps target · " +
          (s.hardware ? "Hardware" : "Software"),
      });
    }
    if (s.kind === "suspend")
      update({ status: "Authorized · viewer suspended", effective: "", rate: 0 });
    if (s.kind === "answer") {
      if (detach) bus?.postMessage({ kind: "answer", signal: s });
      else answer(s);
    }
  }
}
function answer(s: Extract<Signal, { kind: "answer" }>) {
  const pc = receiver;
  if (!pc || s.ticket !== ticket) return;
  void pc.setRemoteDescription({ type: "answer", sdp: s.sdp }).catch(() => {
    if (receiver === pc) playbackFailed();
  });
}
export function playbackFailed() {
  closeReceiver(true);
  set({
    status: "Interrupted",
    error: "Video failed. Check H.264 support and the selected network route, then retry.",
  });
}
export async function startReceiver() {
  const { source, authorized } = useVideo.getState();
  if (!authorized || !users || receiver || detach) return;
  set({ status: "Negotiating video", error: "" });
  let attempt: RTCPeerConnection | undefined;
  try {
    const pc = mediaPeer("video");
    attempt = pc;
    receiver = pc;
    ticket = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
    alarm = window.setTimeout(() => {
      if (receiver === pc) playbackFailed();
    }, 20000);
    unwatch = observeTransport(
      pc,
      () => {
        if (receiver === pc) playbackFailed();
      },
      (active) => {
        if (receiver === pc)
          set({
            status: active
              ? "Recovering video"
              : useVideo.getState().media
                ? "Playing"
                : "Waiting for video",
          });
      },
    );
    pc.ontrack = (e) => {
      if (pc !== receiver || e.track.kind !== "video") return;
      alignPlayout(e.receiver);
      e.track.onended = () => {
        if (pc === receiver) playbackFailed();
      };
      e.track.onunmute = () => {
        if (pc === receiver) clearTimeout(alarm);
      };
      set({ media: new MediaStream([e.track]), status: "Waiting for first frame" });
    };
    const transceiver = pc.addTransceiver("video", { direction: "recvonly" });
    const codecs = RTCRtpReceiver.getCapabilities("video")?.codecs.filter(
      (c) => c.mimeType.toLowerCase() === "video/h264",
    );
    if (!codecs?.length) throw Error();
    transceiver.setCodecPreferences(codecs);
    const offer = await pc.createOffer();
    if (receiver !== pc) return;
    await pc.setLocalDescription(offer);
    if (receiver !== pc) return;
    const sdp = offer.sdp
      ?.split("\r\n")
      .filter((l) => !l.startsWith("a=candidate:"))
      .join("\r\n");
    if (!sdp || sdp.length > 12000) throw Error();
    sendSignal({ kind: "offer", sdp, source, ticket, quality: requested() });
  } catch {
    if (receiver === attempt && useVideo.getState().source === source) playbackFailed();
  }
}
export function presented() {
  clearTimeout(alarm);
  set({ status: "Playing", error: "" });
}
export function watchVideo() {
  users++;
  let released = false;
  void startReceiver();
  return () => {
    if (released) return;
    released = true;
    users--;
    queueMicrotask(() => {
      if (!users) closeReceiver(true);
    });
  };
}
export function statsPeer() {
  return receiver;
}
useSession.subscribe((s, p) => {
  if (s.id !== p.id || (s.phase !== "connected" && p.phase === "connected")) resetVideo();
});

export function viewerBridge(client = false) {
  const channel = new BroadcastChannel("dualconnect-video");
  bus = channel;
  let mirror = 0,
    copying = false;
  let canvas: HTMLCanvasElement | undefined;
  function mirrorReceiver() {
    const player = document.querySelector<HTMLVideoElement>(
      "video[aria-label='Incoming shared video']",
    );
    if (!player || player.readyState < 2 || copying || !useVideo.getState().authorized) return;
    copying = true;
    void createImageBitmap(player)
      .then((frame) => {
        try {
          if (mirror && useVideo.getState().authorized)
            channel.postMessage({ kind: "mirror", frame });
        } finally {
          frame.close();
        }
      })
      .catch(() => {})
      .finally(() => {
        copying = false;
      });
  }
  function release() {
    clearInterval(mirror);
    mirror = 0;
    if (!detach) {
      desktop.setState({ viewer: false });
      return;
    }
    detach = false;
    desktop.setState({ viewer: false });
    void startReceiver();
  }
  function indicators() {
    if (detach || mirror)
      channel.postMessage({
        kind: "indicators",
        recording:
          library.getState().screen ||
          library.getState().window ||
          useSession.getState().allowed.record ||
          useSession.getState().allowed.windowRecord,
        client,
        sharing: useOutgoing.getState().authorized,
        audio: client && useAudio.getState().authorized,
      });
  }
  const unsubs = detached
    ? []
    : [
        library.subscribe(indicators),
        useSession.subscribe(indicators),
        useOutgoing.subscribe((a, b) => {
          if (a.authorized !== b.authorized) indicators();
        }),
        useAudio.subscribe((a, b) => {
          if (a.authorized !== b.authorized) indicators();
        }),
      ];
  const closed =
    !detached && "__TAURI_INTERNALS__" in window ? listen("viewer-closed", release) : null;
  channel.onmessage = ({ data }) => {
    if (detached) {
      if (data.kind === "mirror") {
        const frame = data.frame as ImageBitmap;
        try {
          if (!canvas) {
            canvas = document.createElement("canvas");
            canvas.width = frame.width;
            canvas.height = frame.height;
            set({ media: canvas.captureStream(20), status: "Playing", authorized: true });
          }
          if (canvas.width !== frame.width || canvas.height !== frame.height) {
            canvas.width = frame.width;
            canvas.height = frame.height;
          }
          canvas.getContext("2d")?.drawImage(frame, 0, 0);
        } finally {
          frame.close();
        }
      }
      if (data.kind === "indicators")
        viewIndicators.setState({
          recording: data.recording,
          client: data.client,
          sharing: data.sharing,
          audio: data.audio,
        });
      if (data.kind === "answer") answer(data.signal);
      if (data.kind === "reset") resetVideo();
      if (data.kind === "bind") {
        set({ source: data.source, authorized: true });
        void startReceiver();
      }
    } else if (data.kind === "open" && useVideo.getState().authorized) {
      if (!client && useSession.getState().allowed.record) {
        clearInterval(mirror);
        mirror = window.setInterval(mirrorReceiver, 66);
        desktop.setState({ viewer: true });
        indicators();
        return;
      }
      detach = true;
      desktop.setState({ viewer: true });
      indicators();
      closeReceiver(true);
      channel.postMessage({ kind: "bind", source: useVideo.getState().source });
    } else if (data.kind === "stopLocal" && (detach || mirror)) callVideo({ kind: "stop" });
    else if (data.kind === "stopAudio" && detach && client) audioCommand({ kind: "stop" });
    else if (data.kind === "closed") release();
    else if (data.kind === "send" && detach && data.signal?.source === useVideo.getState().source) {
      const signal = data.signal;
      sendSignal(signal.kind === "offer" ? { ...signal, quality: requested() } : signal);
    }
  };
  function closing() {
    channel.postMessage({ kind: "closed" });
  }
  if (detached) {
    channel.postMessage({ kind: "open" });
    window.addEventListener("pagehide", closing);
  }
  return () => {
    if (detached) {
      window.removeEventListener("pagehide", closing);
      closing();
    }
    unsubs.forEach((off) => off());
    desktop.setState({ viewer: false });
    void closed?.then((fn) => fn());
    canvas = undefined;
    clearInterval(mirror);
    mirror = 0;
    channel.close();
    bus = undefined;
    release();
  };
}

export const viewIndicators = create(() => ({
  recording: false,
  client: false,
  sharing: false,
  audio: false,
}));
export function stopLocal(audio = false) {
  bus?.postMessage({ kind: audio ? "stopAudio" : "stopLocal" });
}
