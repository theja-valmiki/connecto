import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import DesktopWindowsOutlinedIcon from "@mui/icons-material/DesktopWindowsOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import SettingsBrightnessOutlinedIcon from "@mui/icons-material/SettingsBrightnessOutlined";
import {
  AppBar,
  Box,
  Container,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Typography,
} from "@mui/material";
import { useAppStore } from "@stores/useAppStore";
import type { ResolvedThemeMode, ThemePreference } from "@themes/theme";

interface MainLayoutProps {
  resolvedTheme: ResolvedThemeMode;
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: "/", label: "Foundation PoC" },
  { to: "/onboarding", label: "Onboarding" },
  { to: "/connection", label: "Connection" },
  { to: "/viewer", label: "Viewer" },
  { to: "/recording", label: "Recording" },
  { to: "/settings", label: "Settings" },
] as const;

export function MainLayout({ resolvedTheme, children }: MainLayoutProps) {
  const themePreference = useAppStore((state) => state.themePreference);
  const setThemePreference = useAppStore((state) => state.setThemePreference);

  const handleThemeChange = (_: React.MouseEvent<HTMLElement>, next: ThemePreference | null) => {
    if (next !== null) {
      setThemePreference(next);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <AppBar position="sticky" color="default" elevation={0}>
        <Toolbar sx={{ gap: 2, flexWrap: "wrap", py: 1 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mr: 2 }}>
            <DesktopWindowsOutlinedIcon color="primary" />
            <Typography variant="h6" component="span">
              DualConnect
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ flexGrow: 1, flexWrap: "wrap" }}>
            {NAV_ITEMS.map((item) => (
              <Box
                key={item.to}
                component={NavLink}
                to={item.to}
                end={item.to === "/"}
                sx={{
                  px: 1.5,
                  py: 0.75,
                  borderRadius: 1,
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  color: "text.secondary",
                  "&.active": {
                    color: "primary.main",
                    bgcolor: "action.selected",
                    fontWeight: 600,
                  },
                }}
              >
                {item.label}
              </Box>
            ))}
          </Stack>

          <ToggleButtonGroup
            size="small"
            exclusive
            value={themePreference}
            onChange={handleThemeChange}
            aria-label="Theme preference"
          >
            <ToggleButton value="system" aria-label="System theme">
              <SettingsBrightnessOutlinedIcon fontSize="small" sx={{ mr: 0.5 }} />
              System
            </ToggleButton>
            <ToggleButton value="light" aria-label="Light theme">
              <LightModeOutlinedIcon fontSize="small" sx={{ mr: 0.5 }} />
              Light
            </ToggleButton>
            <ToggleButton value="dark" aria-label="Dark theme">
              <DarkModeOutlinedIcon fontSize="small" sx={{ mr: 0.5 }} />
              Dark
            </ToggleButton>
          </ToggleButtonGroup>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3, flexGrow: 1 }}>
        {children}
      </Container>

      <Box
        component="footer"
        sx={{
          borderTop: 1,
          borderColor: "divider",
          py: 1.5,
          px: 3,
          display: "flex",
          justifyContent: "space-between",
          color: "text.secondary",
          fontSize: "0.75rem",
        }}
      >
        <span>DualConnect v0.0.1 — Phase 1 Development Foundation</span>
        <span>
          Theme: {resolvedTheme} ({themePreference})
        </span>
      </Box>
    </Box>
  );
}
