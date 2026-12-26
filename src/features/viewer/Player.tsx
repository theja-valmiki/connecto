import {
  desktop,
  fullscreen as transition,
  move,
  id,
  editable,
  openViewer,
  detached,
  native,
} from "@services/windows";
import { stopLocal, viewIndicators } from "@services/video";
import { AudioPlayback, AudioStop } from "@components/AudioControls";
import { viewerBridge, useVideo, useOutgoing, callVideo } from "@services/video";
import { VideoSurface } from "@components/VideoSurface";

import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { ViewerLayout } from "@layouts/ViewerLayout";

import { useMedia, zoomBy } from "@services/media";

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
  useEffect(() => viewerBridge(client), [client]);
  const indicators = viewIndicators(),
    full = desktop((s) => s.full),
    { screens, current, primary, error: issue, viewer } = desktop();

  const [paused, pause] = useState(false),
    [zoom, setZoom] = useState(0),
    [error, setError] = useState(false);
  const [visible, show] = useState(true),
    timer = useRef<number>(0);
  const wake = useCallback(() => {
    show(true);
    clearTimeout(timer.current);
    if (full && m.autoHide)
      timer.current = window.setTimeout(() => {
        if (!document.activeElement?.closest("[data-viewer-toolbar]")) show(false);
      }, 2600);
  }, [full, m.autoHide]);
  const fullscreen = useCallback(async (next: boolean) => {
    try {
      await transition(next);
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
    if (!detached && !client && useMedia.getState().viewerMode === "Detached")
      frame = requestAnimationFrame(() => void openViewer());
    else if (native && !detached && (client || useMedia.getState().viewerMode === "Fullscreen"))
      frame = requestAnimationFrame(() => void fullscreen(true));
    return () => {
      cancelAnimationFrame(frame);
      if (!detached && "__TAURI_INTERNALS__" in window) {
        void transition(false).catch(() => {});
        void invoke("close_viewer");
      }
    };
  }, [client, fullscreen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      wake();
      if (editable(e.target) || e.altKey || e.metaKey || e.defaultPrevented) return;
      if (e.key === "F11" && !e.repeat) void fullscreen(!full);
      else if (e.key === "Escape" && full) void fullscreen(false);
      else if (e.ctrlKey && ["=", "+", "-", "0"].includes(e.key))
        setZoom((v) => (e.key === "0" ? 0 : zoomBy(v || 100, e.key === "-" ? -10 : 10)));
      else if (
        e.key === " " &&
        !e.ctrlKey &&
        !e.repeat &&
        !(e.target instanceof Element && e.target.closest("button,a,[role=button],[role=menuitem]"))
      )
        pause((v) => !v);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [full, fullscreen, wake]);
  const exit = () => {
    if (detached) void invoke("return_viewer").catch(() => setError(true));
    else close?.();
  };
  return (
    <Box
      sx={{ height: "100%", width: "100%", overflow: "hidden", bgcolor: "background.default" }}
      onPointerMove={wake}
    >
      <ViewerLayout
        toolbar={
          <Stack
            data-viewer-toolbar=""
            onBlur={wake}
            onFocus={wake}
            spacing={1}
            sx={{ p: 1, maxHeight: "55%", overflow: "auto" }}
          >
            <Typography variant="body2">
              {(detached ? indicators.client : client)
                ? "COM 2 · Shared application window"
                : "COM 1 · Shared screen"}{" "}
              · View only · {paused ? "Paused" : video.status} · {video.stats}
            </Typography>
            {!detached && (client ? <AudioStop /> : <AudioPlayback compact />)}
            {!detached && outgoing.authorized && (
              <Button color="error" onClick={() => callVideo({ kind: "stop" })}>
                Stop sharing · {outgoing.name}
              </Button>
            )}
            {detached && indicators.recording && (
              <Button color="error" onClick={exit}>
                Recording permission · Return to manage
              </Button>
            )}
            {detached && indicators.sharing && (
              <Button color="error" onClick={() => stopLocal()}>
                Stop video sharing
              </Button>
            )}
            {detached && indicators.audio && (
              <Button color="error" onClick={() => stopLocal(true)}>
                Stop audio sharing
              </Button>
            )}
            {issue && (
              <Alert severity="warning" onClose={() => desktop.setState({ error: "" })}>
                {issue}
              </Alert>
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

                {screens.length > 0 && (
                  <select
                    aria-label="Viewer monitor"
                    style={{
                      maxWidth: "100%",
                      font: "inherit",
                      background: "inherit",
                      color: "inherit",
                    }}
                    value={current}
                    onChange={(e) => void move(e.target.value).catch(() => setError(true))}
                  >
                    {screens.map((m) => (
                      <option
                        style={{ color: "black", background: "white" }}
                        key={id(m)}
                        value={id(m)}
                      >
                        {id(m)} {primary === id(m) ? "Primary" : ""} · {m.size.width} ×{" "}
                        {m.size.height} · {Math.round(m.scaleFactor * 100)}%
                      </option>
                    ))}
                  </select>
                )}
                {!detached && (
                  <Button onClick={() => void openViewer()}>
                    {viewer ? "Focus detached viewer" : "Detach"}
                  </Button>
                )}
                {detached && (
                  <Button onClick={() => void getCurrentWindow().close()}>Close window</Button>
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
