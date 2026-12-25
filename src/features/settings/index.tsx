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
  const saved = useAppStore((s) => s.deviceName);
  const saving = useAppStore((s) => s.saving);
  const theme = useAppStore((s) => s.themePreference);
  const update = useAppStore((s) => s.updatePreferences);
  const [draft, setDraft] = useState<string | null>(null);
  const name = draft ?? saved;
  const valid = validName(name.trim());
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
            <SectionHeader>Device role · COM {role.slice(-1)}</SectionHeader>
            <ChangeRole role={role} />
          </Stack>
          <TextField
            label="Device name"
            disabled={saving}
            error={!valid}
            helperText={!valid ? "Enter 1 to 64 characters without control characters." : undefined}
            value={name}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              disabled={!valid || saving || name.trim() === saved}
              onClick={async () => {
                if (await update({ deviceName: name.trim() })) setDraft(null);
              }}
            >
              Save
            </Button>
            <Button disabled={saving || draft === null} onClick={() => setDraft(null)}>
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
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
      >
        <Typography variant="body2" color="text.secondary">
          DualConnect · Version {version}
        </Typography>
        <Button component={Link} to={home + "/diagnostics"}>
          Diagnostics
        </Button>
      </Stack>
    </Stack>
  );
}
