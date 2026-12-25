import { useAppStore } from "@stores/useAppStore";
import { useCallback, type ReactNode } from "react";
import { Box, Stack } from "@mui/material";
import { Sidebar } from "@components/Sidebar";
export function StatusBar({ children }: { children: ReactNode }) {
  return (
    <Stack
      component="footer"
      direction="row"
      sx={{
        px: 2.5,
        py: 0.5,
        justifyContent: "space-between",
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        fontSize: 12,
        color: "text.secondary",
      }}
    >
      {children}
    </Stack>
  );
}
export function ConsoleLayout({
  children,
  header,
  status,
}: {
  children: ReactNode;
  header?: ReactNode;
  status?: ReactNode;
}) {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggle = useCallback(() => {
    const s = useAppStore.getState();
    void s.updatePreferences({ sidebarCollapsed: !s.sidebarCollapsed });
  }, []);
  return (
    <Stack direction="row" sx={{ minHeight: 0 }}>
      <Sidebar collapsed={collapsed} toggle={toggle} />
      <Stack sx={{ flex: 1, minWidth: 0 }}>
        <Box
          component="main"
          sx={{ overflow: "auto", flex: 1, p: { xs: 2, md: 3 }, containerType: "inline-size" }}
        >
          {header}
          {children}
        </Box>
        {status && <StatusBar>{status}</StatusBar>}
      </Stack>
    </Stack>
  );
}
