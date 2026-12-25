import { afterEach, beforeEach, it, expect, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import { session } from "@services/session";
import { library, checkStorage, fail } from "@services/recordings";
import { useOptions, defaults, saveOptions } from "@services/options";
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
beforeEach(() => {
  library.setState({ items: [], notice: "", blocked: false });
  const s = session();
  s.join();
  s.request(session().code);
  s.approve();
  s.grant("screen", true);
  s.start("screen");
  s.grant("record", true);
  vi.mocked(invoke).mockResolvedValue({ path: "demo", free: 3 * 2 ** 30 });
});
afterEach(() => {
  session().disconnect();
  useOptions.setState(defaults);
  vi.restoreAllMocks();
});
it("does not record after revocation during a pending disk query", async () => {
  const pending = checkStorage();
  session().grant("record", false);
  await pending;
  expect(library.getState().items).toHaveLength(0);
});
it("retains the failure when a later recording starts", async () => {
  await checkStorage();
  fail("Finalization failed");
  expect(session().active.screen).toBe(true);
  library.setState({ blocked: false });
  await checkStorage();
  expect(library.getState().items.map((e) => e.status)).toEqual(["Recording", "Recovery required"]);
});
it("does not resume capture after link recovery", () => {
  session().interrupt(true);
  const clock = vi.spyOn(Date, "now").mockReturnValue(session().retryAt);
  session().retry();
  clock.mockReturnValue(session().retryAt);
  session().retry();
  expect(session().phase).toBe("connected");
  expect(Object.values(session().allowed).some(Boolean)).toBe(false);
  expect(session().active.screen).toBe(false);
});
it("respects manual start and rejects invalid settings", async () => {
  saveOptions({ ...defaults, automatic: false });
  expect(() => saveOptions({ ...defaults, timeout: 61 })).toThrow();
  await checkStorage();
  expect(library.getState().items).toHaveLength(0);
  await checkStorage(true);
  expect(library.getState().items).toHaveLength(1);
});
