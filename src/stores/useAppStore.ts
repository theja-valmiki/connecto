import { session } from "@services/session";
import { create } from "zustand";
import { normalizeIpcError, tauriService } from "@services/tauriService";
import type { ThemePreference } from "@themes/theme";
import type {
  AppInfoResponse,
  BackendStatusResponse,
  CommandError,
  PingResponse,
  SystemInfoResponse,
} from "../types/ipc";

import {
  detectName,
  finishMigration,
  loadPreferences,
  persistPreferences,
  preferenceError,
} from "@services/preferences";
import { validName, validPreferences, type Role, type Preferences } from "@/types/preferences";

interface PersistedState {
  role: Role | null;
  deviceName: string;
  sidebarCollapsed: boolean;
  themePreference: ThemePreference;
}
interface AppStoreState extends PersistedState {
  initializationStatus: "idle" | "loading" | "ready" | "error";
  hostname: string;
  saving: boolean;
  saveError: string | null;
  recovered: boolean;
  roleGeneration: number;
  initializePreferences: () => Promise<void>;
  changeDeviceRole: (target: Role) => Promise<boolean>;
  updatePreferences: (patch: Partial<PersistedState>) => Promise<boolean>;
  dismissNotice: () => void;

  appInfo: AppInfoResponse | null;
  systemInfo: SystemInfoResponse | null;
  backendStatus: BackendStatusResponse | null;
  lastPing: PingResponse | null;
  isLoadingDiagnostics: boolean;
  isPinging: boolean;
  diagnosticsError: CommandError | null;
  pingError: CommandError | null;

  setThemePreference: (preference: ThemePreference) => void;
  loadDiagnostics: () => Promise<void>;
  pingBackend: (message?: string) => Promise<void>;
  clearPingError: () => void;
}

function snapshot(s: PersistedState): Preferences {
  return {
    schemaVersion: 1,
    general: {
      role: s.role,
      deviceName: s.deviceName,
      onboardingCompleted: s.role !== null,
      autoLaunch: false,
    },
    appearance: { theme: s.themePreference, sidebarCollapsed: s.sidebarCollapsed },
  };
}
function fields(p: Preferences): PersistedState {
  return {
    role: p.general.role,
    deviceName: p.general.deviceName,
    themePreference: p.appearance.theme,
    sidebarCollapsed: p.appearance.sidebarCollapsed,
  };
}
const transient = {
  appInfo: null,
  systemInfo: null,
  backendStatus: null,
  lastPing: null,
  isPinging: false,
  isLoadingDiagnostics: false,
  diagnosticsError: null,
  pingError: null,
};
export const useAppStore = create<AppStoreState>((set, get) => ({
  initializationStatus: "idle",
  role: null,
  deviceName: "",
  hostname: "Windows PC",
  sidebarCollapsed: false,
  themePreference: "system",
  saving: false,
  saveError: null,
  recovered: false,
  roleGeneration: 0,
  dismissNotice: () => set({ saveError: null, recovered: false }),
  initializePreferences: async () => {
    if (get().initializationStatus === "loading" || get().initializationStatus === "ready") return;
    set({ initializationStatus: "loading", saveError: null });
    try {
      performance.mark?.("preferences-start");
      const { preferences, recovered } = await loadPreferences();
      if (!validPreferences(preferences)) throw Error("Invalid preferences");
      performance.mark?.("preferences-ready");
      finishMigration();
      const name = preferences.general.deviceName || (await detectName());
      set({
        ...fields(preferences),
        hostname: validName(name) ? name : "Windows PC",
        initializationStatus: "ready",
        recovered,
      });
    } catch (error) {
      set({ initializationStatus: "error", saveError: preferenceError(error) });
    }
  },
  changeDeviceRole: async (target) => {
    const current = get();
    if (!current.role || current.role === target || current.saving) return false;
    // Future active-session checks belong here, before any durable role transition.
    return current.updatePreferences({ role: target });
  },
  updatePreferences: async (patch) => {
    const current = get();
    if (current.saving || current.initializationStatus !== "ready") return false;
    const expected = snapshot(current);
    const payload = snapshot({ ...current, ...patch });
    if (!validPreferences(payload)) {
      set({ saveError: "Check your device name and role." });
      return false;
    }
    if (JSON.stringify(payload) === JSON.stringify(expected)) return true;
    set({ saving: true, saveError: null });
    try {
      const saved = await persistPreferences(payload, expected);
      if (!validPreferences(saved)) throw Error("Invalid preferences");
      const changing = current.role !== saved.general.role;
      if (changing) session().disconnect();
      set({
        ...fields(saved),
        ...(changing ? { ...transient, roleGeneration: current.roleGeneration + 1 } : {}),
        saving: false,
        recovered: false,
      });
      return true;
    } catch (error) {
      set({ saving: false, saveError: preferenceError(error) });
      return false;
    }
  },
  ...transient,
  setThemePreference: (themePreference) => {
    void get().updatePreferences({ themePreference });
  },
  loadDiagnostics: async () => {
    const generation = get().roleGeneration;
    set({ isLoadingDiagnostics: true, diagnosticsError: null });
    try {
      const [appInfo, systemInfo, backendStatus] = await Promise.all([
        tauriService.getAppInfo(),
        tauriService.getSystemInfo(),
        tauriService.getBackendStatus(),
      ]);
      if (generation !== get().roleGeneration) return;
      set({
        appInfo,
        systemInfo,
        backendStatus,
        isLoadingDiagnostics: false,
      });
    } catch (error) {
      if (generation !== get().roleGeneration) return;
      set({
        isLoadingDiagnostics: false,
        diagnosticsError: normalizeIpcError(error),
      });
    }
  },

  pingBackend: async (message?: string) => {
    const generation = get().roleGeneration;
    set({ isPinging: true, pingError: null });
    try {
      const response = await tauriService.pingBackend(
        message !== undefined ? { message } : undefined,
      );
      if (generation !== get().roleGeneration) return;
      set({ lastPing: response, isPinging: false });
    } catch (error) {
      if (generation !== get().roleGeneration) return;
      set({
        isPinging: false,
        pingError: normalizeIpcError(error),
      });
    }
  },

  clearPingError: () => {
    set({ pingError: null });
  },
}));
