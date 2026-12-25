import { SessionStrip } from "@components/SessionControls";
import type { ReactNode } from "react";
import { Box } from "@mui/material";
import { ErrorBoundary } from "@components/ErrorBoundary";
import { TitleBar } from "@components/TitleBar";
import { useAppStore } from "@stores/useAppStore";
export function NotificationContainer({ children }: { children?: ReactNode }) {
  return (
    <Box aria-live="polite" sx={{ position: "fixed", bottom: 32, right: 16, zIndex: "snackbar" }}>
      {children}
    </Box>
  );
}
export function AppLayout({
  children,
  notifications,
}: {
  children: ReactNode;
  notifications?: ReactNode;
}) {
  const role = useAppStore((s) =>
    s.role === "COM1" ? "primary" : s.role === "COM2" ? "companion" : "unassigned",
  );
  return (
    <Box
      sx={{
        height: "100dvh",
        display: "grid",
        gridTemplateRows: "40px auto minmax(0,1fr)",
        gridTemplateColumns: "minmax(0,1fr)",
      }}
    >
      <TitleBar role={role} />
      <div>
        <SessionStrip />
      </div>
      <ErrorBoundary>{children}</ErrorBoundary>
      <NotificationContainer>{notifications}</NotificationContainer>
    </Box>
  );
}
