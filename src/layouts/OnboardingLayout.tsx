import type { ReactNode } from "react";
import { Box, Stack } from "@mui/material";
import logo from "../../src-tauri/icons/128x128.png";
export function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <Stack component="main" sx={{ overflow: "auto", alignItems: "center", px: 3, py: 2 }}>
      <Box sx={{ width: "100%", maxWidth: 650, my: "auto", textAlign: "center" }}>
        <img src={logo} width="46" height="46" alt="DualConnect" />
        {children}
      </Box>
    </Stack>
  );
}
