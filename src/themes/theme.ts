import { createTheme, type Theme } from "@mui/material/styles";
import { designTokens } from "./tokens";

export type ResolvedThemeMode = "light" | "dark";
export type ThemePreference = "system" | ResolvedThemeMode;

export function createAppTheme(mode: ResolvedThemeMode): Theme {
  const paletteTokens = designTokens.palette[mode];

  return createTheme({
    spacing: designTokens.spacing,
    transitions: {
      duration: { standard: designTokens.duration, short: 150, shorter: 150, shortest: 120 },
    },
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
      MuiCssBaseline: {
        styleOverrides: {
          ":root": {
            colorScheme: mode,
            scrollbarColor: paletteTokens.borderSubtle + " transparent",
            scrollbarWidth: "thin",
          },
          body: { margin: 0, overflow: "hidden" },
          ":focus-visible, .MuiButtonBase-root.Mui-focusVisible": {
            outline: "2px solid " + paletteTokens.primary,
            outlineOffset: -2,
          },
          "@media (prefers-reduced-motion: reduce)": {
            "*, *::before, *::after": {
              animationDuration: "0.01ms !important",
              transitionDuration: "0.01ms !important",
            },
          },
        },
      },
      MuiTextField: { defaultProps: { size: "small", variant: "outlined" } },
      MuiTooltip: {
        defaultProps: { arrow: true, enterDelay: 450 },
        styleOverrides: {
          tooltip: {
            backgroundColor: paletteTokens.textPrimary,
            color: paletteTokens.backgroundDefault,
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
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
            minHeight: 34,
            textTransform: "none",
            fontWeight: 600,
          },
        },
      },
    },
  });
}
