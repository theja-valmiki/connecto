import { useState } from "react";
import { Button, Typography, Stack } from "@mui/material";
import { ConfirmationDialog } from "@components/common";
import { useLan, command, devices } from "@services/lan";
export function Trust() {
  const s = useLan();
  const [remove, ask] = useState("");
  return (
    <Stack spacing={1} sx={{ overflowWrap: "anywhere" }}>
      <Button onClick={() => void devices()}>Device identity and trust</Button>
      {s.local && (
        <>
          <Typography variant="body2">Local fingerprint · {s.local}</Typography>
          {!s.peers.length && <Typography>No trusted device</Typography>}
          {s.peers.map(({ peer, last }) => (
            <Stack key={peer.id}>
              <Typography variant="body2">
                {peer.name} · {peer.primary ? "COM 1" : "COM 2"} ·{" "}
                {s.peer?.id === peer.id && s.phase === "Connected" ? "Connected" : "Not connected"}{" "}
                · Last connected {new Date(last * 1000).toLocaleString()}
              </Typography>
              <Typography variant="caption">{peer.id}</Typography>
              <Button onClick={() => ask(peer.id)}>Forget {peer.name}</Button>
            </Stack>
          ))}
        </>
      )}
      <ConfirmationDialog
        title="Forget trusted device?"
        open={!!remove}
        onCancel={() => ask("")}
        onConfirm={() => {
          void command({ op: "revoke", id: remove });
          ask("");
        }}
      >
        This ends the active connection and removes only the selected local device. Pairing again
        requires a new code and approval.
      </ConfirmationDialog>
    </Stack>
  );
}
