import { library } from "@services/recordings";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { desktop, native, persist } from "@services/windows";
import { useOutgoing, useVideo } from "@services/video";
import { useAudio } from "@services/audio";
import { useSession } from "@services/session";
import { log } from "@services/events";
import { useEffect, useState } from "react";
import { Alert, Button, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { getCurrentWindow } from "@tauri-apps/api/window";

import { session } from "@services/session";
import { events } from "@services/events";
import { useOptions } from "@services/options";
import { useAppStore } from "@stores/useAppStore";
import { version } from "../../package.json";
import { draftState } from "@services/options";
export function Lifecycle() {
  const [exit, ask] = useState(false),
    [update, show] = useState(true);
  const role = useAppStore((s) => s.role);
  const notice = events((s) => s.banner);
  useEffect(() => {
    if (!native) return;
    let last = 0;
    function notify(kind: string) {
      if (!useOptions.getState().notifications || Date.now() - last < 3000) return;
      last = Date.now();
      void invoke("desktop_notice", { kind }).catch(() => {
        /* keep in-app state visible */
      });
    }
    const off = listen("session-interrupted", () =>
      log(
        "Connection",
        "Windows interrupted the session. Reconnect and authorize sharing again.",
        "warning",
      ),
    );
    const subscriptions = [
      library.subscribe((s, p) => {
        if (s.notice && s.notice !== p.notice) notify("recordFailure");
        else if (s.screen !== p.screen || s.window !== p.window)
          notify(s.screen || s.window ? "recording" : "recordEnded");
      }),
      useSession.subscribe((s, p) => {
        if (s.phase === p.phase) return;
        if (s.phase === "connected") notify(p.phase === "reconnecting" ? "restored" : "connected");
        else if (s.phase === "reconnecting" || (s.phase === "disconnected" && p.started))
          notify(s.phase);
      }),
      useOutgoing.subscribe((s, p) => {
        if (s.error && !p.error) notify("source");
        else if (s.authorized !== p.authorized) notify(s.authorized ? "video" : "videoOff");
      }),
      useVideo.subscribe((s, p) => {
        if (s.authorized && !p.authorized) notify("incoming");
      }),
      useAudio.subscribe((s, p) => {
        if (s.error && !p.error) notify("source");
        else if (s.authorized !== p.authorized) notify(s.authorized ? "audio" : "audioOff");
      }),
      desktop.subscribe((s, p) => {
        if (s.error && s.error !== p.error) {
          log("Window", s.error, "warning");
          notify("display");
        }
      }),
    ];
    return () => {
      subscriptions.forEach((fn) => fn());
      void off.then((fn) => fn());
    };
  }, []);
  useEffect(() => {
    if (!("__TAURI_INTERNALS__" in window)) return;
    const off = getCurrentWindow().onCloseRequested((e) => {
      persist();
      if (
        session().started ||
        draftState.dirty ||
        useAudio.getState().authorized ||
        useOutgoing.getState().authorized ||
        useVideo.getState().authorized
      ) {
        e.preventDefault();
        ask(true);
      }
    });
    return () => {
      void off.then((fn) => fn());
    };
  }, []);
  return (
    <>
      {role && update && String(version) !== "0.7.0" && !notice && (
        <Alert
          sx={{ maxWidth: 330 }}
          severity="info"
          onClose={() => show(false)}
          action={<Button onClick={() => show(false)}>Dismiss</Button>}
        >
          Simulated update · {version} to 0.4.1 · Viewer improvements{" "}
          <Button disabled>Install unavailable</Button>
        </Alert>
      )}
      <Dialog open={exit} onClose={() => ask(false)}>
        <DialogTitle>Exit DualConnect?</DialogTitle>
        <DialogContent>
          Exit stops sharing, closes the viewer and LAN session and discards unsaved changes.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => ask(false)}>Cancel</Button>
          <Button
            onClick={async () => {
              persist();
              if (role === "COM2" && native)
                await import("@services/coordinator").then((m) => m.finishRecordings());
              session().disconnect();
              void getCurrentWindow().destroy();
            }}
          >
            Exit
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
