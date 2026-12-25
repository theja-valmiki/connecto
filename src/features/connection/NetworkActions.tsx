import { useState } from "react";
import { Button, Typography, Stack } from "@mui/material";
import { ConfirmationDialog } from "@components/common";
import { useLan, command, devices } from "@services/lan";
export function Trust() {
  const s = useLan();
  const [remove, ask] = useState(false);
  return (
    <Stack spacing={1} sx={{ overflowWrap: "anywhere" }}>
      {s.error && <Typography color="error">{s.error}</Typography>}
      <Button onClick={() => void devices()}>Device identity and trust</Button>
      {s.local && (
        <>
          <Typography variant="body2">Local fingerprint · {s.local}</Typography>
          {s.pin ? (
            <>
              <Typography variant="body2">
                {s.pin.peer.name} · {s.pin.peer.primary ? "COM 1" : "COM 2"} · {s.pin.peer.id} ·
                Last connected {new Date(s.pin.last * 1000).toLocaleString()}
              </Typography>
              <Button onClick={() => ask(true)}>Forget device</Button>
            </>
          ) : (
            <Typography>No trusted device</Typography>
          )}
        </>
      )}
      <ConfirmationDialog
        title="Forget trusted device?"
        open={remove}
        onCancel={() => ask(false)}
        onConfirm={() => {
          ask(false);
          void command({ op: "forget" });
        }}
      >
        This ends any active connection and removes the local pin.
      </ConfirmationDialog>
    </Stack>
  );
}
