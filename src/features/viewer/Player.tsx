import { library } from "@services/recordings";
import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { ViewerLayout } from "@layouts/ViewerLayout";
import { useSession } from "@services/session";
import { useMedia, quality, zoomBy } from "@services/media";
type View = {
  source: string;
  available: boolean;
  record: boolean;
  quality: string;
  audio: boolean;
};
const detached = location.search === "?detached";
export default function Player({
  client = false,
  close,
}: {
  client?: boolean;
  close?: () => void;
}) {
  const running = library((x) => x.items.some((e) => e.status === "Recording"));
  const s = useSession(),
    m = useMedia();
  const [remote, setRemote] = useState<View | null>(null);
  const [full, setFull] = useState(false),
    [paused, pause] = useState(false),
    [zoom, setZoom] = useState(0),
    [error, setError] = useState(false);
  const [visible, show] = useState(true),
    timer = useRef<number>(0);
  const state: View = remote ?? {
    source: client ? s.windowSource : s.screenSource,
    available: client ? s.active.window : s.active.screen,
    record: running,
    quality: quality(m),
    audio: !client && s.active.audio,
  };
  const serialized = JSON.stringify(state);
  const wake = useCallback(() => {
    show(true);
    clearTimeout(timer.current);
    if (full && m.autoHide) timer.current = window.setTimeout(() => show(false), 2600);
  }, [full, m.autoHide]);
  const fullscreen = useCallback(async (next: boolean) => {
    try {
      await getCurrentWindow().setFullscreen(next);
      setFull(next);
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(wake);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer.current);
    };
  }, [wake]);
  useEffect(() => {
    let frame = 0;
    if (!detached && (client || useMedia.getState().viewerMode === "Fullscreen"))
      frame = requestAnimationFrame(() => void fullscreen(true));
    return () => {
      cancelAnimationFrame(frame);
      if (!detached && "__TAURI_INTERNALS__" in window) {
        void getCurrentWindow().setFullscreen(false);
        void invoke("close_viewer");
      }
    };
  }, [client, fullscreen]);
  useEffect(() => {
    const bus = new BroadcastChannel("dualconnect-viewer");
    if (detached) {
      bus.onmessage = (e) => {
        if (typeof e.data === "string" && e.data.startsWith("{")) setRemote(JSON.parse(e.data));
      };
      bus.postMessage("ready");
    } else {
      bus.onmessage = (e) => {
        if (e.data === "ready") bus.postMessage(serialized);
      };
      bus.postMessage(serialized);
    }
    return () => bus.close();
  }, [serialized]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable=true]"))
        return;
      wake();
      if (e.key === "F11") void fullscreen(!full);
      else if (e.key === "Escape" && full) void fullscreen(false);
      else if (e.ctrlKey && ["=", "+", "-", "0"].includes(e.key))
        setZoom((v) => (e.key === "0" ? 0 : zoomBy(v || 100, e.key === "-" ? -10 : 10)));
      else if (e.key === " " && !(e.target as HTMLElement)?.closest("button")) pause((v) => !v);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [full, fullscreen, wake]);
  const exit = () => {
    if (detached) void getCurrentWindow().close();
    else close?.();
  };
  return (
    <Box
      sx={{ height: "100%", width: "100%", overflow: "hidden", bgcolor: "background.default" }}
      onPointerMove={wake}
    >
      <ViewerLayout
        toolbar={
          <Stack spacing={1} sx={{ p: 1 }}>
            <Typography variant="body2">
              Simulation · View only · {state.quality} ·{" "}
              {state.record ? "Recording on COM 2" : "Recording off"} ·{" "}
              {state.available ? "Sharing" : "Unavailable"}
            </Typography>
            {error && (
              <Alert severity="error" onClose={() => setError(false)}>
                Viewer command failed. Retry or close the viewer.
              </Alert>
            )}
            {visible && (
              <Stack direction="row" sx={{ flexWrap: "wrap" }}>
                <Button onClick={() => void fullscreen(!full)}>
                  {full ? "Exit fullscreen" : "Fullscreen"}
                </Button>
                <Button onClick={() => setZoom(0)}>Fit</Button>
                <Button onClick={() => setZoom(100)}>Actual size</Button>
                <Button aria-label="Zoom out" onClick={() => setZoom(zoomBy(zoom || 100, -10))}>
                  −
                </Button>
                <Button onClick={() => setZoom(0)}>{zoom ? zoom + "%" : "Reset"}</Button>
                <Button aria-label="Zoom in" onClick={() => setZoom(zoomBy(zoom || 100, 10))}>
                  +
                </Button>
                <Button onClick={() => pause(!paused)}>{paused ? "Resume" : "Pause"}</Button>
                {state.audio && (
                  <Button onClick={() => useMedia.setState({ muted: !m.muted })}>
                    {m.muted ? "Unmute" : "Mute"}
                  </Button>
                )}
                {!detached && (
                  <Button onClick={() => void invoke("open_viewer").catch(() => setError(true))}>
                    Detach
                  </Button>
                )}
                <Button onClick={exit}>
                  {detached ? "Return to main window" : "Close viewer"}
                </Button>
              </Stack>
            )}
          </Stack>
        }
      >
        <Box
          sx={{
            width: zoom ? (1280 * zoom) / 100 : "100%",
            height: zoom ? (720 * zoom) / 100 : "100%",
            display: "grid",
            placeContent: "center",
            bgcolor: "background.paper",
            textAlign: "center",
            fontSize: zoom ? (24 * zoom) / 100 : 26,
          }}
        >
          {state.available
            ? paused
              ? "Playback paused"
              : state.source
            : "Waiting for authorized content"}
          <Typography color="text.secondary">Simulated picture · No live media</Typography>
        </Box>
      </ViewerLayout>
    </Box>
  );
}
