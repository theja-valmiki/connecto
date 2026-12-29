import { useLan } from "@services/lan";
import { Trust } from "../connection/NetworkActions";
import { draftState } from "@services/options";
import { Suspense, lazy, useEffect } from "react";
import { defaults, saveOptions, validOptions, useOptions, type Options } from "@services/options";
import { log } from "@services/events";
const Advanced = lazy(() => import("./Advanced").then((m) => ({ default: m.Advanced })));
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { AppCard, PageHeader, SectionHeader } from "@components/common";
import { useAppStore } from "@stores/useAppStore";
import { validName, type Role } from "@/types/preferences";
import { version } from "../../../package.json";

import { ChangeRole } from "./ChangeRole";
export function SettingsPage({ role }: { role: Role }) {
  const locked = useLan((s) => !["Disconnected", "Discovering"].includes(s.phase));
  const saved = useAppStore((s) => s.deviceName);
  const saving = useAppStore((s) => s.saving);
  const theme = useAppStore((s) => s.themePreference);
  const update = useAppStore((s) => s.updatePreferences);
  const [draft, setDraft] = useState<string | null>(null);
  const name = draft ?? saved;
  const options = useOptions();
  const [changes, set] = useState<Options | null>(null);
  const o = changes ?? options;
  const valid = validName(name.trim()) && validOptions(o);
  const dirty = name !== saved || changes !== null;
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  useEffect(() => {
    draftState.dirty = dirty;
    function leave(e: MouseEvent) {
      if (
        dirty &&
        (e.target as HTMLElement).closest("a") &&
        !window.confirm("Discard unsaved settings?")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    document.addEventListener("click", leave, true);
    return () => {
      document.removeEventListener("click", leave, true);
      draftState.dirty = false;
    };
  }, [dirty]);
  const home = role === "COM1" ? "/client" : "/console";
  return (
    <Stack spacing={2} sx={{ width: "100%", maxWidth: 680, mx: "auto" }}>
      <PageHeader
        title="Application Settings"
        actions={
          <Button component={Link} to={home}>
            Back
          </Button>
        }
      />
      <AppCard>
        <Stack spacing={2}>
          <Stack
            direction="row"
            sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
          >
            <SectionHeader>General · Device role · COM {role.slice(-1)}</SectionHeader>
            <ChangeRole role={role} />
          </Stack>
          <TextField
            label={role === "COM1" ? "Username" : "Device name"}
            disabled={saving || locked}
            error={!valid}
            helperText={!valid ? "Enter 1 to 64 characters without control characters." : undefined}
            value={name}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              disabled={!valid || saving || !dirty || (locked && name !== saved)}
              onClick={async () => {
                try {
                  if (
                    changes?.notifications &&
                    "Notification" in window &&
                    Notification.permission === "default"
                  )
                    await Notification.requestPermission();
                  if (name.trim() !== saved && !(await update({ deviceName: name.trim() }))) return;
                  setDraft(null);
                  if (changes) {
                    saveOptions(changes);
                    set(null);
                  }
                  log("Settings", "Preferences saved", "success");
                } catch {
                  log("Settings", "Save failed. Check local storage and retry.", "critical");
                }
              }}
            >
              Save
            </Button>
            <Button
              disabled={saving || !dirty}
              onClick={() => {
                setDraft(null);
                set(null);
              }}
            >
              Cancel
            </Button>
          </Stack>
        </Stack>
      </AppCard>
      <AppCard>
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
        >
          <SectionHeader>Appearance</SectionHeader>
          {role === "COM2" && (
            <Button onClick={() => void update({ sidebarCollapsed: !collapsed })}>
              {collapsed ? "Expand" : "Collapse"} sidebar
            </Button>
          )}
          <ToggleButtonGroup size="small" exclusive value={theme} aria-label="Theme">
            {(["system", "light", "dark"] as const).map((mode) => (
              <ToggleButton
                disabled={saving}
                key={mode}
                value={mode}
                onClick={() => void update({ themePreference: mode })}
              >
                {mode}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
      </AppCard>
      <Typography>Manual launch · Automatic startup disabled</Typography>
      {role === "COM2" && (
        <>
          <Suspense fallback="Loading console defaults...">
            <Advanced o={o} set={set} />
          </Suspense>
          <Button
            onClick={() => {
              if (
                window.confirm(
                  "Reset console defaults? Save to apply. Recordings and logs are kept.",
                )
              )
                set(defaults);
            }}
          >
            Reset console defaults
          </Button>
          {!validOptions(o) && (
            <Typography color="error">Check volume, timeout and free space ranges.</Typography>
          )}
        </>
      )}
      {role === "COM1" && <Trust />}
      <Typography>About · Diagnostics</Typography>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
      >
        <Typography variant="body2" color="text.secondary">
          DualConnect · Version {version} · Signed update checking unavailable. No verified update
          feed configured.
        </Typography>
        <Button component={Link} to={home + "/diagnostics"}>
          Diagnostics
        </Button>
      </Stack>
    </Stack>
  );
}
