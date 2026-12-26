import { expect, it, vi } from "vitest";
import {
  desktop,
  editable,
  fit,
  fullscreen,
  move,
  persist,
  valid,
  openViewer,
} from "../src/services/windows";
const fixture = vi.hoisted(() => {
  const monitor = {
    position: { x: -1920, y: 0 },
    size: { width: 1920, height: 1080 },
    name: "left",
    scaleFactor: 1,
    workArea: { position: { x: -1920, y: 0 }, size: { width: 1920, height: 1040 } },
  };
  let full = false;
  return {
    monitor,
    invoke: vi.fn(async () => true),
    win: {
      isFullscreen: async () => full,
      setFullscreen: vi.fn(async (v: boolean) => {
        full = v;
      }),
      isMaximized: async () => false,
      isMinimized: async () => false,
      outerPosition: async () => ({ x: -1800, y: 100 }),
      innerSize: async () => ({ width: 900, height: 600 }),
      scaleFactor: async () => 1,
      setPosition: vi.fn(),
      setSize: vi.fn(),
    },
  };
});
vi.mock("@tauri-apps/api/core", () => ({ invoke: fixture.invoke }));
vi.mock("@tauri-apps/api/window", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tauri-apps/api/window")>()),
  getCurrentWindow: () => fixture.win,
  primaryMonitor: async () => fixture.monitor,
  currentMonitor: async () => fixture.monitor,
  availableMonitors: async () => [fixture.monitor],
}));
const b = {
  x: -1280,
  y: 8,
  width: 900,
  height: 600,
  scale: 1.25,
  maximized: false,
  monitor: "left",
};
it("accepts negative monitor coordinates and rejects corrupt placement", () => {
  expect(valid(b)).toBe(true);
  for (const patch of [
    { scale: 0 },
    { scale: Infinity },
    { x: NaN },
    { width: 0 },
    { height: 1e6 },
  ])
    expect(valid({ ...b, ...patch })).toBe(false);
});
it("recovers inaccessible bounds after monitor loss", () => {
  expect(fit(b, { x: 0, y: 0, width: 800, height: 500 })).toEqual({
    x: 0,
    y: 0,
    width: 800,
    height: 500,
  });
  expect(fit({ ...b, x: 9999 }, { x: -1920, y: 0, width: 1920, height: 1080 }).x).toBe(-900);
});
it("leaves shortcuts to text and select controls", () => {
  for (const tag of ["input", "textarea", "select"])
    expect(editable(document.createElement(tag))).toBe(true);
  expect(editable(document.body)).toBe(false);
});
it("uses the same fixed native viewer command for open and focus", async () => {
  await openViewer();
  await openViewer();
  expect(fixture.invoke.mock.calls.slice(-2)).toEqual([["open_viewer"], ["open_viewer"]]);
});
it("serializes fullscreen transitions and saves only normal bounds", async () => {
  await Promise.all([fullscreen(true), fullscreen(true), fullscreen(false)]);
  expect(fixture.win.setFullscreen.mock.calls).toEqual([[true], [false]]);
  expect(desktop.getState().full).toBe(false);
  persist();
  expect(JSON.parse(localStorage.getItem("windows.v1.main")!)).toEqual({
    ...b,
    x: -1800,
    y: 100,
    scale: 1,
  });
});
it("rejects an unavailable display before repositioning", async () => {
  fixture.win.setPosition.mockClear();
  await expect(move("gone")).rejects.toThrow("Monitor unavailable");
  expect(fixture.win.setPosition).not.toHaveBeenCalled();
});
