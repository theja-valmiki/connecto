import type { ReactNode } from "react";
import { Stack } from "@mui/material";
export function ClientLayout({
  children,
  status,
  controls,
}: {
  children: ReactNode;
  status?: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <Stack
      component="main"
      spacing={2}
      sx={{
        overflow: "auto",
        p: 3,
        alignItems: "center",
        "& > :first-child": { mt: "auto" },
        "& > :last-child": { mb: "auto" },
      }}
    >
      {status}
      {children}
      {controls}
    </Stack>
  );
}
