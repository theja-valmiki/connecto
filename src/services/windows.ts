import { invoke } from "@tauri-apps/api/core";
import {
  getCurrentWindow,
  availableMonitors,
  primaryMonitor,
  currentMonitor,
  PhysicalSize,
  PhysicalPosition,
  type Monitor,
} from "@tauri-apps/api/window";
import { listen } from "@tauri-apps/api/event";
import { create } from "zustand";
export const detached = location.search === "?detached";
export const native = "__TAURI_INTERNALS__" in window;
const key = "windows.v1." + (detached ? "viewer" : "main");
type Rect = { x: number; y: number; width: number; height: number };
type Bounds = Rect & { maximized: boolean; monitor: string; scale: number };
export function valid(b: Bounds) {
  return (
    !!b &&
    [b.x, b.y, b.width, b.height].every(Number.isSafeInteger) &&
    b.width >= 320 &&
    b.height >= 200 &&
    b.width <= 32768 &&
    b.height <= 32768 &&
    typeof b.maximized === "boolean" &&
    typeof b.monitor === "string" &&
    b.scale >= 0.5 &&
    b.scale <= 8 &&
    typeof b.scale === "number"
  );
}
export function fit(b: Rect, a: Rect) {
  const width = Math.min(b.width, a.width),
    height = Math.min(b.height, a.height);
  return {
    width,
    height,
    x: Math.max(a.x, Math.min(b.x, a.x + a.width - width)),
    y: Math.max(a.y, Math.min(b.y, a.y + a.height - height)),
  };
}
function area(m: Monitor) {
  const { position: p, size: s } = m.workArea;
  return { x: p.x, y: p.y, width: s.width, height: s.height };
}
export function id(m: Monitor) {
  return m.name || m.position.x + "," + m.position.y;
}
export const desktop = create(() => ({
  screens: [] as Monitor[],
  primary: "",
  current: "",
  full: false,
  onDesktop: null as boolean | null,
  error: "",
  viewer: false,
}));
const set = desktop.setState;
const win = getCurrentWindow;
let normal: Bounds | undefined;
let busy = false;
export async function refresh() {
  const [screens, p, c, full, onDesktop] = await Promise.all([
    availableMonitors(),
    primaryMonitor(),
    currentMonitor(),
    win().isFullscreen(),
    invoke<boolean | null>("current_desktop").catch(() => null),
  ]);
  set({ screens, primary: p ? id(p) : "", current: c ? id(c) : "", full, onDesktop });
}
async function bounds() {
  const w = win();
  if ((await w.isFullscreen()) || (await w.isMinimized())) return;
  const maximized = await w.isMaximized();
  if (maximized && normal) return { ...normal, maximized };
  const [pos, size, scale, m] = await Promise.all([
    w.outerPosition(),
    w.innerSize(),
    w.scaleFactor(),
    currentMonitor(),
  ]);
  return {
    x: pos.x,
    y: pos.y,
    width: size.width,
    height: size.height,
    maximized,
    scale,
    monitor: m ? id(m) : "",
  };
}
async function place(b: Bounds, m: Monitor, center = false) {
  const w = win();
  const ratio = m.scaleFactor / b.scale;
  const a = area(m);
  const width = Math.round(b.width * ratio),
    height = Math.round(b.height * ratio);
  const r = fit(
    {
      width,
      height,
      x: center ? a.x + Math.round((a.width - width) / 2) : b.x,
      y: center ? a.y + Math.round((a.height - height) / 2) : b.y,
    },
    a,
  );
  if (await w.isMaximized()) await w.unmaximize();
  await w.setPosition(new PhysicalPosition(r.x, r.y));
  await w.setSize(new PhysicalSize(r.width, r.height));
  normal = { ...r, scale: m.scaleFactor, maximized: b.maximized, monitor: id(m) };
  if (b.maximized) await w.maximize();
}
function choose(name: string) {
  const { screens, primary } = desktop.getState();
  return (
    screens.find((m) => id(m) === name) ?? screens.find((m) => id(m) === primary) ?? screens[0]
  );
}
let queue = Promise.resolve();
function run(fn: () => Promise<void>) {
  const next = queue.then(async () => {
    busy = true;
    try {
      await fn();
      await refresh();
    } finally {
      busy = false;
    }
  });
  queue = next.catch(() => set({ error: "Window operation failed. Check the display and retry." }));
  return next;
}
export function fullscreen(next: boolean) {
  return run(async () => {
    const w = win();
    if ((await w.isFullscreen()) === next) return;
    if (next) normal = (await bounds()) ?? normal;
    await w.setFullscreen(next);
    if (!next && normal) {
      const m = choose(normal.monitor);
      if (m) await place(normal, m);
    }
  });
}
export function move(name: string) {
  return run(async () => {
    await refresh();
    const m = choose(name);
    if (!m || id(m) !== name) throw Error("Monitor unavailable");
    const w = win(),
      full = await w.isFullscreen();
    const b = (await bounds()) ?? normal;
    if (!b) return;
    if (full) await w.setFullscreen(false);
    try {
      await place(b, m, true);
    } finally {
      if (full) await w.setFullscreen(true);
    }
    save();
  });
}
function save() {
  try {
    if (normal && valid(normal)) localStorage.setItem(key, JSON.stringify(normal));
  } catch {
    set({ error: "Could not save window position." });
  }
}
export function persist() {
  save();
}
export function openViewer() {
  return invoke("open_viewer").catch(() =>
    set({ error: "Cannot open viewer. Retry from this window." }),
  );
}

export function watchWindow() {
  if (!native) return;
  let active = true,
    timer = 0;
  const w = win();
  function changed() {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (!active || busy) return;
      void run(async () => {
        const previous = desktop.getState().screens;
        await refresh();
        const { screens, full } = desktop.getState();
        const lost = previous.some((p) => !screens.some((m) => id(p) === id(m)));
        if (lost) set({ error: "Monitor disconnected. Check viewer placement." });
        if (await w.isMinimized()) return;
        const b = (await bounds()) ?? normal;
        if (!b || !active) return;
        const m = choose(b.monitor);
        if (!m) return;
        const a = area(m);
        const inaccessible = !screens.some((screen) => {
          const r = area(screen);
          return (
            b.x + Math.min(100, b.width) > r.x &&
            b.x < r.x + r.width - 64 &&
            b.y >= r.y &&
            b.y < r.y + r.height - 32
          );
        });
        if (inaccessible || !screens.some((screen) => id(screen) === b.monitor)) {
          if (full) await w.setFullscreen(false);
          try {
            await place(b, m, true);
          } finally {
            if (full) await w.setFullscreen(true);
          }
        } else if (!full && a.width > 0) normal = b;
        save();
      }).catch(() => {});
    }, 400);
  }
  void run(async () => {
    await refresh();
    if (!active) return;
    let b: Bounds | undefined;
    try {
      b = JSON.parse(localStorage.getItem(key) || "null");
    } catch {
      /* ignore corrupt preferences */
    }
    if (b && valid(b)) {
      const m = choose(b.monitor);
      if (m) await place(b, m, id(m) !== b.monitor);
    } else normal = await bounds();
  }).catch(() => {});
  const listeners = [
    w.onMoved(changed),
    w.onResized(changed),
    w.onScaleChanged(changed),
    w.onFocusChanged(changed),
    listen("display-change", changed),
  ];
  window.addEventListener("pagehide", save);
  return () => {
    active = false;
    clearTimeout(timer);
    window.removeEventListener("pagehide", save);
    for (const off of listeners) void off.then((fn) => fn()).catch(() => {});
  };
}
export function editable(target: EventTarget | null) {
  return (
    target instanceof Element &&
    !!target.closest(
      "input,select,textarea,[contenteditable]:not([contenteditable=false]),[role=textbox]",
    )
  );
}
