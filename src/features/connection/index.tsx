import { IceSettings } from "./IceSettings";
import { routes } from "@services/ice";
import { RecordingControls } from "@components/RecordingControls";
import { AudioSource } from "@components/AudioControls";
import { audioCommand, useAudio } from "@services/audio";
import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AppCard, ConfirmationDialog, PageHeader } from "@components/common";
import { Duration } from "@components/SessionControls";
import { useAppStore } from "@stores/useAppStore";
import { useVideo, useOutgoing, callVideo } from "@services/video";
import { Link } from "react-router-dom";
import { useOptions } from "@services/options";
import { devices, command, control, endpoint, useLan } from "@services/lan";
import { Trust } from "./NetworkActions";

export function LanPanel({ primary = false }: { primary?: boolean }) {
  const paths = routes();
  const audio = useAudio((x) => x.authorized);
  const incoming = useVideo(),
    outgoing = useOutgoing(),
    video = primary ? outgoing : incoming;
  const s = useLan(),
    name = useAppStore((x) => x.deviceName);
  const [ip, setIP] = useState(""),
    [port, setPort] = useState("47921"),
    [code, enter] = useState("");
  const [selected, select] = useState("");
  const [remote, allowRemote] = useState(false);
  const peer = s.peers.find((p) => p.peer.id === selected);
  const route = { selected: peer?.peer.id, remote: !!peer && remote };
  const idle = s.phase === "Disconnected" || s.phase === "Discovering";
  const valid = Number.isInteger(+port) && +port >= 1024 && +port <= 65535;
  useEffect(() => {
    if ("__TAURI_INTERNALS__" in window) void devices();
    if (primary && useOptions.getState().discovery && useLan.getState().phase === "Disconnected")
      void command({ op: "browse" });
    return () => {
      if (useLan.getState().phase === "Discovering") void command({ op: "stopBrowse" });
    };
  }, [primary]);
  return (
    <Stack spacing={1.5} sx={{ width: "100%", overflowWrap: "anywhere" }}>
      {!primary && <Typography variant="h6">{s.phase}</Typography>}
      {s.error && <Alert severity="error">{s.error}</Alert>}

      {idle && (
        <>
          {s.peers.some((p) => p.peer.primary !== primary) && (
            <TextField
              select
              label="Paired device"
              value={peer?.peer.id ?? ""}
              onChange={(e) => {
                select(e.target.value);
                allowRemote(false);
                enter("");
                const address = s.peers.find((p) => p.peer.id === e.target.value)?.address;
                if (primary && address) {
                  const i = address.lastIndexOf(":");
                  setIP(address.slice(0, i).replace("[", "").replace("]", ""));
                  setPort(address.slice(i + 1));
                }
              }}
            >
              <MenuItem value="">LAN pairing</MenuItem>
              {s.peers
                .filter((p) => p.peer.primary !== primary)
                .map((p) => (
                  <MenuItem key={p.peer.id} value={p.peer.id}>
                    {p.peer.name} · {p.peer.id.slice(0, 12)}
                  </MenuItem>
                ))}
            </TextField>
          )}
          {peer && (
            <FormControlLabel
              control={
                <Checkbox checked={remote} onChange={(e) => allowRemote(e.target.checked)} />
              }
              label="Allow a routed IP for this paired device only"
            />
          )}
          {primary && (
            <>
              <Button onClick={() => command({ op: "browse" })}>
                {s.phase === "Discovering" ? "Refresh" : "Discover"} COM 2 consoles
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
                label={route.remote ? "Reachable IPv4 or IPv6 address" : "IP address"}
                value={ip}
                onChange={(e) => setIP(e.target.value.trim())}
              />
            </>
          )}
          <TextField
            size="small"
            label="Signaling port"
            type="number"
            value={port}
            error={!valid}
            onChange={(e) => setPort(e.target.value)}
          />
          {!primary ? (
            <Button
              variant="contained"
              disabled={!valid}
              onClick={() => command({ op: "host", port: +port, name, ...route })}
            >
              Start signaling server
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
                  void command({ op: "join", ...route, address: endpoint(ip, +port), name, code });
                  enter("");
                }}
              >
                Connect
              </Button>
            </>
          )}
        </>
      )}
      {!primary && s.code && (
        <Typography>
          Listening · {s.addresses.join(" · ")} · port {port}. Public reachability unverified.
        </Typography>
      )}
      {idle && <IceSettings />}
      {s.code && !s.selectedOnly && (
        <>
          <Typography variant="h4" sx={{ letterSpacing: 6 }}>
            {s.code}
          </Typography>
          <Typography>
            {s.remaining} attempts · Expires in <Duration until={s.expires * 1000} />
          </Typography>
          {!s.advertised && (
            <Alert severity="warning">
              mDNS unavailable. Use the COM 2 computer’s local IP and port {port}.
            </Alert>
          )}
          <Button
            onClick={async () => {
              await command({ op: "cancel" });
              await command({ op: "host", port: +port, name, ...route });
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
        title="Approve this COM 1 device?"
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
          {paths.ready && (
            <Typography>Data channel ready · {paths.data || "Checking route"}</Typography>
          )}
          {paths.video && <Typography>Video · {paths.video}</Typography>}
          {paths.audio && <Typography>Audio · {paths.audio}</Typography>}
          <Alert severity="success">WebSocket · TLS 1.3 · Heartbeat monitored</Alert>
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
          {primary ? (
            <Stack spacing={1}>
              <Typography>
                Incoming COM 2 window · {incoming.authorized ? "Available" : "Not shared"}
              </Typography>
              {incoming.authorized && outgoing.authorized && (
                <Alert severity="warning">
                  To avoid a repeating picture, keep the viewer outside your shared source.
                </Alert>
              )}
              <Button
                component={Link}
                to="/client/viewer"
                variant="contained"
                disabled={!incoming.authorized}
              >
                Open COM 2 Viewer
              </Button>
              <AudioSource peer={s.peer?.name ?? "COM 2"} />
              {(outgoing.authorized || audio) && (
                <Button
                  color="error"
                  onClick={() => {
                    if (outgoing.authorized) callVideo({ kind: "stop" });
                    if (audio) audioCommand({ kind: "stop" });
                  }}
                >
                  Stop all local sharing
                </Button>
              )}
            </Stack>
          ) : (
            <Button component={Link} to="/console/media">
              Manage window sharing
            </Button>
          )}
          {!primary && <RecordingControls />}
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
      <PageHeader
        title="Connection"
        description="Host on COM 2 · Verify each device before approving"
      />
      <AppCard>
        <LanPanel />
      </AppCard>
      <Trust />
    </Stack>
  );
}
