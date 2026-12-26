import { desktop } from "@services/windows";
import { useEffect, useRef, useState } from "react";
import { Stack, Typography, Button } from "@mui/material";
import {
  useVideo,
  watchVideo,
  presented,
  playbackFailed,
  statsPeer,
  startReceiver,
} from "@services/video";
export function VideoSurface({
  paused = false,
  zoom = 0,
  preview = false,
}: {
  paused?: boolean;
  zoom?: number;
  preview?: boolean;
}) {
  const [hidden, hide] = useState(document.hidden);
  const away = desktop((s) => s.onDesktop === false);
  useEffect(() => {
    const sync = () => hide(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  const suspended = paused || hidden || away;
  const ref = useRef<HTMLVideoElement>(null);
  const { media, status, error, authorized } = useVideo();
  const [width, size] = useState(0);
  useEffect(watchVideo, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.srcObject = media;
    return () => {
      el.srcObject = null;
    };
  }, [media]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !media) return;
    if (suspended) el.pause();
    else
      void el.play().catch((e) => {
        if (el.srcObject === media && e.name !== "AbortError") playbackFailed();
      });
  }, [media, suspended]);
  useEffect(() => {
    if (!media || suspended) return;
    const pc = statsPeer();
    if (!pc) return;
    let bytes = 0,
      at = 0,
      reading = false,
      live = true;
    const timer = setInterval(async () => {
      if (!live || document.hidden || reading) return;
      reading = true;
      try {
        const report = await pc.getStats();
        if (!live) return;
        report.forEach((v) => {
          if (v.type !== "inbound-rtp" || v.kind !== "video" || !v.frameWidth) return;
          const bitrate =
            at && v.timestamp > at
              ? (((v.bytesReceived - bytes) * 8) / (v.timestamp - at) / 1000).toFixed(2) + " Mbps"
              : "";
          bytes = v.bytesReceived;
          at = v.timestamp;
          useVideo.setState({
            stats: [
              v.frameWidth + " × " + v.frameHeight,
              v.framesPerSecond != null ? v.framesPerSecond + " FPS" : "",
              bitrate,
            ]
              .filter(Boolean)
              .join(" · "),
          });
        });
      } catch {
        /* Media may have stopped between samples. */
      } finally {
        reading = false;
      }
    }, 2000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [media, suspended]);
  return (
    <Stack
      sx={{
        height: preview ? 240 : "100%",
        minHeight: 140,
        bgcolor: "#090f18",
        overflow: "auto",
        position: "relative",
        borderRadius: preview ? 1 : 0,
      }}
    >
      <video
        ref={ref}
        muted
        playsInline
        aria-label="Incoming shared video"
        onResize={(e) => size(e.currentTarget.videoWidth)}
        onPlaying={presented}
        onError={() => {
          if (media) playbackFailed();
        }}
        style={{
          display: media ? "block" : "none",
          objectFit: "contain",
          width: zoom && width ? (width * zoom) / 100 : "100%",
          height: zoom ? "auto" : "100%",
          flexShrink: 0,
          margin: "auto",
        }}
      />
      {(!media || error) && (
        <Stack sx={{ m: "auto", p: 2, textAlign: "center", color: "white" }}>
          <Typography>{error || status}</Typography>
          {error && authorized && <Button onClick={() => void startReceiver()}>Retry video</Button>}
        </Stack>
      )}
    </Stack>
  );
}
