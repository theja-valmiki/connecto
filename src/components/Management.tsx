import { Stack, Button, Typography } from "@mui/material";
import { control, useLan, requestAccess } from "@services/lan";
import { management, decide, propose } from "@services/management";
import { useSession } from "@services/session";
const labels = {
  metrics: "performance samples",
  logs: "unsent diagnostics (up to 30 days)",
  configuration: "diagnostic interval and change requests",
};
type Scope = keyof typeof labels;
export function Access({ scope }: { scope: Scope }) {
  const allowed = useSession((s) => s.allowed[scope]),
    live = useSession((s) => s.phase === "connected");
  const waiting = useLan((s) => s.awaiting.includes(scope));
  const { last, sync } = management();
  return (
    <Stack>
      <Button disabled={!live || allowed || waiting} onClick={() => requestAccess(scope)}>
        {live
          ? waiting
            ? "Awaiting COM 1 approval"
            : allowed
              ? "Authorized by COM 1"
              : "Request " + labels[scope]
          : "Connect to COM 1"}
      </Button>
      {allowed && scope === "logs" && (
        <Typography>
          {sync} · Last sync {last ? new Date(last).toLocaleString() : "pending"}
        </Typography>
      )}
    </Stack>
  );
}
export function Approvals() {
  const { peer, requested } = useLan();
  const allowed = useSession((s) => s.allowed);
  const { change, seconds, status, sync } = management();
  return (
    <>
      {(Object.keys(labels) as Scope[]).map((permission) => {
        if (!requested.includes(permission) && !allowed[permission]) return null;
        const grant = (allow: boolean) => control("grant", { permission, allow });
        return (
          <Stack key={permission} direction="row" sx={{ alignItems: "center", flexWrap: "wrap" }}>
            {peer?.name} · {labels[permission]} ·{" "}
            {allowed[permission] ? "Allowed" : "Session request"}
            {permission === "logs" && allowed.logs && " · " + sync}
            {!allowed[permission] && (
              <Button onClick={() => grant(true)}>Allow this session</Button>
            )}
            <Button color="error" onClick={() => grant(false)}>
              {allowed[permission] ? "Revoke" : "Decline"}
            </Button>
          </Stack>
        );
      })}
      {allowed.configuration && (
        <Stack direction="row" sx={{ alignItems: "center" }}>
          Current {seconds}s · {status}
          {change && (
            <>
              {" "}
              · {peer?.name} requests a sample every {change.seconds}s while monitoring
              <Button onClick={() => decide(true)}>Approve and save</Button>
              <Button onClick={() => decide(false)}>Reject</Button>
            </>
          )}
        </Stack>
      )}
    </>
  );
}
export function Configuration() {
  const { change, status, seconds } = management();
  return (
    <Stack spacing={1}>
      <Access scope="configuration" />
      <Typography>
        COM 1 diagnostic refresh interval · Effective {seconds ? seconds + "s" : "unavailable"} ·{" "}
        {change ? "Requested " + change.seconds + "s · " : ""}
        {status}
      </Typography>
      <Typography>
        COM 1 must approve each saved change. Monitoring requires separate consent.
      </Typography>
      <Stack direction="row">
        {[3, 5, 10].map((n) => (
          <Button
            key={n}
            disabled={!seconds || !!change || seconds === n}
            onClick={() => propose(n)}
          >
            Request {n}s
          </Button>
        ))}
      </Stack>
    </Stack>
  );
}
