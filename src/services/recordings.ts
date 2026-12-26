import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";

export interface Space {
  path: string;
  free: number;
  total: number;
}
export const space = (path: string, pick = false) =>
  invoke<Space>("recording_space", { path, pick });
export type Stream = "record" | "windowRecord";
export interface Entry {
  id: string;
  session: string;
  name: string;
  path: string;
  stream: Stream;
  started: number;
  ended: number;
  status: "Recording" | "Completed" | "Recovery required" | "Interrupted";
  gap: string;
  bytes: number;
  audio: boolean;
  format: string;
}
export const library = create(() => ({
  items: [] as Entry[],
  notice: "",
  screen: false,
  window: false,
  audio: false,
  blocked: false,
}));
export async function catalog(op = "list", id = "", label = "") {
  try {
    const items = await invoke<Entry[]>("recording_library", { op, id, label });
    library.setState({ items });
  } catch (e) {
    library.setState({ notice: String(e) });
  }
}
