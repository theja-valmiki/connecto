import { desktop, id } from "@services/windows";
import { Configuration } from "@components/Management";
import { Stack, TextField, FormControlLabel, Switch, MenuItem } from "@mui/material";
import { AppCard } from "@components/common";
import { Storage } from "../recording";
import { Trust } from "../connection/NetworkActions";
import { type Options } from "@services/options";
import { profilePatch, type profiles } from "@services/media";
export function Advanced({ o, set }: { o: Options; set: (o: Options) => void }) {
  const windows = desktop();
  function field(k: keyof Options, label: string, choices?: string[]) {
    const value = o[k];
    if (typeof value === "boolean")
      return (
        <FormControlLabel
          control={<Switch checked={value} onChange={(_, v) => set({ ...o, [k]: v })} />}
          label={label}
        />
      );
    return (
      <TextField
        size="small"
        label={label}
        select={!!choices}
        value={value}
        type={typeof value === "number" && !choices ? "number" : "text"}
        onChange={(e) =>
          set({
            ...o,
            ...(k === "profile"
              ? profilePatch(e.target.value as keyof typeof profiles)
              : { [k]: typeof value === "number" ? Number(e.target.value) : e.target.value }),
          })
        }
      >
        {choices?.map((c) => (
          <MenuItem value={c} key={c}>
            {c}
          </MenuItem>
        ))}
      </TextField>
    );
  }
  return (
    <Stack spacing={1}>
      <AppCard>
        <details>
          <summary>Connection</summary>
          <Stack spacing={1}>
            {field("discovery", "Discover on opening Connection")}
            {field("reconnect", "Automatic reconnect")}
            {field("timeout", "Reconnect timeout (1–60 seconds)")}Manual IPv4 and IPv6 in Connection
          </Stack>
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Display and Media</summary>
          <Stack spacing={2} sx={{ pt: 2 }}>
            {field("viewerMode", "Default viewer", ["Embedded", "Fullscreen", "Detached"])}
            {field("profile", "Quality profile", ["Balanced", "Performance", "High quality"])}
            {field("resolution", "Resolution", ["720p", "1080p", "1440p", "Original"])}
            {field("fps", "Frame rate", ["15", "30", "60"])}
            {field("adaptive", "Adaptive quality")}
            {field("autoHide", "Auto-hide toolbar")}
            {field("fallback", "Encoding fallback")}
          </Stack>
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Audio</summary>
          {field("volume", "Playback volume (0–100)")}Sharing starts disabled.
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Recording and Storage</summary>
          <Stack spacing={2}>
            <Storage {...o} change={(path) => set({ ...o, path })} />
            {field("minimum", "Minimum free GiB (2–10000)")}
            {field("automatic", "Automatically record authorized streams")}New sessions use the
            saved folder. Separate MP4s per session. External playback for local files. Manual
            retention.
          </Stack>
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Device Configuration</summary>
          <Configuration />
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Privacy and Security</summary>View only. Sharing and recording require fresh
          consent every session. Verify the device identity before remembering a peer.
          <Trust />
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Notifications</summary>
          {field("notifications", "Desktop notifications when supported")}
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Keyboard Shortcuts</summary>
          <p>
            With DualConnect focused, Ctrl + Shift + V opens or focuses an authorized viewer. F11
            toggles fullscreen. Esc exits fullscreen. Alt + F4 closes the window.
          </p>
          <p>
            In the viewer, Space pauses or resumes playback. Ctrl + Plus and Ctrl + Minus zoom. Ctrl
            + 0 resets the view.
          </p>
          <p>
            Windows controls virtual desktops. Press Win + Tab and right-click a window to move it
            to another desktop. Win + Ctrl + D creates a desktop. Win + Ctrl + Left or Right
            switches desktops. Win + Ctrl + F4 closes the desktop.
          </p>
        </details>
      </AppCard>
      <AppCard>
        <details>
          <summary>Windows and displays</summary>
          <p>
            {windows.onDesktop === null
              ? "Desktop detection unavailable. Use Task View."
              : windows.onDesktop
                ? "On current desktop"
                : "On another desktop"}{" "}
            · {windows.viewer ? "Detached viewer" : "Main window"} ·{" "}
            {windows.full ? "Fullscreen" : "Windowed"}
          </p>
          {windows.screens.map((m) => (
            <p key={id(m)}>
              {id(m)} {windows.primary === id(m) ? "Primary" : ""} {m.size.width} × {m.size.height}{" "}
              · {Math.round(m.scaleFactor * 100)}%
            </p>
          ))}
        </details>
      </AppCard>
    </Stack>
  );
}
