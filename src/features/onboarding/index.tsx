import { useState } from "react";
import { Box, TextField, Button, Paper, Radio, RadioGroup, Stack, Typography } from "@mui/material";
import Computer from "@mui/icons-material/ComputerOutlined";
import Console from "@mui/icons-material/SpaceDashboardOutlined";
import Arrow from "@mui/icons-material/ArrowForward";
import { OnboardingLayout } from "@layouts/OnboardingLayout";
import { useAppStore } from "@stores/useAppStore";
import { validName, type Role } from "@/types/preferences";
import { version } from "../../../package.json";

const choices = [
  ["COM1", "Primary Client", "Share and connect from this device.", Computer],
  ["COM2", "Management Console", "Manage devices and monitor sessions.", Console],
] as const;

export default function OnboardingPage() {
  const [role, select] = useState<Role | null>(null);
  const original = useAppStore((s) => s.deviceName || s.hostname);
  const [username, edit] = useState<string | null>(null);
  const name = role === "COM1" ? (username ?? original).trim() : original;
  const saving = useAppStore((s) => s.saving);
  const update = useAppStore((s) => s.updatePreferences);
  return (
    <OnboardingLayout>
      <Typography component="h1" variant="h5" sx={{ mt: 1 }}>
        Welcome to DualConnect
      </Typography>
      <Typography id="instructions" variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        Choose how this device will work. You can change this later in Settings.
      </Typography>
      <RadioGroup
        row
        aria-labelledby="instructions"
        value={role ?? ""}
        onChange={(e) => select(e.target.value as Role)}
        sx={{ my: 2.5, gap: 2 }}
      >
        {choices.map(([id, title, desc, Icon]) => (
          <Paper
            component="label"
            key={id}
            sx={{
              flex: "1 1 245px",
              textAlign: "left",
              cursor: "pointer",
              p: 2.5,
              position: "relative",
              borderColor: role === id ? "primary.main" : "divider",
              outline: role === id ? "1px solid" : "none",
              outlineColor: "primary.main",
              "&:hover": { borderColor: "primary.main" },
              "&:focus-within": {
                outline: "2px solid",
                outlineColor: "primary.main",
                outlineOffset: 3,
              },
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center", gap: 1.25, mb: 1 }}>
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  p: 1,
                  bgcolor: "action.selected",
                  borderRadius: 1,
                  color: "primary.main",
                }}
              >
                <Icon />
              </Box>
              <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: 1.5 }}>
                COM {id.slice(-1)}
              </Typography>
              <Radio value={id} disabled={saving} sx={{ ml: "auto", p: 0.5 }} />
            </Stack>
            <Typography variant="h6">{title}</Typography>
            <Typography variant="body2" color="text.secondary">
              {desc}
            </Typography>
          </Paper>
        ))}
      </RadioGroup>
      {role === "COM1" ? (
        <TextField
          fullWidth
          label="Username"
          value={username ?? original}
          disabled={saving}
          onChange={(e) => edit(e.target.value)}
          error={!validName(name)}
          helperText="1–64 characters. Shared only after authentication."
        />
      ) : (
        <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
          Device: <strong>{name}</strong>
        </Typography>
      )}
      <Button
        variant="contained"
        endIcon={<Arrow />}
        sx={{ my: 2, minWidth: 180 }}
        disabled={!role || saving || !validName(name)}
        onClick={() => {
          if (role) void update({ role, deviceName: name });
        }}
      >
        Continue
      </Button>
      <Typography sx={{ display: "block" }} color="text.secondary" variant="caption">
        Version {version}
      </Typography>
    </OnboardingLayout>
  );
}
