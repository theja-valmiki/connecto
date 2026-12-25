import { create } from "zustand";
import type {
  Phase,
  Channel,
  SessionService,
  ConnectionService,
  AuthorizationService,
  MediaService,
  SimulationError,
} from "./contracts";
const empty = () => ({
  screen: false,
  audio: false,
  window: false,
  record: false,
  windowRecord: false,
});
const initial = () => ({
  phase: "disconnected" as Phase,
  code: "",
  expires: 0,
  attempts: 0,
  started: 0,
  id: "",
  error: null as SimulationError | null,
  allowed: empty(),
  active: empty(),
  audioSource: "Disabled",
  screenSource: "Display 1",
  windowSource: "",
  peer: "",
});
interface Session
  extends
    ReturnType<typeof initial>,
    SessionService,
    ConnectionService,
    AuthorizationService,
    MediaService {
  select: (key: Channel, name: string) => void;
  expire: () => void;
}
export const useSession = create<Session>((set, get) => ({
  ...initial(),
  create() {
    if (!["disconnected", "failed", "waiting"].includes(get().phase)) return;
    const code = String(Math.floor(Math.random() * 900000) + 100000);
    set({
      ...initial(),
      phase: "waiting",
      code,
      expires: Date.now() + 300000,
      peer: "Companion PC",
    });
  },
  expire() {
    if (["waiting", "approval"].includes(get().phase) && get().expires <= Date.now())
      set({
        ...initial(),
        phase: "failed",
        error: { code: "expired", message: "Pairing expired. Create a new code." },
      });
  },
  request(code) {
    get().expire();
    const s = get();
    if (s.phase !== "waiting") return;
    if (code !== s.code) {
      const attempts = s.attempts + 1;
      set({
        attempts,
        phase: attempts >= 5 ? "failed" : "waiting",
        error: {
          code: "incorrect",
          message:
            attempts >= 5
              ? "Too many attempts. Request another code."
              : "Incorrect code. Attempts remaining: " + (5 - attempts),
        },
      });
      return;
    }
    set({ phase: "approval", error: null });
  },
  approve() {
    get().expire();
    if (get().phase !== "approval") return;
    set({ phase: "connected", code: "", started: Date.now(), id: crypto.randomUUID() });
  },
  reject() {
    if (get().phase === "approval")
      set({
        ...initial(),
        phase: "failed",
        error: { code: "rejected", message: "Pairing declined." },
      });
  },
  disconnect() {
    set(initial());
  },
  grant(key, allow) {
    const s = get();
    if (s.phase !== "connected") return;
    if (
      allow &&
      ((key === "audio" && s.audioSource === "Disabled") || (key === "window" && !s.windowSource))
    )
      return;
    const allowed = { ...s.allowed, [key]: allow },
      active = { ...s.active };
    if (!allow) {
      active[key] = false;
      if (key === "screen") allowed.record = false;
      if (key === "window") allowed.windowRecord = false;
    }
    set({ allowed, active });
  },
  select(key, name) {
    const s = get();
    if (s.phase !== "connected") return;
    if (key === "audio") {
      s.grant("audio", false);
      s.grant("record", false);
      set({ audioSource: name });
    }
    if (key === "screen") {
      s.grant("screen", false);
      set({ screenSource: name });
    }
    if (key === "window") {
      s.grant("window", false);
      set({ windowSource: name });
    }
  },
  start(key) {
    const s = get();
    if (s.phase === "connected" && s.allowed[key]) set({ active: { ...s.active, [key]: true } });
  },
  stop(key) {
    get().grant(key, false);
  },
}));
export const session = useSession.getState;
export function recording(s: Session) {
  return s.phase === "connected" && s.allowed.record && s.active.screen;
}
