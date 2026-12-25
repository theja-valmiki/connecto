import { Box, Stack, Typography } from "@mui/material";
import Screen from "@mui/icons-material/DesktopWindowsOutlined";
import { useSession } from "@services/session";
export function Preview({ incoming = true }: { incoming?: boolean }) {
  const active = useSession((s) => s.active[incoming ? "screen" : "window"]);
  const source = useSession((s) => (incoming ? s.screenSource : s.windowSource));
  return (
    <Stack
      sx={{
        minHeight: incoming ? 208 : 144,
        flex: 1,
        p: 2,
        borderRadius: 1,
        bgcolor: "background.default",
        border: 1,
        borderColor: "divider",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 1,
      }}
    >
      {active ? (
        <Box
          sx={{
            width: "72%",
            border: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
            p: 1,
            borderRadius: 1,
          }}
        >
          <Box sx={{ height: 6, bgcolor: "primary.main", borderRadius: 1, mb: 1 }} />
          <Typography variant="subtitle2">{source}</Typography>
          <Box sx={{ display: "flex", alignItems: "end", gap: 0.5, height: 44 }}>
            {[30, 50, 45, 65, 83, 72, 98].map((h) => (
              <Box
                key={h}
                sx={{ bgcolor: "primary.main", opacity: 0.7, height: h + "%", flex: 1 }}
              />
            ))}
          </Box>
        </Box>
      ) : (
        <Screen color="disabled" sx={{ fontSize: 36 }} />
      )}
      <Typography variant="subtitle2">
        {incoming ? "COM 1 screen" : "COM 2 window"} · {active ? "Simulated preview" : "No stream"}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {active ? "View only · No live content" : "Waiting for an authorized source"}
      </Typography>
    </Stack>
  );
}
