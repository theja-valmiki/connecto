import { AudioPlayback, AudioStop } from "@components/AudioControls";
import { viewerBridge, useVideo, useOutgoing, callVideo } from "@services/video";
import { VideoSurface } from "@components/VideoSurface";

import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { ViewerLayout } from "@layouts/ViewerLayout";

import { useMedia, zoomBy } from "@services/media";
const detached = location.search === "?detached";
export default function Player({
  client = false,
  close,
}: {
  client?: boolean;
  close?: () => void;
}) {
  const outgoing = useOutgoing(),
    video = useVideo(),
    m = useMedia();
  useEffect(viewerBridge, []);
  const [full, setFull] = useState(false),
    [paused, pause] = useState(false),
    [zoom, setZoom] = useState(0),
    [error, setError] = useState(false);
  const [visible, show] = useState(true),
    timer = useRef<number>(0);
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
              {client ? "COM 2 · Shared application window" : "COM 1 · Shared screen"} · View only ·{" "}
              {paused ? "Paused" : video.status} · {video.stats}
            </Typography>
            {!detached && (client ? <AudioStop /> : <AudioPlayback compact />)}
            {!detached && outgoing.authorized && (
              <Button color="error" onClick={() => callVideo({ kind: "stop" })}>
                Stop sharing · {outgoing.name}
              </Button>
            )}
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

                {!client && !detached && (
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
        <VideoSurface paused={paused} zoom={zoom} />
      </ViewerLayout>
    </Box>
  );
}
