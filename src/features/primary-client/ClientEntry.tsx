import { useEffect } from "react";
import { useAppStore } from "@stores/useAppStore";
import { resumeLocal } from "@services/lan";
import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ClientLayout } from "@layouts/ClientLayout";
import Home from "./Home";
const Settings = lazy(() =>
  import("@features/settings").then((m) => ({ default: m.SettingsPage })),
);
const Diagnostics = lazy(() => import("@features/dashboard/Diagnostics"));
export default function ClientEntry() {
  useEffect(() => {
    void resumeLocal(true, useAppStore.getState().deviceName);
  }, []);
  return (
    <ClientLayout>
      <Routes>
        <Route index element={<Home />} />
        <Route path="settings" element={<Settings role="COM1" />} />
        <Route path="diagnostics" element={<Diagnostics home="/client" />} />
        <Route path="*" element={<Navigate replace to="/client" />} />
      </Routes>
    </ClientLayout>
  );
}
