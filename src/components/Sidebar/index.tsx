import Chat from "@mui/icons-material/ChatOutlined";
import { memo } from "react";
import { NavLink } from "react-router-dom";
import { Box, IconButton, Stack, Tooltip, Typography, ListItemButton } from "@mui/material";
import Dashboard from "@mui/icons-material/SpaceDashboardOutlined";
import Connection from "@mui/icons-material/LanOutlined";
import Media from "@mui/icons-material/LiveTvOutlined";
import Recordings from "@mui/icons-material/VideoLibraryOutlined";
import Performance from "@mui/icons-material/SpeedOutlined";
import Logs from "@mui/icons-material/ArticleOutlined";
import Settings from "@mui/icons-material/SettingsOutlined";
import Collapse from "@mui/icons-material/MenuOpen";
import Expand from "@mui/icons-material/Menu";
import Light from "@mui/icons-material/LightModeOutlined";
import Dark from "@mui/icons-material/DarkModeOutlined";
import System from "@mui/icons-material/DesktopWindowsOutlined";
import { useAppStore } from "@stores/useAppStore";
import { designTokens } from "@themes/tokens";
const groups = [
  {
    group: "Workspace",
    items: [
      ["Home", "/console", Dashboard],
      ["Chat & Suggestions", "/chat", Chat],
      ["Connection", "/connection", Connection],
      ["Media", "/media", Media],
      ["Recordings", "/recordings", Recordings],
    ],
  },
  {
    group: "System",
    items: [
      ["Performance", "/performance", Performance],
      ["Logs", "/logs", Logs],
      ["Settings", "/settings", Settings],
    ],
  },
] as const;
const modes = [
  ["system", System],
  ["light", Light],
  ["dark", Dark],
] as const;
export const Sidebar = memo(function Sidebar({
  collapsed,
  toggle,
}: {
  collapsed: boolean;
  toggle: () => void;
}) {
  const saving = useAppStore((s) => s.saving);
  const pref = useAppStore((s) => s.themePreference),
    set = useAppStore((s) => s.setThemePreference);
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  return (
    <Stack
      component="nav"
      aria-label="Main navigation"
      sx={{
        width: collapsed ? 64 : 220,
        flexShrink: 0,
        transition: `width ${designTokens.duration}ms`,
        overflowX: "hidden",
        overflowY: "auto",
        px: 1.25,
        py: 1.5,
        bgcolor: "background.paper",
        borderRight: 1,
        borderColor: "divider",
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          pl: collapsed ? 0 : 1.5,
          mb: 1,
        }}
      >
        {!collapsed && (
          <Typography variant="subtitle2" sx={{ fontWeight: 650 }}>
            Navigation
          </Typography>
        )}
        <Tooltip title={label}>
          <IconButton
            size="small"
            disabled={saving}
            onClick={toggle}
            aria-expanded={!collapsed}
            aria-label={label}
          >
            {collapsed ? <Expand fontSize="small" /> : <Collapse fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Stack>
      {groups.map(({ group, items }) => (
        <Box key={group} sx={{ mb: 1.5 }}>
          {!collapsed && (
            <Typography
              sx={{
                px: 1.5,
                py: 0.75,
                letterSpacing: 1.3,
                fontWeight: 650,
                fontSize: 11,
                textTransform: "uppercase",
                color: "text.secondary",
              }}
            >
              {group}
            </Typography>
          )}
          {items.map(([name, path, Icon]) => (
            <Tooltip key={path} title={collapsed ? name : ""} placement="right">
              <ListItemButton
                component={NavLink}
                end
                to={path === "/console" ? path : "/console" + path}
                aria-label={name}
                sx={{
                  borderRadius: 1,
                  gap: 1.5,
                  px: 1.5,
                  mb: 0.25,
                  minHeight: 39,
                  whiteSpace: "nowrap",
                  fontSize: 14,
                  "&.active": {
                    bgcolor: "action.selected",
                    fontWeight: 650,
                    "& svg": { color: "primary.main" },
                    "&:before": {
                      content: '""',
                      position: "absolute",
                      left: 0,
                      height: 20,
                      width: 3,
                      borderRadius: 1,
                      bgcolor: "primary.main",
                    },
                  },
                }}
              >
                <Icon fontSize="small" />
                {!collapsed && name}
              </ListItemButton>
            </Tooltip>
          ))}
        </Box>
      ))}
      <Stack
        direction={collapsed ? "column" : "row"}
        role="group"
        aria-label="Appearance"
        sx={{ mt: "auto", p: 0.5, gap: 0.5, bgcolor: "background.default", borderRadius: 1 }}
      >
        {modes.map(([mode, Icon]) => {
          const name = mode[0]!.toUpperCase() + mode.slice(1) + " theme";
          return (
            <Tooltip key={mode} title={name}>
              <IconButton
                disabled={saving}
                value={mode}
                aria-label={name}
                aria-pressed={pref === mode}
                size="small"
                onClick={() => set(mode)}
                sx={{
                  flex: 1,
                  borderRadius: 0.75,
                  ...(pref === mode && {
                    bgcolor: "background.paper",
                    color: "primary.main",
                    boxShadow: 1,
                  }),
                }}
              >
                <Icon fontSize="small" />
              </IconButton>
            </Tooltip>
          );
        })}
      </Stack>
    </Stack>
  );
});
