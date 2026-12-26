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
    if (
      notice &&
      useOptions.getState().notifications &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        new Notification(
          notice.module === "Connection" ? "DualConnect LAN" : "DualConnect simulation",
          { body: notice.message },
        );
      } catch {
        /* In-app alert remains available. */
      }
    }
  }, [notice]);
  useEffect(() => {
    if (!("__TAURI_INTERNALS__" in window)) return;
    const off = getCurrentWindow().onCloseRequested((e) => {
      if (session().started || draftState.dirty) {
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
      {role && update && String(version) !== "0.6.0" && !notice && (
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
        <DialogContent>Exit closes the LAN session and discards unsaved changes.</DialogContent>
        <DialogActions>
          <Button onClick={() => ask(false)}>Cancel</Button>
          <Button
            onClick={() => {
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
