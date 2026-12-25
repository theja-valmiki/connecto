import { Button, Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Link } from "react-router-dom";
import { DevLandingPage } from "./DevLandingPage";
export default function Diagnostics({ home }: { home: string }) {
  const theme = useTheme();
  return (
    <Box sx={{ width: "100%", containerType: "inline-size" }}>
      <Button component={Link} to={home + "/settings"} sx={{ mb: 2 }}>
        Back to settings
      </Button>
      <DevLandingPage resolvedTheme={theme.palette.mode} />
    </Box>
  );
}
