import { useOptions } from "@services/options";
import { useEffect, useState } from "react";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { AppCard, PageHeader, SectionHeader, ConfirmationDialog } from "@components/common";
import { Choice, Duration } from "@components/SessionControls";
import { useSession, type Discovery } from "@services/session";
import { NetworkActions, Trust } from "./NetworkActions";
export function ConnectionPage() {
  const s = useSession();
  const { discover } = s;
  useEffect(() => {
    if (useOptions.getState().discovery) discover("Available");
  }, [discover]);
  const [ip, setIp] = useState(""),
    [code, setCode] = useState(""),
    [scenario, choose] = useState<Discovery>("Available");
  const valid =
    /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/.test(ip);
  useEffect(() => {
    if (!s.expires) return;
    const timeout = setTimeout(s.expire, Math.max(0, s.expires - Date.now()));
    return () => clearTimeout(timeout);
  }, [s.expires, s.expire]);
  return (
    <Stack spacing={2}>
      <PageHeader
        title="Connection"
        description="Simulation mode · No network traffic or real authentication"
      />
      {s.error && <Alert severity="warning">{s.error.message}</Alert>}
      <AppCard>
        <Stack spacing={2}>
          {s.phase === "connected" ? (
            <>
              <SectionHeader>Connected to Primary PC</SectionHeader>
              <Typography>
                Pairing grants no sharing permissions. Open Media for the simulated peer workflow.
              </Typography>
              <NetworkActions />
            </>
          ) : s.phase === "reconnecting" ? (
            <Typography>Waiting for connection recovery</Typography>
          ) : s.phase === "discovering" ? (
            <Button onClick={s.disconnect}>Cancel discovery</Button>
          ) : s.phase === "waiting" || s.phase === "approval" ? (
            <>
              <SectionHeader>Pair with Primary PC</SectionHeader>
              <Typography>
                Demo COM 1 code · {s.code} · <Duration until={s.expires} />
              </Typography>
              <TextField
                label="Six-digit pairing code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
              <Button
                variant="contained"
                disabled={code.length !== 6}
                onClick={() => {
                  s.request(code);
                  setCode("");
                }}
              >
                Request pairing
              </Button>
              <Button onClick={s.disconnect}>Cancel</Button>
              <ConfirmationDialog
                title="Simulated COM 1 approval"
                open={s.phase === "approval"}
                onCancel={s.reject}
                onConfirm={s.approve}
              >
                Act as the demo primary device. Confirm to approve pairing only or cancel to reject.
              </ConfirmationDialog>
            </>
          ) : (
            <>
              <SectionHeader>Find a primary device</SectionHeader>
              <Stack direction="row" spacing={1}>
                <Choice
                  label="Discovery scenario"
                  value={scenario}
                  options={["Available", "Unavailable", "Failure"]}
                  onChange={(v) => choose(v as Discovery)}
                />
                <Button variant="contained" onClick={() => s.discover(scenario)}>
                  {s.discovered ? "Refresh" : "Discover"}
                </Button>
              </Stack>
              {s.discovered && (
                <Button variant="outlined" onClick={s.join}>
                  Primary PC · 192.0.2.10 · Join
                </Button>
              )}
              <TextField
                label="Manual IPv4 address"
                error={!!ip && !valid}
                value={ip}
                onChange={(e) => setIp(e.target.value)}
              />
              <Button disabled={!valid} onClick={s.join}>
                Join via manual address
              </Button>
            </>
          )}
        </Stack>
      </AppCard>
      <Trust />
    </Stack>
  );
}
