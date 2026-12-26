import { create } from "zustand";
import type {
  Phase,
  Channel,
  SessionService,
  ConnectionService,
  AuthorizationService,
  MediaService,
  SimulationError,
} from "@services/contracts";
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
export type Discovery = "Available" | "Unavailable" | "Failure";
const initial = () => ({
  discovered: false,
  retryAt: 0,
  deadline: 0,
  attempt: 0,
  restore: false,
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
  discover: (scenario: Discovery, delay?: number) => void;
  join: () => void;
  interrupt: (recover: boolean, seconds?: number) => void;
  retry: () => void;
  select: (key: Channel, name: string) => void;
  expire: () => void;
}
export const useSession = create<Session>((set, get) => ({
  ...initial(),
  discover(scenario, delay = 600) {
    if (!["disconnected", "failed"].includes(get().phase)) return;
    const id = crypto.randomUUID();
    set({ ...initial(), phase: "discovering", id });
    const timer = setTimeout(() => {
      off();
      if (get().id !== id) return;
      if (scenario === "Available") set({ phase: "disconnected", discovered: true, id: "" });
      else
        set({
          ...initial(),
          phase: "failed",
          error: {
            code: "discovery",
            message:
              scenario === "Failure"
                ? "Discovery failed. Try a manual address."
                : "No devices available.",
          },
        });
    }, delay);
    const off = useSession.subscribe((next) => {
      if (next.id !== id) {
        clearTimeout(timer);
        off();
      }
    });
  },
  join() {
    if (!["disconnected", "failed"].includes(get().phase)) return;
    get().create();
    set({ peer: "Primary PC" });
  },
  interrupt(restore, seconds = 60) {
    if (get().phase !== "connected") return;
    if (seconds <= 0) {
      get().disconnect();
      return;
    }
    set({
      phase: "reconnecting",
      allowed: empty(),
      active: empty(),
      restore,
      attempt: 0,
      retryAt: Date.now() + 1000,
      deadline: Date.now() + Math.min(seconds, 60) * 1000,
    });
  },
  retry() {
    const s = get(),
      now = Date.now();
    if (s.phase !== "reconnecting") return;
    if (now >= s.deadline) {
      set({
        ...initial(),
        error: { code: "timeout", message: "Reconnect timed out. Start a fresh session." },
      });
      return;
    }
    if (now < s.retryAt) return;
    if (s.restore && s.attempt >= 1) {
      set({ phase: "connected", retryAt: 0, deadline: 0 });
      return;
    }
    set({
      attempt: s.attempt + 1,
      retryAt: Math.min(s.deadline, now + ([3000, 7000, 15000, 30000][s.attempt] ?? 30000)),
    });
  },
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
    set({ phase: "connected", expires: 0, code: "", started: Date.now(), id: crypto.randomUUID() });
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
