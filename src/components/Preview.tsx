import { Stack, Typography } from "@mui/material";
import Screen from "@mui/icons-material/DesktopWindowsOutlined";
import { VideoSurface } from "./VideoSurface";
import { useVideo } from "@services/video";
export function Preview({ incoming = true }: { incoming?: boolean }) {
  const available = useVideo((s) => s.authorized);
  if (incoming && available) return <VideoSurface preview />;
  return (
    <Stack
      sx={{
        minHeight: incoming ? 208 : 144,
        flex: 1,
        p: 2,
        borderRadius: 1,
        bgcolor: "background.default",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 1,
      }}
    >
      <Screen color="disabled" sx={{ fontSize: 36 }} />
      <Typography variant="subtitle2">
        {incoming ? "COM 1 · Waiting for local screen approval" : "Outgoing window unavailable"}
      </Typography>
    </Stack>
  );
}
