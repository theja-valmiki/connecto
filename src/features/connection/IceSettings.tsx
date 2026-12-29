import { useState } from "react";
import { Stack, Button, Typography, TextField } from "@mui/material";
import { emptyIce, loadIce, saveIce, type Ice } from "@services/ice";
export function IceSettings() {
  const [draft, edit] = useState<Ice | null>(null),
    [message, show] = useState("");
  return (
    <Stack spacing={1}>
      {!draft ? (
        <Button onClick={async () => edit(await loadIce())}>Optional STUN / TURN settings</Button>
      ) : (
        <>
          <Typography variant="body2">
            Use only an approved provider. Its servers can see your network address. Leave blank for
            LAN only.
          </Typography>
          {(["stun", "turn", "username", "credential", "relay"] as const).map((k) => (
            <TextField
              key={k}
              label={
                {
                  stun: "STUN URL",
                  turn: "TURN URL (turn: or turns:)",
                  username: "TURN account",
                  credential: "TURN password",
                  relay: "Approved relay IP for routed sessions",
                }[k]
              }
              autoComplete="off"
              type={k === "credential" ? "password" : "text"}
              value={draft[k] ?? ""}
              onChange={(e) =>
                edit({
                  ...draft,
                  [k]: k === "relay" ? e.target.value.trim() || null : e.target.value,
                })
              }
            />
          ))}
          <Button
            onClick={async () => {
              try {
                await saveIce(draft);
                show("Saved for this Windows account.");
                edit(null);
              } catch {
                show(
                  "Check the server URLs, credentials and numeric relay IP. Disconnect before saving.",
                );
              }
            }}
          >
            Save ICE settings
          </Button>
          <Button onClick={() => edit(emptyIce)}>Clear fields</Button>
          <Button onClick={() => edit(null)}>Cancel</Button>
        </>
      )}
      {message && <Typography role="status">{message}</Typography>}
    </Stack>
  );
}
