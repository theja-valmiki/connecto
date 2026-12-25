import { createTheme, type Theme } from "@mui/material/styles";
import { designTokens } from "./tokens";

export type ResolvedThemeMode = "light" | "dark";
export type ThemePreference = "system" | ResolvedThemeMode;

export function createAppTheme(mode: ResolvedThemeMode): Theme {
  const paletteTokens = designTokens.palette[mode];

  return createTheme({
    palette: {
      mode,
      primary: { main: paletteTokens.primary },
      secondary: { main: paletteTokens.secondary },
      background: {
        default: paletteTokens.backgroundDefault,
        paper: paletteTokens.backgroundPaper,
      },
      text: {
        primary: paletteTokens.textPrimary,
        secondary: paletteTokens.textSecondary,
      },
      success: { main: paletteTokens.success },
      warning: { main: paletteTokens.warning },
      error: { main: paletteTokens.error },
      divider: paletteTokens.borderSubtle,
    },
    shape: {
      borderRadius: designTokens.shape.borderRadius,
    },
    typography: {
      fontFamily: designTokens.typography.fontFamily,
      h5: { fontWeight: 700, letterSpacing: "-0.01em" },
      h6: { fontWeight: 600 },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${paletteTokens.borderSubtle}`,
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
          },
        },
      },
    },
  });
}
