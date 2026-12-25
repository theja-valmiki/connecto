import { invoke } from "@tauri-apps/api/core";
import type { DeviceInfo, Preferences, Snapshot } from "@/types/preferences";
import type { ThemePreference } from "@themes/theme";

const themeKey = "dualconnect.appearance";
export function readAppearance(): ThemePreference {
  try {
    const value = localStorage.getItem(themeKey);
    if (value === "light" || value === "dark") return value;
  } catch {
    /* Native defaults still work. */
  }
  return "system";
}
export async function loadPreferences() {
  const snapshot = await invoke<Snapshot>("get_preferences", { legacyTheme: readAppearance() });
  return snapshot;
}
export function finishMigration() {
  try {
    localStorage.removeItem(themeKey);
  } catch {
    /* Native preferences always take precedence. */
  }
}
export function persistPreferences(payload: Preferences, expected: Preferences) {
  return invoke<Preferences>("save_preferences", { payload, expected });
}
export async function detectName() {
  try {
    return (await invoke<DeviceInfo>("get_device_info")).hostname.trim() || "Windows PC";
  } catch {
    return "Windows PC";
  }
}
export function preferenceError(error: unknown) {
  if (
    typeof error === "object" &&
    error &&
    "sourceModule" in error &&
    error.sourceModule === "dualconnect-storage" &&
    "message" in error
  ) {
    if (
      error.message ===
      "A newer version of DualConnect is required. Preferences were left unchanged."
    )
      return error.message;
    if (error.message === "Preferences changed in another window. Reload the application.")
      return error.message;
  }
  return "Could not access local preferences. Check storage permissions and try again.";
}
