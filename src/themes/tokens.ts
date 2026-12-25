export const designTokens = {
  typography: {
    fontFamily: '"Segoe UI", "Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFontFamily: '"Cascadia Code", "Consolas", "Courier New", monospace',
  },
  shape: {
    borderRadius: 10,
  },
  palette: {
    light: {
      primary: "#0F6CBD",
      secondary: "#0E7490",
      backgroundDefault: "#F5F7FA",
      backgroundPaper: "#FFFFFF",
      borderSubtle: "#E2E8F0",
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      success: "#15803D",
      warning: "#B45309",
      error: "#B91C1C",
    },
    dark: {
      primary: "#4DA3FF",
      secondary: "#22D3EE",
      backgroundDefault: "#0B1120",
      backgroundPaper: "#111827",
      borderSubtle: "#1F2937",
      textPrimary: "#F8FAFC",
      textSecondary: "#94A3B8",
      success: "#4ADE80",
      warning: "#FBBF24",
      error: "#F87171",
    },
  },
} as const;
