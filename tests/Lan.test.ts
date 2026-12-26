import { videoEvent, useVideo } from "@services/video";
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
  expect(useVideo.getState().authorized).toBe(false);
  const signal = { kind: "ready" as const, source: 1 };
  videoEvent({ session: "old", type: "video", signal });
  expect(useVideo.getState().authorized).toBe(false);
  videoEvent({ session: "new", type: "video", signal });
  expect(useVideo.getState().authorized).toBe(true);
  receive({ type: "reconnecting" });
  expect(useVideo.getState().source).toBe(0);
  expect(useVideo.getState().authorized).toBe(false);
});
