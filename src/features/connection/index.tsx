import { useEffect, useState } from "react";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { AppCard, ConfirmationDialog, PageHeader } from "@components/common";
import { Duration } from "@components/SessionControls";
import { useAppStore } from "@stores/useAppStore";
import { useVideo, callVideo } from "@services/video";
import { useSession } from "@services/session";
import { useOptions } from "@services/options";
import { command, control, endpoint, useLan } from "@services/lan";
import { Trust } from "./NetworkActions";

const labels = {
  audio: "Audio",
  record: "Screen recording",
  window: "Application window",
  windowRecord: "Window recording",
};
export function LanPanel({ primary = false }: { primary?: boolean }) {
  const video = useVideo();
  const s = useLan(),
    name = useAppStore((x) => x.deviceName),
    allowed = useSession((x) => x.allowed);
  const [ip, setIP] = useState(""),
    [port, setPort] = useState("47921"),
    [code, enter] = useState("");
  const idle = s.phase === "Disconnected" || s.phase === "Discovering";
  const valid = Number.isInteger(+port) && +port >= 1024 && +port <= 65535;
  useEffect(() => {
    if (!primary && useOptions.getState().discovery && useLan.getState().phase === "Disconnected")
      void command({ op: "browse" });
    return () => {
      if (useLan.getState().phase === "Discovering") void command({ op: "stopBrowse" });
    };
  }, [primary]);
  return (
    <Stack spacing={1.5} sx={{ width: "100%", overflowWrap: "anywhere" }}>
      <Typography variant="h6">{s.phase}</Typography>

      {idle && (
        <>
          {!primary && (
            <>
              <Button onClick={() => command({ op: "browse" })}>
                {s.phase === "Discovering" ? "Refresh" : "Discover"} primary devices
              </Button>
              {s.phase === "Discovering" && !s.devices.length && (
                <Typography>No devices yet. Try a manual address.</Typography>
              )}
              {s.devices.map((d) => (
                <Button
                  key={d.address + d.name}
                  variant="outlined"
                  onClick={() => {
                    const i = d.address.lastIndexOf(":");
                    setIP(d.address.slice(0, i).replace("[", "").replace("]", ""));
                    setPort(d.address.slice(i + 1));
                  }}
                >
                  {d.name} · {d.address} · Available (unverified)
                </Button>
              ))}
              <TextField
                label="IP address"
                value={ip}
                onChange={(e) => setIP(e.target.value.trim())}
              />
            </>
          )}
          <TextField
            size="small"
            label="LAN port"
            type="number"
            value={port}
            error={!valid}
            onChange={(e) => setPort(e.target.value)}
          />
          {primary ? (
            <Button
              variant="contained"
              disabled={!valid}
              onClick={() => command({ op: "host", port: +port, name })}
            >
              Create Session
            </Button>
          ) : (
            <>
              <TextField
                label="Six-digit pairing code"
                type="password"
                autoComplete="off"
                value={code}
                onChange={(e) => enter(e.target.value.replace(/\D/g, "").slice(0, 6))}
                helperText="Leave blank only if both devices already trust each other."
              />
              <Button
                variant="contained"
                disabled={!valid || !ip || (!!code && code.length !== 6)}
                onClick={() => {
                  void command({ op: "join", address: endpoint(ip, +port), name, code });
                  enter("");
                }}
              >
                Connect
              </Button>
            </>
          )}
        </>
      )}
      {s.code && (
        <>
          <Typography variant="h4" sx={{ letterSpacing: 6 }}>
            {s.code}
          </Typography>
          <Typography>
            {s.remaining} attempts · Expires in <Duration until={s.expires * 1000} />
          </Typography>
          {!s.advertised && (
            <Alert severity="warning">
              mDNS unavailable. Use the primary computer’s local IP and port {port}.
            </Alert>
          )}
          <Button
            onClick={async () => {
              await command({ op: "cancel" });
              await command({ op: "host", port: +port, name });
            }}
          >
            New code
          </Button>
        </>
      )}
      {s.peer && (
        <Typography>
          {s.peer.name} · {s.peer.id}
        </Typography>
      )}
      <ConfirmationDialog
        open={!!s.request}
        title="Allow this companion?"
        onCancel={() => void control("reject", { request: s.request })}
        onConfirm={() => void control("approve", { request: s.request })}
      >
        <Typography sx={{ overflowWrap: "anywhere" }}>
          {s.peer?.name} · {s.peer?.id}
        </Typography>
        Pairing grants no sharing or recording permission.
      </ConfirmationDialog>
      {s.phase === "Connected" ? (
        <>
          <Alert severity="success">TLS 1.3 · Heartbeat monitored</Alert>
          <Stack spacing={1}>
            <Typography>Screen · {video.status}</Typography>
            {video.error && <Alert severity="error">{video.error}</Alert>}
            {primary ? (
              <>
                {s.requested.includes("screen") && !video.authorized && (
                  <Alert
                    severity="info"
                    action={
                      <Button
                        onClick={() => control("grant", { permission: "screen", allow: false })}
                      >
                        Deny
                      </Button>
                    }
                  >
                    {s.peer?.name} requested your screen.
                  </Alert>
                )}
                {video.name && (
                  <Alert severity={video.authorized ? "success" : "warning"}>
                    {video.authorized ? "Sharing authorized" : "Share"} “{video.name}” with{" "}
                    {s.peer?.name}
                    {video.authorized
                      ? ""
                      : "? Everything visible in this source may be seen by the companion."}{" "}
                    {video.effective}
                  </Alert>
                )}
                {!video.source ? (
                  <Button
                    variant="outlined"
                    disabled={video.status === "Choosing source" && !video.error}
                    onClick={() => callVideo({ kind: "pick" })}
                  >
                    Choose display or window
                  </Button>
                ) : (
                  <>
                    {!video.authorized && (
                      <Button
                        variant="contained"
                        onClick={() => callVideo({ kind: "start", source: video.source })}
                      >
                        Start sharing
                      </Button>
                    )}
                    <Button color="error" onClick={() => callVideo({ kind: "stop" })}>
                      {video.authorized ? "Stop sharing" : "Cancel selection"}
                    </Button>
                    <Typography variant="caption">
                      To change source, stop and choose again.
                    </Typography>
                  </>
                )}
              </>
            ) : (
              !video.authorized && (
                <Button onClick={() => control("request", { permission: "screen" })}>
                  Request screen sharing
                </Button>
              )
            )}
          </Stack>
          {(Object.keys(labels) as (keyof typeof labels)[]).map((p) => {
            const mine = primary === !p.startsWith("window");
            return (
              <Stack
                key={p}
                direction="row"
                sx={{ alignItems: "center", justifyContent: "space-between" }}
              >
                <Typography>
                  {labels[p]} ·{" "}
                  {allowed[p] ? "Authorized" : s.requested.includes(p) ? "Requested" : "Off"}
                </Typography>
                {mine ? (
                  <>
                    <Button onClick={() => control("grant", { permission: p, allow: !allowed[p] })}>
                      {allowed[p] ? "Revoke" : "Allow"}
                    </Button>
                    {s.requested.includes(p) && (
                      <Button onClick={() => control("grant", { permission: p, allow: false })}>
                        Deny
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    disabled={allowed[p]}
                    onClick={() => control("request", { permission: p })}
                  >
                    Request
                  </Button>
                )}
              </Stack>
            );
          })}
          {!s.trusted && (
            <Button onClick={() => control("remember")}>Remember this device locally</Button>
          )}
          <Button color="error" onClick={() => control("disconnect")}>
            Disconnect session
          </Button>
        </>
      ) : (
        s.phase !== "Disconnected" && (
          <Button onClick={() => command({ op: "cancel" })}>Cancel</Button>
        )
      )}
    </Stack>
  );
}
export function ConnectionPage() {
  return (
    <Stack spacing={2}>
      <PageHeader title="Connection" description="Private LAN · Verify the peer before approving" />
      <AppCard>
        <LanPanel />
      </AppCard>
      <Trust />
    </Stack>
  );
}
