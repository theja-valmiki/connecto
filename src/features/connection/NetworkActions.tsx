import { useOptions } from "@services/options";
import { useState } from "react";
import { Button, Stack, Typography } from "@mui/material";
import { ConfirmationDialog } from "@components/common";
import { useSession } from "@services/session";
import { useAppStore } from "@stores/useAppStore";
export function NetworkActions() {
  const start = useSession((s) => s.interrupt);
  const interrupt = (restore: boolean) => {
    const o = useOptions.getState();
    start(restore, o.reconnect ? o.timeout : 0);
  };
  return (
    <Stack direction="row" sx={{ flexWrap: "wrap" }}>
      <Button onClick={() => interrupt(true)}>Simulate interruption</Button>
      <Button onClick={() => interrupt(false)}>Simulate outage</Button>
    </Stack>
  );
}
export function Trust() {
  const client = useAppStore((s) => s.role === "COM1");
  const key = client ? "demo.trust.client" : "demo.trust.console";
  const s = useSession();
  const [last, remember] = useState(() => localStorage.getItem(key));
  const [remove, setRemove] = useState(false);
  function save(value: string | null) {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
    remember(value);
  }
  if (!last && s.phase !== "connected") return null;
  return (
    <Stack spacing={1}>
      {last && (
        <>
          <Typography variant="body2">
            Remembered demo · {client ? "Companion PC · COM 2" : "Primary PC · COM 1"} · Last
            connected {new Date(Number(last)).toLocaleString()}
          </Typography>
          <Button onClick={() => setRemove(true)}>Forget device</Button>
        </>
      )}
      {s.phase === "connected" && last !== String(s.started) && (
        <Button onClick={() => save(String(s.started))}>Remember demo device</Button>
      )}
      <ConfirmationDialog
        title="Revoke simulated trust?"
        open={remove}
        onCancel={() => setRemove(false)}
        onConfirm={() => {
          s.disconnect();
          save(null);
          setRemove(false);
        }}
      >
        This ends any session and cancels retries. Remembering a device never bypasses approval.
      </ConfirmationDialog>
    </Stack>
  );
}
