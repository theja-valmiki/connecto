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

interface AppStoreState {
  themePreference: ThemePreference;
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

const themeKey = "dualconnect.appearance";
export function readAppearance(): ThemePreference {
  try {
    const value = localStorage.getItem(themeKey);
    if (value === "light" || value === "dark") return value;
  } catch {
    /* Storage unavailable. */
  }
  return "system";
}
export const useAppStore = create<AppStoreState>((set) => ({
  themePreference: readAppearance(),
  appInfo: null,
  systemInfo: null,
  backendStatus: null,
  lastPing: null,
  isLoadingDiagnostics: false,
  isPinging: false,
  diagnosticsError: null,
  pingError: null,

  setThemePreference: (preference) => {
    try {
      localStorage.setItem(themeKey, preference);
    } catch {
      /* Keep in-memory preferences usable. */
    }
    set({ themePreference: preference });
  },

  loadDiagnostics: async () => {
    set({ isLoadingDiagnostics: true, diagnosticsError: null });
    try {
      const [appInfo, systemInfo, backendStatus] = await Promise.all([
        tauriService.getAppInfo(),
        tauriService.getSystemInfo(),
        tauriService.getBackendStatus(),
      ]);
      set({
        appInfo,
        systemInfo,
        backendStatus,
        isLoadingDiagnostics: false,
      });
    } catch (error) {
      set({
        isLoadingDiagnostics: false,
        diagnosticsError: normalizeIpcError(error),
      });
    }
  },

  pingBackend: async (message?: string) => {
    set({ isPinging: true, pingError: null });
    try {
      const response = await tauriService.pingBackend(
        message !== undefined ? { message } : undefined,
      );
      set({ lastPing: response, isPinging: false });
    } catch (error) {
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
