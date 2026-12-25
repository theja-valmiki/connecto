import { Chip } from "@mui/material";

interface StatusBadgeProps {
  label: string;
  tone: "success" | "warning" | "error" | "info" | "default";
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return <Chip size="small" label={label} color={tone} variant="outlined" />;
}
