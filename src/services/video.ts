import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { session, useSession } from "./session";
import { useMedia } from "./media";

type Quality = { height: number; fps: number; adaptive: boolean };
type Signal = { source: number } & (
  | { kind: "ready" | "stopped" | "suspend" }
  | { kind: "offer"; ticket: number; sdp: string; quality: Quality }
  | { kind: "quality"; quality: Quality }
  | { kind: "answer"; ticket: number; sdp: string }
  | { kind: "live"; width: number; height: number; fps: number; rate: number; hardware: boolean }
);
export type VideoEvent = { session: string } & (
  | { type: "picked"; source: number; name: string }
  | { type: "captureError"; error: string }
  | { type: "video"; signal: Signal }
);
type Call =
  | { kind: "pick" | "stop" }
  | { kind: "start"; source: number }
  | { kind: "viewer"; signal: Signal };
const initial = () => ({
  source: 0,
  name: "",
  authorized: false,
  status: "Not sharing",
  error: "",
  effective: "",
  media: null as MediaStream | null,
  stats: "",
});
export const useVideo = create(initial);
const set = useVideo.setState;
let receiver: RTCPeerConnection | undefined,
  ticket = 0,
  alarm = 0,
  users = 0,
  detach = false;
const detached = location.search === "?detached";
let bus: BroadcastChannel | undefined;
export function requested(): Quality {
  const m = useMedia.getState();
  return {
    height: m.resolution === "Original" ? 0 : parseInt(m.resolution, 10),
    fps: m.fps,
    adaptive: m.adaptive,
  };
}
export function callVideo(command: Call) {
  const id = session().id;
  if (!id) return;
  if (command.kind === "pick") set({ status: "Choosing source", error: "" });
  if (command.kind === "stop") set({ status: "Stopping" });
  void invoke("lan_command", {
    request: { op: "control", action: { type: "video", session: id, command } },
  }).catch(() => {
    if (session().id === id) set({ error: "Screen command failed. Retry or disconnect." });
  });
}
export function sendSignal(signal: Signal) {
  if (detached) bus?.postMessage({ kind: "send", signal });
  else callVideo({ kind: "viewer", signal });
}
function closeReceiver(suspend: boolean) {
  const pc = receiver;
  receiver = undefined;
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
    ...(suspend && authorized ? { status: "Authorized · viewer suspended" } : {}),
  });
}
export function resetVideo() {
  closeReceiver(false);
  detach = false;
  set(initial());
  if (!detached) bus?.postMessage({ kind: "reset" });
}
export function videoEvent(e: VideoEvent) {
  if (e.session !== session().id || session().phase !== "connected") return;
  if (e.type === "picked") {
    set({
      ...initial(),
      source: e.source,
      name: e.name || "Selected Windows source",
      status: "Confirm source",
    });
    return;
  }
  if (e.type === "captureError") {
    resetVideo();
    if (e.error !== "Cancelled")
      set({ error: e.error + " · Check the source and graphics support, then select again." });
    return;
  }
  const s = e.signal;
  if (s.kind === "ready") {
    set({
      authorized: true,
      source: s.source,
      status: "Authorized · waiting for viewer",
      error: "",
    });
    if (session().peer && session().id && users && !detach) void startReceiver();
  } else if (s.kind === "stopped") {
    resetVideo();
  } else if (s.source === useVideo.getState().source) {
    if (s.kind === "live")
      set({
        status: useVideo.getState().name ? "Sending video" : useVideo.getState().status,
        effective:
          s.width +
          " × " +
          s.height +
          " · " +
          s.fps +
          " FPS target · " +
          (s.rate / 1e6).toFixed(2) +
          " Mbps target · " +
          (s.hardware ? "Hardware preferred" : "Software"),
      });
    if (s.kind === "suspend") set({ status: "Authorized · viewer suspended", effective: "" });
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
    error: "Video failed. Check H.264 support and private LAN access, then retry.",
  });
}
export async function startReceiver() {
  const { source, authorized } = useVideo.getState();
  if (!authorized || !users || receiver || detach) return;
  set({ status: "Negotiating video", error: "" });
  let attempt: RTCPeerConnection | undefined;
  try {
    const pc = new RTCPeerConnection({ iceServers: [], bundlePolicy: "max-bundle" });
    attempt = pc;
    receiver = pc;
    ticket = crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
    alarm = window.setTimeout(() => {
      if (receiver === pc) playbackFailed();
    }, 20000);
    pc.onconnectionstatechange = () => {
      if (receiver === pc && ["failed", "closed", "disconnected"].includes(pc.connectionState))
        playbackFailed();
    };
    pc.ontrack = (e) => {
      if (pc !== receiver || e.track.kind !== "video") return;
      e.track.onended = () => {
        if (pc === receiver) playbackFailed();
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
  void startReceiver();
  return () => {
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

export function viewerBridge() {
  const channel = new BroadcastChannel("dualconnect-video");
  bus = channel;
  function release() {
    if (!detach) return;
    detach = false;
    void startReceiver();
  }
  channel.onmessage = ({ data }) => {
    if (detached) {
      if (data.kind === "answer") answer(data.signal);
      if (data.kind === "reset") resetVideo();
      if (data.kind === "bind") {
        set({ source: data.source, authorized: true });
        void startReceiver();
      }
    } else if (data.kind === "open" && useVideo.getState().authorized) {
      detach = true;
      closeReceiver(true);
      channel.postMessage({ kind: "bind", source: useVideo.getState().source });
    } else if (data.kind === "closed") release();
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
    channel.close();
    bus = undefined;
    release();
  };
}
