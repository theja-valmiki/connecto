import { Suspense, lazy, useMemo } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Box, CircularProgress, CssBaseline, ThemeProvider } from "@mui/material";
import { ErrorBoundary } from "@components/ErrorBoundary";
import { DevLandingPage } from "@features/dashboard/DevLandingPage";
import { useSystemTheme } from "@hooks/useSystemTheme";
import { MainLayout } from "@layouts/MainLayout";
import { useAppStore } from "@stores/useAppStore";
import { createAppTheme, type ResolvedThemeMode } from "@themes/theme";

const OnboardingPage = lazy(() =>
  import("@features/onboarding").then((m) => ({ default: m.OnboardingPage })),
);
const ConnectionPage = lazy(() =>
  import("@features/connection").then((m) => ({ default: m.ConnectionPage })),
);
const ViewerPage = lazy(() => import("@features/viewer").then((m) => ({ default: m.ViewerPage })));
const RecordingPage = lazy(() =>
  import("@features/recording").then((m) => ({ default: m.RecordingPage })),
);
const SettingsPage = lazy(() =>
  import("@features/settings").then((m) => ({ default: m.SettingsPage })),
);

function RouteFallback() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
      <CircularProgress size={28} aria-label="Loading route" />
    </Box>
  );
}

export function AppContent() {
  const systemTheme = useSystemTheme();
  const themePreference = useAppStore((state) => state.themePreference);

  const resolvedTheme: ResolvedThemeMode =
    themePreference === "system" ? systemTheme : themePreference;

  const muiTheme = useMemo(() => createAppTheme(resolvedTheme), [resolvedTheme]);

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <ErrorBoundary>
        <MainLayout resolvedTheme={resolvedTheme}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<DevLandingPage resolvedTheme={resolvedTheme} />} />
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/connection" element={<ConnectionPage />} />
              <Route path="/viewer" element={<ViewerPage />} />
              <Route path="/recording" element={<RecordingPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </Suspense>
        </MainLayout>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
