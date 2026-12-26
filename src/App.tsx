import { useVideo } from "@services/video";
import { bindLan } from "@services/lan";
import { Lifecycle } from "@components/Lifecycle";
import { events, monitor } from "@services/events";

import { lazy, Suspense, useEffect, useMemo } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useLocation } from "react-router-dom";
import { Alert, Button, CssBaseline, ThemeProvider } from "@mui/material";
import { AppLayout } from "@layouts/AppLayout";
import { LoadingState } from "@components/common";
import { useSystemTheme } from "@hooks/useSystemTheme";
import { useAppStore } from "@stores/useAppStore";
import { createAppTheme } from "@themes/theme";

import { desktop, editable, openViewer, watchWindow } from "@services/windows";
const Player = lazy(() => import("@features/viewer/Player"));
function AuthorizedRole({ client }: { client: boolean }) {
  useEffect(bindLan, [client]);
  useEffect(() => {
    if (client || !("__TAURI_INTERNALS__" in window)) return;
    let live = true,
      stop: (() => void) | undefined;
    void import("@services/coordinator").then((m) => {
      if (live) stop = m.runRecordings();
    });
    return () => {
      live = false;
      stop?.();
    };
  }, [client]);
  const nav = useNavigate(),
    path = useLocation().pathname;
  const active = useVideo((s) => s.authorized);

  const home = client ? "/client" : "/console";
  const viewer = path === home + "/viewer";
  useEffect(() => {
    const open = (e: KeyboardEvent) => {
      if (
        e.ctrlKey &&
        e.shiftKey &&
        e.key.toLowerCase() === "v" &&
        useVideo.getState().authorized &&
        !e.altKey &&
        !e.metaKey &&
        !e.repeat &&
        !editable(e.target)
      ) {
        e.preventDefault();
        if (desktop.getState().viewer) void openViewer();
        else nav(home + "/viewer");
      }
    };
    window.addEventListener("keydown", open);
    return () => window.removeEventListener("keydown", open);
  }, [nav, home]);

  if (viewer)
    return active ? (
      <Player client={client} close={() => nav(home)} />
    ) : (
      <Navigate to={home} replace />
    );
  return client ? <Client /> : <Console />;
}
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
          <Route path="/client/*" element={<AuthorizedRole client />} />
        ) : role === "COM2" ? (
          <Route path="/console/*" element={<AuthorizedRole client={false} />} />
        ) : (
          <Route path="/onboarding" element={<Onboarding />} />
        )}
        <Route path="*" element={<Navigate replace to={home} />} />
      </Routes>
    </Suspense>
  );
}
function Notices() {
  const banner = events((s) => s.banner);
  useEffect(() => {
    if (!banner || banner.severity === "critical" || banner.severity === "warning") return;
    const t = setTimeout(
      () => events.setState({ banner: null }),
      banner.severity === "success" ? 3000 : 5000,
    );
    return () => clearTimeout(t);
  }, [banner]);
  const error = useAppStore((s) => (s.initializationStatus === "ready" ? s.saveError : null));
  const recovered = useAppStore((s) => s.recovered);
  const dismiss = useAppStore((s) => s.dismissNotice);
  if (!error && !recovered)
    return banner ? (
      <Alert
        sx={{ maxWidth: 360 }}
        severity={banner.severity === "critical" ? "error" : banner.severity}
        onClose={() => events.setState({ banner: null })}
      >
        {banner.module === "Connection" ? "LAN" : "Simulation"} · {banner.message}
      </Alert>
    ) : null;
  return (
    <Alert sx={{ maxWidth: 380 }} onClose={dismiss} severity={error ? "error" : "warning"}>
      {error || "Damaged preferences were backed up. Choose your role again."}
    </Alert>
  );
}
export function AppContent() {
  useEffect(monitor, []);
  const system = useSystemTheme();
  const choice = useAppStore((s) => s.themePreference);
  const mode = choice === "system" ? system : choice;
  const theme = useMemo(() => createAppTheme(mode), [mode]);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppLayout
        notifications={
          <>
            <Lifecycle />
            <Notices />
          </>
        }
      >
        <RoleRoutes />
      </AppLayout>
    </ThemeProvider>
  );
}
export function App() {
  useEffect(watchWindow, []);
  if (location.search === "?detached")
    return (
      <ThemeProvider theme={createAppTheme("dark")}>
        <CssBaseline />
        <div style={{ height: "100vh" }}>
          <Suspense fallback={<LoadingState />}>
            <Player />
          </Suspense>
        </div>
      </ThemeProvider>
    );
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
export default App;
