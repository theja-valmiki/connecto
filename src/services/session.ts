import { create } from "zustand";
import type { Phase } from "./contracts";
const empty = () => ({
  screen: false,
  audio: false,
  window: false,
  record: false,
  recordAudio: false,
  windowRecord: false,
  metrics: false,
  logs: false,
  configuration: false,
});

const initial = () => ({
  phase: "disconnected" as Phase,
  id: "",
  peer: "",
  started: 0,
  allowed: empty(),
  active: empty(),
});
// Only native LAN events establish sessions and change grants.
export const useSession = create<ReturnType<typeof initial> & { disconnect: () => void }>(
  (set) => ({ ...initial(), disconnect: () => set(initial()) }),
);
export const session = useSession.getState;
