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
