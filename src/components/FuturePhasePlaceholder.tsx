import { Alert, Paper, Stack, Typography } from "@mui/material";
import { StatusBadge } from "@components/StatusBadge";

interface FuturePhasePlaceholderProps {
  title: string;
  phaseLabel: string;
  description: string;
}

export function FuturePhasePlaceholder({
  title,
  phaseLabel,
  description,
}: FuturePhasePlaceholderProps) {
  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <Typography variant="h5">{title}</Typography>
          <StatusBadge label={phaseLabel} tone="info" />
        </Stack>
        <Typography color="text.secondary">{description}</Typography>
        <Alert severity="info">
          Phase 1 Foundation Only: This module is intentionally scaffolded as an empty feature
          boundary and is scheduled for a future development phase.
        </Alert>
      </Stack>
    </Paper>
  );
}
