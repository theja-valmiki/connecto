import type { ReactNode } from "react";
import { Box, Stack } from "@mui/material";
export function ViewerLayout({ children, toolbar }: { children: ReactNode; toolbar?: ReactNode }) {
  return (
    <Stack component="main" sx={{ height: "100%", minHeight: 0 }}>
      {toolbar}
      <Box sx={{ flex: 1, overflow: "auto" }}>{children}</Box>
    </Stack>
  );
}
