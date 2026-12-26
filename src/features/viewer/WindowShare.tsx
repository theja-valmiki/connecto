import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import { useSession } from "@services/session";
import { callVideo, useOutgoing, requested, useWindowQuality } from "@services/video";

// Consume one existing Annex B keyframe at a time. No second capture or encoder.
function WindowPreview({ session, source }: { session: string; source: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [message, setMessage] = useState("Waiting for an encoded keyframe");
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || typeof VideoDecoder === "undefined") return;
    let live = true,
      timer = 0;
    const failed = () => {
      if (live) setMessage("Local preview unavailable. Sharing can continue.");
    };
    const decoder = new VideoDecoder({
      output(frame) {
        try {
          if (!live) return;
          el.width = Math.min(frame.displayWidth, 640);
          el.height = Math.round((el.width * frame.displayHeight) / frame.displayWidth);
          ctx.drawImage(frame, 0, 0, el.width, el.height);
          setMessage("");
        } finally {
          frame.close();
        }
      },
      error: failed,
    });
    async function next() {
      if (!live) return;
      try {
        if (!document.hidden) {
          const data = await invoke<ArrayBuffer>("window_preview", { session, source });
          if (!live) return;
          if (decoder.state === "unconfigured")
            decoder.configure({ codec: "avc1.4D001F", optimizeForLatency: true });
          decoder.decode(
            new EncodedVideoChunk({
              type: "key",
              timestamp: Math.round(performance.now() * 1000),
              data,
            }),
          );
          await decoder.flush();
        }
      } catch {
        failed();
      }
      if (live && decoder.state !== "closed") timer = window.setTimeout(() => void next(), 750);
    }
    void next();
    return () => {
      live = false;
      clearTimeout(timer);
      if (decoder.state !== "closed") decoder.close();
      ctx.clearRect(0, 0, el.width, el.height);
    };
  }, [session, source]);
  return (
    <Box sx={{ textAlign: "center", bgcolor: "background.default", p: 1 }}>
      <canvas
        ref={canvas}
        aria-label="Outgoing window keyframe preview"
        style={{ display: message ? "none" : "inline", maxWidth: "100%", maxHeight: 210 }}
      />
      <Typography variant="caption" component="div">
        {typeof VideoDecoder === "undefined"
          ? "WebCodecs preview unavailable"
          : message || "Outgoing preview · keyframes only"}
      </Typography>
    </Box>
  );
}
export function WindowShare() {
  const { id, peer, phase } = useSession();
  const v = useOutgoing();
  const { source } = v;
  if (phase !== "connected") return <Typography>Connect to COM 1 to select a window.</Typography>;
  return (
    <Stack spacing={1.5}>
      <Typography>
        {v.status} · {peer}
      </Typography>
      {v.error && <Alert severity="error">{v.error}</Alert>}
      {!source ? (
        <Button
          variant="outlined"
          disabled={v.status === "Choosing source" && !v.error}
          onClick={() => callVideo({ kind: "pick" })}
        >
          Select Application Window
        </Button>
      ) : (
        <>
          {!v.name ? (
            <Stack spacing={1} sx={{ maxHeight: 240, overflow: "auto" }}>
              {v.labels.length === 0 && (
                <Alert severity="info">
                  No eligible windows. Open an application and try again.
                </Alert>
              )}
              {v.labels.map((label, index) => (
                <Button
                  key={index}
                  sx={{ justifyContent: "flex-start", overflowWrap: "anywhere" }}
                  onClick={() => callVideo({ kind: "select", source, index })}
                >
                  {label}
                </Button>
              ))}
            </Stack>
          ) : (
            <>
              <Alert
                severity={v.authorized ? "success" : "warning"}
                sx={{ overflowWrap: "anywhere" }}
              >
                {v.authorized ? "Sharing authorized" : "Share"} “{v.name}” with {peer}
                {v.authorized ? "." : "? Only this window will be visible to COM 1 while viewing."}
              </Alert>
              {v.minimized && (
                <Alert severity="info">Restore the selected window to resume video.</Alert>
              )}
              {!v.authorized && (
                <Button
                  variant="contained"
                  disabled={v.minimized}
                  onClick={() => {
                    callVideo({
                      kind: "start",
                      source,
                      quality: requested(useWindowQuality.getState()),
                    });
                  }}
                >
                  Start Sharing
                </Button>
              )}
              {v.authorized && v.rate > 0 && !v.minimized && (
                <WindowPreview key={source} session={id} source={source} />
              )}
            </>
          )}
          <Button color="error" onClick={() => callVideo({ kind: "stop" })}>
            {v.authorized ? "Stop Sharing" : "Cancel"}
          </Button>
          <Button onClick={() => callVideo({ kind: "change", source })}>
            Change Application Window
          </Button>
        </>
      )}
    </Stack>
  );
}
