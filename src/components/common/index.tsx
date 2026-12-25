import { useId, type ReactNode } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
export { Button, IconButton, Tooltip, Divider, TextField as FormField } from "@mui/material";
export { StatusBadge } from "../StatusBadge";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <Stack
      direction="row"
      sx={{ alignItems: "center", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}
    >
      <div>
        <Typography variant="h5" component="h1">
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" variant="body2">
            {description}
          </Typography>
        )}
      </div>
      {actions}
    </Stack>
  );
}
export function SectionHeader({ children }: { children: ReactNode }) {
  return (
    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 650 }}>
      {children}
    </Typography>
  );
}
export function AppCard({ children }: { children: ReactNode }) {
  return <Paper sx={{ p: 2, overflowWrap: "anywhere" }}>{children}</Paper>;
}
export function LoadingState() {
  return (
    <Stack sx={{ alignItems: "center", p: 4 }}>
      <CircularProgress size={24} aria-label="Loading route" />
    </Stack>
  );
}
export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <AppCard>
      <SectionHeader>{title}</SectionHeader>
      <Typography color="text.secondary">{message}</Typography>
    </AppCard>
  );
}
export function ErrorState({ children }: { children: ReactNode }) {
  return <Alert severity="error">{children}</Alert>;
}
export function ConfirmationDialog({
  open,
  title,
  children,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const id = useId();
  return (
    <Dialog open={open} aria-labelledby={id} onClose={busy ? undefined : onCancel}>
      <DialogTitle id={id}>{title}</DialogTitle>
      <DialogContent>{children}</DialogContent>
      <DialogActions>
        <Button autoFocus disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="contained" disabled={busy} onClick={onConfirm}>
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
}
