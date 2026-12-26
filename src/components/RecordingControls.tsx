import {
  Alert,
  Button,
  Stack,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { useState } from "react";
import { useLan, control } from "@services/lan";
import { useSession } from "@services/session";
import { library } from "@services/recordings";
import type { Source } from "@services/contracts";
const grant = (permission: Source, allow: boolean) => control("grant", { permission, allow });
function Approval() {
  const { peer, requested } = useLan();
  const [screen, setScreen] = useState(false),
    [audio, setAudio] = useState(false);
  const video = requested.includes("record"),
    sound = requested.includes("recordAudio");
  function decide(ok: boolean) {
    if (video) void grant("record", ok && screen);
    if (sound) void grant("recordAudio", ok && audio);
  }
  return (
    <Dialog open={video || sound} onClose={() => decide(false)}>
      <DialogTitle>Allow session recording?</DialogTitle>
      <DialogContent>
        <Typography>
          {peer?.name} (COM 2) wants to save your shared content locally on COM 2. Only approve with
          participant permission and in accordance with your organization’s policies. You can revoke
          each permission at any time.
        </Typography>
        {video && (
          <FormControlLabel
            control={<Checkbox checked={screen} onChange={(e) => setScreen(e.target.checked)} />}
            label="Allow recording of my shared screen"
          />
        )}
        {sound && (
          <FormControlLabel
            control={<Checkbox checked={audio} onChange={(e) => setAudio(e.target.checked)} />}
            label="Include my shared audio with screen video"
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => decide(false)}>Deny</Button>
        <Button disabled={!screen && !audio} onClick={() => decide(true)}>
          Allow selected
        </Button>
      </DialogActions>
    </Dialog>
  );
}
export function RecordingStatus({ primary }: { primary: boolean }) {
  const lan = useLan(),
    s = useSession(),
    local = library();
  const live = primary ? lan.recording : local;
  if (lan.phase !== "Connected") return null;
  return (
    <>
      {!primary && local.notice && (
        <Typography variant="caption" color="warning.main">
          {local.notice}
        </Typography>
      )}
      {primary && lan.requested.some((x) => x === "record" || x === "recordAudio") && (
        <Approval key={s.id} />
      )}
      {(live.screen || live.window) && (
        <Typography sx={{ fontWeight: 700 }} color="error">
          ● Recording on COM 2 {live.screen ? " · screen" : ""}
          {live.audio ? " + audio" : ""}
          {live.window ? " · window" : ""}
        </Typography>
      )}
      {primary && s.allowed.record && (
        <Button color="error" onClick={() => void grant("record", false)}>
          Stop screen recording
        </Button>
      )}
      {primary && s.allowed.recordAudio && (
        <Button color="error" onClick={() => void grant("recordAudio", false)}>
          Revoke audio recording
        </Button>
      )}
      {!primary && s.allowed.windowRecord && (
        <Button color="error" onClick={() => void grant("windowRecord", false)}>
          Stop window recording
        </Button>
      )}
      {!primary && local.screen && (
        <Button
          color="error"
          onClick={() => void import("@services/coordinator").then((m) => m.stopScreen())}
        >
          Stop screen recording
        </Button>
      )}
    </>
  );
}
export function RecordingControls() {
  const { phase, peer } = useLan(),
    s = useSession();
  const [confirm, ask] = useState(false);
  if (phase !== "Connected")
    return <Typography>Connect a device to request recording permission.</Typography>;
  return (
    <Stack spacing={1}>
      <Typography>
        Recordings stay on this computer (COM 2). Obtain participant permission and follow your
        organization’s policies. Each approval expires with this session.
      </Typography>
      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
        {!s.allowed.record && (
          <Button onClick={() => void control("request", { permission: "record" })}>
            Request screen recording
          </Button>
        )}
        {!s.allowed.recordAudio && (
          <Button onClick={() => void control("request", { permission: "recordAudio" })}>
            Request audio recording
          </Button>
        )}
        {!s.allowed.windowRecord && (
          <Button onClick={() => ask(true)}>Record my shared window</Button>
        )}
      </Stack>
      <Alert severity="info">
        {peer?.name} · Screen {s.allowed.record ? "approved" : "not approved"} · Audio{" "}
        {s.allowed.recordAudio ? "approved" : "not approved"} · Window{" "}
        {s.allowed.windowRecord ? "approved" : "not approved"}
      </Alert>
      <Dialog open={confirm} onClose={() => ask(false)}>
        <DialogTitle>Record this session’s shared application?</DialogTitle>
        <DialogContent>
          Only the application window you share with {peer?.name} will be saved locally on COM 2. No
          microphone or local audio is included. Confirm that you have permission.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => ask(false)}>Cancel</Button>
          <Button
            onClick={() => {
              ask(false);
              void grant("windowRecord", true);
            }}
          >
            Allow window recording
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
