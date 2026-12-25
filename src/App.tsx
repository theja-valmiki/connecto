import { Suspense, lazy, useMemo } from "react";
import { BrowserRouter, Route, Routes, Link } from "react-router-dom";
import { Button, CssBaseline, ThemeProvider } from "@mui/material";

import { DevLandingPage } from "@features/dashboard/DevLandingPage";
import { useSystemTheme } from "@hooks/useSystemTheme";
import { AppLayout } from "@layouts/AppLayout";
import { MainLayout } from "@layouts/MainLayout";
import { ClientLayout } from "@layouts/ClientLayout";
import { EmptyState, LoadingState } from "@components/common";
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

export function AppContent() {
  const systemTheme = useSystemTheme();
  const themePreference = useAppStore((state) => state.themePreference);

  const resolvedTheme: ResolvedThemeMode =
    themePreference === "system" ? systemTheme : themePreference;

  const muiTheme = useMemo(() => createAppTheme(resolvedTheme), [resolvedTheme]);

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <AppLayout>
        <Routes>
          <Route
            path="/client"
            element={
              <ClientLayout
                controls={
                  <Button component={Link} to="/">
                    Back to dashboard
                  </Button>
                }
              >
                <EmptyState title="Client layout" message="Device setup is not available yet." />
              </ClientLayout>
            }
          />
          <Route
            path="*"
            element={
              <MainLayout resolvedTheme={resolvedTheme}>
                <Suspense fallback={<LoadingState />}>
                  <Routes>
                    <Route path="/" element={<DevLandingPage resolvedTheme={resolvedTheme} />} />
                    <Route path="/onboarding" element={<OnboardingPage />} />
                    <Route path="/connection" element={<ConnectionPage />} />
                    <Route path="/viewer" element={<ViewerPage />} />
                    <Route path="/recording" element={<RecordingPage />} />
                    <Route
                      path="/performance"
                      element={
                        <EmptyState
                          title="Performance"
                          message="Performance monitoring is not available yet."
                        />
                      }
                    />
                    <Route
                      path="/logs"
                      element={
                        <EmptyState
                          title="Logs"
                          message="Centralized logs are not available yet."
                        />
                      }
                    />
                    <Route path="/settings" element={<SettingsPage />} />
                  </Routes>
                </Suspense>
              </MainLayout>
            }
          />
        </Routes>
      </AppLayout>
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
