import { useEffect, useState } from "react";
import type { ResolvedThemeMode } from "@themes/theme";

const DARK_MEDIA_QUERY = "(prefers-color-scheme: dark)";

export function detectSystemTheme(): ResolvedThemeMode {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia(DARK_MEDIA_QUERY).matches ? "dark" : "light";
}

export function useSystemTheme(): ResolvedThemeMode {
  const [systemTheme, setSystemTheme] = useState<ResolvedThemeMode>(() => detectSystemTheme());

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mediaQuery = window.matchMedia(DARK_MEDIA_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return systemTheme;
}
