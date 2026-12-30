import { useRef, useEffect, useState } from "react";
import { Box, Stack, Button, Typography, Paper } from "@mui/material";
import { useChat, pauseChat, type Message } from "@services/chat";
function Code({ body }: { body: string }) {
  const parts = body.split(
    /(\b(?:async|await|class|const|def|else|export|false|fn|for|function|if|import|let|new|null|public|return|select|static|true|var|void|while)\b)/gi,
  );
  return (
    <Box
      component="pre"
      sx={{
        overflowX: "auto",
        fontFamily: "monospace",
        fontSize: 14,
        p: 1.5,
        bgcolor: "action.hover",
        borderRadius: 1,
      }}
    >
      <code>
        {parts.map((v, i) =>
          i % 2 ? (
            <Box component="strong" key={i} sx={{ color: "primary.main" }}>
              {v}
            </Box>
          ) : (
            v
          ),
        )}
      </code>
    </Box>
  );
}
export function Bubble({ m, status }: { m: Message; status?: string }) {
  const [notice, set] = useState("");
  return (
    <Paper
      variant="outlined"
      sx={{ p: 1.5, textAlign: "left", minWidth: 0, overflowWrap: "anywhere" }}
    >
      <Typography variant="caption" color="text.secondary">
        {new Date(m.createdAt).toLocaleString()} &middot; {m.type === "CODE" ? m.language : "Text"}{" "}
        {status && " / " + status}
      </Typography>
      {m.type === "CODE" ? (
        <Code body={m.content} />
      ) : (
        <Typography sx={{ whiteSpace: "pre-wrap" }}>{m.content}</Typography>
      )}
      {status && (
        <Stack direction="row" sx={{ alignItems: "center" }}>
          <Typography variant="caption" sx={{ flex: 1 }}>
            {m.username} &middot; Session {m.sessionId}
          </Typography>
          {m.type === "CODE" && (
            <Button
              onClick={() =>
                void navigator.clipboard
                  .writeText(m.content)
                  .then(() => set("Copied"))
                  .catch(() => set("Copy failed"))
              }
            >
              {notice || "Copy code"}
            </Button>
          )}
        </Stack>
      )}
    </Paper>
  );
}
export function Viewer() {
  const { received, paused } = useChat();
  const box = useRef<HTMLDivElement>(null),
    bottom = useRef(true);
  useEffect(() => {
    if (bottom.current && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [received]);
  return (
    <>
      <Stack
        ref={box}
        onScroll={(e) => {
          const v = e.currentTarget;
          bottom.current = v.scrollHeight - v.scrollTop - v.clientHeight < 48;
        }}
        sx={{ maxHeight: "42vh", overflow: "auto", gap: 1, "& > *": { flexShrink: 0 } }}
      >
        {!received.length && (
          <Typography color="text.secondary">
            No suggestions yet. Messages will appear here in read-only mode.
          </Typography>
        )}
        {received.map((m) => (
          <Bubble key={m.id} m={m} />
        ))}
      </Stack>
      <Button onClick={() => pauseChat(!paused)}>
        {paused ? "Resume suggestions" : "Pause suggestions"}
      </Button>
    </>
  );
}
