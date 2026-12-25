import { lazy, Suspense, useEffect, useMemo } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Alert, Button, CssBaseline, ThemeProvider } from "@mui/material";
import { AppLayout } from "@layouts/AppLayout";
import { LoadingState } from "@components/common";
import { useSystemTheme } from "@hooks/useSystemTheme";
import { useAppStore } from "@stores/useAppStore";
import { createAppTheme } from "@themes/theme";

const Onboarding = lazy(() => import("@features/onboarding"));
const Client = lazy(() => import("@features/primary-client/ClientEntry"));
const Console = lazy(() => import("@features/management-console/ConsoleEntry"));

function RoleRoutes() {
  const status = useAppStore((s) => s.initializationStatus);
  const initialize = useAppStore((s) => s.initializePreferences);
  const role = useAppStore((s) => s.role);
  const error = useAppStore((s) => s.saveError);
  useEffect(() => {
    void initialize();
  }, [initialize]);
  if (status === "error")
    return (
      <Alert
        severity="error"
        sx={{ m: 3, alignSelf: "start" }}
        action={<Button onClick={() => void initialize()}>Retry</Button>}
      >
        {error}
      </Alert>
    );
  if (status !== "ready") return <LoadingState />;
  const home = role === "COM1" ? "/client" : role === "COM2" ? "/console" : "/onboarding";
  return (
    <Suspense key={home} fallback={<LoadingState />}>
      <Routes>
        {role === "COM1" ? (
          <Route path="/client/*" element={<Client />} />
        ) : role === "COM2" ? (
          <Route path="/console/*" element={<Console />} />
        ) : (
          <Route path="/onboarding" element={<Onboarding />} />
        )}
        <Route path="*" element={<Navigate replace to={home} />} />
      </Routes>
    </Suspense>
  );
}
function Notices() {
  const error = useAppStore((s) => (s.initializationStatus === "ready" ? s.saveError : null));
  const recovered = useAppStore((s) => s.recovered);
  const dismiss = useAppStore((s) => s.dismissNotice);
  if (!error && !recovered) return null;
  return (
    <Alert sx={{ maxWidth: 380 }} onClose={dismiss} severity={error ? "error" : "warning"}>
      {error || "Damaged preferences were backed up. Choose your role again."}
    </Alert>
  );
}
export function AppContent() {
  const system = useSystemTheme();
  const choice = useAppStore((s) => s.themePreference);
  const mode = choice === "system" ? system : choice;
  const theme = useMemo(() => createAppTheme(mode), [mode]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppLayout notifications={<Notices />}>
        <RoleRoutes />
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
