import type { ThemePreference } from "@themes/theme";
export type Role = "COM1" | "COM2";
export interface Preferences {
  schemaVersion: 1;
  general: {
    role: Role | null;
    deviceName: string;
    onboardingCompleted: boolean;
    autoLaunch: false;
  };
  appearance: { theme: ThemePreference; sidebarCollapsed: boolean };
}
export interface Snapshot {
  preferences: Preferences;
  recovered: boolean;
}
export interface DeviceInfo {
  hostname: string;
  operatingSystem: string;
  architecture: string;
}
export function validName(value: string) {
  return (
    value.trim().length > 0 &&
    [...value].length <= 64 &&
    !Array.from(value).some(
      (c) => c.charCodeAt(0) < 32 || (c.charCodeAt(0) >= 127 && c.charCodeAt(0) < 160),
    )
  );
}
export function validPreferences(p: Preferences) {
  const g = p?.general,
    a = p?.appearance;
  return (
    p?.schemaVersion === 1 &&
    g?.autoLaunch === false &&
    typeof g.deviceName === "string" &&
    ((g.role === null &&
      g.onboardingCompleted === false &&
      (g.deviceName === "" || validName(g.deviceName))) ||
      ((g.role === "COM1" || g.role === "COM2") &&
        g.onboardingCompleted === true &&
        validName(g.deviceName))) &&
    ["system", "light", "dark"].includes(a?.theme) &&
    typeof a?.sidebarCollapsed === "boolean"
  );
}
