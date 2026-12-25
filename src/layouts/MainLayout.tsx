import type { ReactNode } from "react";
import { ConsoleLayout } from "./ConsoleLayout";
import { useAppStore } from "@stores/useAppStore";
import type { ResolvedThemeMode } from "@themes/theme";
export function MainLayout({
  children,
  resolvedTheme,
}: {
  children: ReactNode;
  resolvedTheme: ResolvedThemeMode;
}) {
  const preference = useAppStore((s) => s.themePreference);
  const version = useAppStore((s) => s.appInfo?.version);
  return (
    <ConsoleLayout
      status={
        <>
          <span>DualConnect {version} / LAN · Media simulation</span>
          <span>
            Theme: {resolvedTheme} ({preference})
          </span>
        </>
      }
    >
      {children}
    </ConsoleLayout>
  );
}
