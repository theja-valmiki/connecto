import {
  videoEvent,
  useVideo,
  useOutgoing,
  useWindowQuality,
  requested,
  watchVideo,
} from "@services/video";
import { afterEach, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { command, endpoint, receive, useLan } from "@services/lan";
import { session } from "@services/session";
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
afterEach(() => receive({ type: "disconnected" }));
it("preserves literal IPv6 and never sends a hostname for a discovered IPv4", () => {
  expect(endpoint("fd00::1", 47921)).toBe("[fd00::1]:47921");
  expect(endpoint("192.168.1.8", 47921)).toBe("192.168.1.8:47921");
});
it("never synthesizes connection success on IPC failure", async () => {
  vi.mocked(invoke).mockRejectedValueOnce("Unreachable");
  await command({ op: "join", name: "PC", address: "127.0.0.1:47921", code: "123456" });
  expect(session().phase).toBe("disconnected");
  expect(useLan.getState().error).toContain("Firewall");
});
it("projects authorization separately from active media and clears it on link loss", () => {
  receive({
    type: "connected",
    peer: { id: "test", primary: true, name: "PC" },
    id: "new",
    started: 5,
    trusted: true,
  });
  expect(session().allowed.screen).toBe(false);
  receive({ type: "permission", permission: "screen", allow: true });
  expect(session().allowed.screen).toBe(true);
  expect(session().active.screen).toBe(false);
  receive({ type: "reconnecting" });
  expect(session().allowed.screen).toBe(false);
  expect(session().id).toBe("");
});

it("requires confirmation and discards authorization on reconnect", () => {
  receive({
    type: "connected",
    peer: { id: "other", primary: false, name: "PC" },
    id: "new",
    started: 1,
    trusted: true,
  });
  videoEvent({ session: "new", type: "picked", name: "Display", source: 1 });
  expect(useOutgoing.getState().authorized).toBe(false);
  const signal = { kind: "ready" as const, source: 1 };
  videoEvent({ session: "old", type: "video", outgoing: true, signal });
  expect(useOutgoing.getState().authorized).toBe(false);
  videoEvent({ session: "new", type: "video", outgoing: true, signal });
  expect(useOutgoing.getState().authorized).toBe(true);
  receive({ type: "reconnecting" });
  expect(useOutgoing.getState().source).toBe(0);
  expect(useOutgoing.getState().authorized).toBe(false);
});

function connectBoth() {
  receive({
    type: "connected",
    peer: { id: "other", primary: true, name: "PC" },
    id: "pair",
    started: 1,
    trusted: true,
  });
  videoEvent({ type: "choices", session: "pair", labels: ["Editor", "Browser"], source: 1 });
  expect(useOutgoing.getState().authorized).toBe(false);
  videoEvent({ type: "picked", session: "pair", name: "Editor", source: 1 });
  for (const outgoing of [false, true])
    videoEvent({ type: "video", session: "pair", outgoing, signal: { kind: "ready", source: 1 } });
}
it("keeps identically numbered sources independent on minimization and capture failure", () => {
  connectBoth();
  videoEvent({
    type: "video",
    session: "pair",
    outgoing: true,
    signal: { kind: "minimized", source: 1, paused: true },
  });
  expect(useOutgoing.getState().minimized).toBe(true);
  expect(useVideo.getState().minimized).toBe(false);
  videoEvent({ type: "captureError", session: "pair", error: "SourceClosed" });
  expect(useOutgoing.getState().authorized).toBe(false);
  expect(useVideo.getState().authorized).toBe(true);
  expect(useVideo.getState().error).toBe("");
});
it("incoming stop, viewer failure and stale events cannot revoke local sharing", async () => {
  connectBoth();
  vi.mocked(invoke).mockResolvedValue(undefined);
  const close = watchVideo();
  await Promise.resolve();
  close();
  videoEvent({
    type: "video",
    session: "pair",
    outgoing: true,
    signal: { kind: "stopped", source: 2 },
  });
  videoEvent({
    type: "video",
    session: "pair",
    outgoing: false,
    signal: { kind: "stopped", source: 1 },
  });
  expect(useVideo.getState().authorized).toBe(false);
  expect(useOutgoing.getState().name).toBe("Editor");
  expect(useOutgoing.getState().authorized).toBe(true);
  receive({ type: "reconnecting" });
  expect(useOutgoing.getState().source).toBe(0);
  expect(useVideo.getState().source).toBe(0);
});
it("configures the outgoing window without changing incoming quality", () => {
  const previous = requested(),
    orig = useWindowQuality.getState();
  useWindowQuality.setState({ resolution: "360p", fps: 15, adaptive: false });
  expect(requested(useWindowQuality.getState())).toEqual({ height: 360, fps: 15, adaptive: false });
  expect(requested()).toEqual(previous);
  useWindowQuality.setState(orig);
});

it("releases the receiver on last close and keeps authorization for a new offer", async () => {
  connectBoth();
  const closePeer = vi.fn();
  class Receiver extends EventTarget {
    close = closePeer;
    addTransceiver() {
      return { setCodecPreferences: vi.fn() };
    }
    async createOffer() {
      return { sdp: "v=0\r\n" };
    }
    async setLocalDescription() {}
  }
  vi.stubGlobal("RTCPeerConnection", Receiver);
  vi.stubGlobal("RTCRtpReceiver", {
    getCapabilities: () => ({ codecs: [{ mimeType: "video/H264" }] }),
  });
  vi.mocked(invoke).mockResolvedValue(undefined);
  try {
    const close = watchVideo();
    const recorder = watchVideo();
    await Promise.resolve();
    close();
    close();
    await Promise.resolve();
    expect(closePeer).not.toHaveBeenCalled();
    recorder();
    await Promise.resolve();
    expect(closePeer).toHaveBeenCalledTimes(1);
    expect(useVideo.getState().authorized).toBe(true);
    expect(useOutgoing.getState().authorized).toBe(true);
    const reopen = watchVideo();
    expect(useVideo.getState().status).toBe("Negotiating video");
    reopen();
    await Promise.resolve();
    expect(closePeer).toHaveBeenCalledTimes(2);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("ships a native session projection without synthetic pairing or grant shortcuts", () => {
  for (const name of ["join", "approve", "grant", "start", "discover", "interrupt", "request"])
    expect(session()).not.toHaveProperty(name);
});
it("clears management scopes on a new native session", () => {
  const connect = (id: string) =>
    receive({
      type: "connected",
      id,
      peer: { id: "peer", primary: true, name: "PC" },
      trusted: true,
      started: 1,
    });
  connect("first");
  for (const permission of ["metrics", "configuration", "logs"] as const)
    receive({ type: "permission", permission, allow: true });
  expect(session().allowed.metrics).toBe(true);
  connect("second");
  expect(Object.values(session().allowed).some(Boolean)).toBe(false);
});

it("caps stale and unrestricted quality requests at 480p", () => {
  for (const resolution of ["Original", "540p", "720p", "1080p", "1440p", "480p"]) {
    expect(requested({ ...useWindowQuality.getState(), resolution, adaptive: false }).height).toBe(
      480,
    );
  }
});
