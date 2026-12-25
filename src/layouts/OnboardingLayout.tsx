import type { ReactNode } from "react";
import { Box, Typography } from "@mui/material";
import { ClientLayout } from "./ClientLayout";
export function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <ClientLayout>
      <Box sx={{ width: "100%", maxWidth: 540 }}>
        <Typography variant="h6" gutterBottom>
          DualConnect
        </Typography>
        {children}
      </Box>
    </ClientLayout>
  );
}
