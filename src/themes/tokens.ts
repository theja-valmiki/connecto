export const designTokens = {
  typography: {
    fontFamily: '"Segoe UI", system-ui, sans-serif',
    monoFontFamily: '"Cascadia Code", "Consolas", "Courier New", monospace',
  },
  shape: {
    borderRadius: 8,
  },
  spacing: 8,
  duration: 150,
  palette: {
    light: {
      primary: "#2563EB",
      secondary: "#0E7490",
      backgroundDefault: "#F5F7FA",
      backgroundPaper: "#FFFFFF",
      borderSubtle: "#DCE3EB",
      textPrimary: "#172033",
      textSecondary: "#64748B",
      success: "#15803D",
      warning: "#B45309",
      error: "#DC2626",
    },
    dark: {
      primary: "#3B82F6",
      secondary: "#22D3EE",
      backgroundDefault: "#0F172A",
      backgroundPaper: "#182233",
      borderSubtle: "#334155",
      textPrimary: "#F1F5F9",
      textSecondary: "#94A3B8",
      success: "#22C55E",
      warning: "#F59E0B",
      error: "#EF4444",
    },
  },
} as const;
