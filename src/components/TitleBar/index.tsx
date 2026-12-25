import { memo, useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import Close from "@mui/icons-material/Close";
import Minimize from "@mui/icons-material/Remove";
import Maximize from "@mui/icons-material/CropSquare";
import Restore from "@mui/icons-material/FilterNone";
import logo from "../../../src-tauri/icons/32x32.png";
import type { DeviceRole } from "@/types/ipc";

const labels = { primary: "COM 1", companion: "COM 2", unassigned: "Role unassigned" };
export const TitleBar = memo(function TitleBar({
  role = "unassigned",
  status,
}: {
  role?: DeviceRole;
  status?: string;
}) {
  const [max, setMax] = useState(false);
  const [error, setError] = useState(false);
  const native = "__TAURI_INTERNALS__" in window;
  useEffect(() => {
    if (!native) return;
    const win = getCurrentWindow();
    let active = true,
      sequence = 0;
    const sync = () => {
      const n = ++sequence;
      void win
        .isMaximized()
        .then((value) => {
          if (active && sequence === n) setMax(value);
        })
        .catch(() => {
          if (active) setError(true);
        });
    };
    sync();
    const sub = win.onResized(sync).catch(() => {
      if (active) setError(true);
    });
    return () => {
      active = false;
      void sub.then((off) => off?.());
    };
  }, [native]);
  const controls = [
    { name: "Minimize", Icon: Minimize, action: () => getCurrentWindow().minimize() },
    {
      name: max ? "Restore" : "Maximize",
      Icon: max ? Restore : Maximize,
      action: () => getCurrentWindow().toggleMaximize(),
    },
    { name: "Close", Icon: Close, action: () => getCurrentWindow().close() },
  ];
  return (
    <Box
      component="header"
      sx={{
        display: "flex",
        height: 40,
        bgcolor: "background.paper",
        borderBottom: 1,
        borderColor: "divider",
        userSelect: "none",
      }}
    >
      <Box
        data-tauri-drag-region
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 2,
          "& > *": { pointerEvents: "none" },
        }}
      >
        <img src={logo} width="22" height="22" alt="" draggable={false} />
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          DualConnect
        </Typography>
        <Typography
          variant="caption"
          sx={{ borderLeft: 1, borderColor: "divider", pl: 1.5, ml: 0.5, color: "text.secondary" }}
        >
          {labels[role]}
        </Typography>
        {status}
        {error && <span role="alert">Window command unavailable</span>}
      </Box>
      {controls.map(({ name, Icon, action }) => (
        <Tooltip key={name} title={name}>
          <span>
            <IconButton
              aria-label={name}
              disabled={!native}
              onClick={() => {
                setError(false);
                void action().catch(() => setError(true));
              }}
              sx={{
                width: 46,
                height: 39,
                borderRadius: 0,
                color: "text.primary",
                ...(name === "Close" && {
                  "&:hover": { bgcolor: "error.dark", color: "common.white" },
                }),
              }}
            >
              <Icon sx={{ fontSize: 17 }} />
            </IconButton>
          </span>
        </Tooltip>
      ))}
    </Box>
  );
});
