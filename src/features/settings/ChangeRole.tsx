import { draftState } from "@services/options";
import { useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import { ConfirmationDialog } from "@components/common";
import { useAppStore } from "@stores/useAppStore";
import type { Role } from "@/types/preferences";
export function ChangeRole({ role }: { role: Role }) {
  const [step, setStep] = useState<"closed" | "select" | "confirm">("closed");
  const saving = useAppStore((s) => s.saving);
  const error = useAppStore((s) => s.saveError);
  const change = useAppStore((s) => s.changeDeviceRole);
  const target = role === "COM1" ? "COM2" : "COM1";
  const label = target === "COM2" ? "COM 2 · Management Console" : "COM 1 · Primary Client";
  return (
    <>
      <Button
        disabled={saving}
        aria-expanded={step !== "closed"}
        onClick={() => setStep(step === "closed" ? "select" : "closed")}
      >
        Change device role
      </Button>
      {step === "select" && (
        <Button variant="outlined" disabled={saving} onClick={() => setStep("confirm")}>
          {label}
        </Button>
      )}
      <ConfirmationDialog
        busy={saving}
        open={step === "confirm"}
        title={"Switch to " + label + "?"}
        onCancel={() => setStep("closed")}
        onConfirm={() => {
          if (!draftState.dirty || window.confirm("Discard unsaved settings?")) void change(target);
        }}
      >
        <Typography>
          Current role: COM {role.slice(-1)}. This will replace the current layout with the{" "}
          {target === "COM2"
            ? "management console and sidebar"
            : "lightweight client without a sidebar"}
          . Any simulated session ends and recording is finalized. Your name, appearance and files
          will stay unchanged.
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
      </ConfirmationDialog>
    </>
  );
}
