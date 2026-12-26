import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { useSession, session } from "@services/session";
import { receive, useLan } from "@services/lan";
import { useOutgoing } from "@services/video";
import { runRecordings, codec, retryRecording } from "@services/coordinator";
import { defaults, useOptions, validOptions } from "@services/options";
import { catalog, library } from "@services/recordings";
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn(async () => () => {}) }));
const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 10));
let stop = () => {};
beforeEach(() => {
  vi.mocked(invoke)
    .mockReset()
    .mockImplementation(async (cmd) => (cmd === "recording_library" ? [] : 42));
  useOptions.setState(defaults);
  useSession.setState({ id: "abc", phase: "connected" });
  useLan.setState({ phase: "Connected" });
  useOutgoing.setState({ authorized: true, source: 1, rate: 1000 });
});
afterEach(() => {
  stop();
  stop = () => {};
  session().disconnect();
  vi.unstubAllGlobals();
});
it("does not equate window sharing with a recording grant", async () => {
  stop = runRecordings();
  await flush();
  expect(invoke).not.toHaveBeenCalledWith("begin_recording", expect.anything());
  receive({ type: "permission", permission: "windowRecord", allow: true });
  await flush();
  expect(invoke).toHaveBeenCalledWith("begin_recording", {
    request: expect.objectContaining({ session: "abc", source: 1, outgoing: true, audio: false }),
  });
  useOutgoing.setState({ rate: 0, status: "Viewer suspended" });
  await flush();
  expect(vi.mocked(invoke).mock.calls.filter((c) => c[0] === "begin_recording")).toHaveLength(1);
  expect(invoke).not.toHaveBeenCalledWith("end_recording", expect.anything());
  receive({ type: "permission", permission: "windowRecord", allow: false });
  await flush();
  expect(invoke).toHaveBeenCalledWith("end_recording", { token: 42 });
  expect(useOutgoing.getState().authorized).toBe(true);
});
it("requires manual start when disabled and ends on disconnect", async () => {
  useOptions.setState({ automatic: false });
  stop = runRecordings();
  receive({ type: "permission", permission: "windowRecord", allow: true });
  await flush();
  expect(invoke).not.toHaveBeenCalledWith("begin_recording", expect.anything());
  retryRecording();
  await flush();
  expect(invoke).toHaveBeenCalledWith("begin_recording", expect.anything());
  receive({ type: "disconnected" });
  await flush();
  expect(invoke).toHaveBeenCalledWith("end_recording", { token: 42 });
});
it("never falls back to an unrelated audio source or container", () => {
  vi.stubGlobal("MediaRecorder", {
    isTypeSupported: (mime: string) => mime.startsWith("video/mp4") && !mime.includes("mp4a"),
  });
  expect(codec(true)).toBeUndefined();
  expect(codec(false)).toContain("avc1");
});
it("enforces the 2 GiB floor", () => {
  expect(validOptions({ ...defaults, minimum: 1 })).toBe(false);
  expect(validOptions({ ...defaults, minimum: 2 })).toBe(true);
});
it("loads only the native catalog even with old simulation entries", async () => {
  localStorage.setItem("demo.library.v1", '[{"name":"Fake.mp4"}]');
  await catalog();
  expect(library.getState().items).toEqual([]);
  localStorage.removeItem("demo.library.v1");
});
