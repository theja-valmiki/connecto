import { afterEach, expect, it, vi } from "vitest";
import { emptyIce, servers, routes } from "@services/ice";
import { receive, useLan } from "@services/lan";
import { openPresence, closePresence, receivePresence } from "@services/presence";

afterEach(() => {
  closePresence();
  vi.unstubAllGlobals();
  localStorage.clear();
});
it("uses no external defaults and keeps the supplied relay transport", () => {
  expect(servers(emptyIce)).toEqual([]);
  expect(
    servers({
      ...emptyIce,
      stun: "stun:192.0.2.1:3478",
      turn: "turns:relay.example:5349?transport=tcp",
      username: "user",
      credential: "test",
    }),
  ).toEqual([
    { urls: "stun:192.0.2.1:3478" },
    { urls: "turns:relay.example:5349?transport=tcp", username: "user", credential: "test" },
  ]);
});
it("distinguishes local approval and deliberate disconnect from interruption", () => {
  receive({ type: "waiting", code: "123456", remaining: 5, advertised: false, expires: 1 });
  expect(useLan.getState().phase).toBe("Waiting for COM 1");
  receive({ type: "reconnecting" });
  expect(localStorage.getItem("dualconnect.pause")).toBeNull();
  receive({ type: "disconnected" });
  expect(localStorage.getItem("dualconnect.pause")).toBe("yes");
  expect(useLan.getState().code).toBe("");
});
it("ignores stale data channel negotiation and clears readiness on teardown", async () => {
  const remote = vi.fn();
  const close = vi.fn();
  class Receiver extends EventTarget {
    setRemoteDescription = remote;
    close = close;
  }
  vi.stubGlobal("RTCPeerConnection", Receiver);
  await openPresence("current", false, vi.fn());
  await receivePresence("other", "stale");
  expect(remote).not.toHaveBeenCalled();
  routes.setState({ ready: true });
  closePresence();
  expect(routes.getState().ready).toBe(false);
  expect(close).toHaveBeenCalledOnce();
});
