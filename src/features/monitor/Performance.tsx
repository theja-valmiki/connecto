import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { invoke } from "@tauri-apps/api/core";
import { Stack, Typography, Alert } from "@mui/material";
import { AppCard, PageHeader, SectionHeader } from "@components/common";
import { useSession } from "@services/session";
import { space, type Space } from "@services/recordings";
import { useOptions } from "@services/options";
type Sample = Record<"memory" | "native" | "used" | "total" | "uptime" | "system" | "cpu", number>;
const mb = (bytes: number) => (bytes / 2 ** 20).toFixed(1) + " MiB";
export default function Performance() {
  const [sample, set] = useState<Sample | null>(),
    [disk, store] = useState<Space>();
  const live = useSession((s) => s.phase === "connected");
  useEffect(() => {
    let alive = true,
      busy = false;
    async function refresh() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        if ((await getCurrentWindow().isMinimized()) || !alive) return;
        const [s, d] = await Promise.all([
          invoke<Sample>("local_metrics"),
          space(useOptions.getState().path).catch(() => undefined),
        ]);
        if (alive) {
          set(s);
          store(d);
        }
      } catch {
        if (alive) set(null);
      } finally {
        busy = false;
      }
    }
    void refresh();
    const timer = setInterval(refresh, 3000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  return (
    <Stack spacing={2}>
      <PageHeader title="Performance" />
      <AppCard>
        <SectionHeader>COM 2 · Local sample every 3 seconds</SectionHeader>
        {sample ? (
          <Stack spacing={1}>
            <Typography>
              Application CPU {sample.cpu.toFixed(1)}% · Native working set {mb(sample.native)} ·
              Process tree {mb(sample.memory)} · Uptime {sample.uptime}s
            </Typography>
            <Typography>
              Device CPU {sample.system.toFixed(1)}% · RAM {mb(sample.used)} / {mb(sample.total)}
            </Typography>
            <Typography>
              Recording volume{" "}
              {disk
                ? mb(disk.total - disk.free) + " used · " + mb(disk.free) + " available"
                : "unavailable"}
            </Typography>
          </Stack>
        ) : (
          <Alert severity={sample === null ? "warning" : "info"}>
            {sample === null ? "Sample unavailable. Retrying." : "Sampling..."}
          </Alert>
        )}
        Private bytes and GPU unavailable.
      </AppCard>
      <AppCard>
        <SectionHeader>COM 1 · Simulation</SectionHeader>
        {live
          ? "Mock app CPU 1% · Native 35 MiB · Total 210 MiB · Device CPU 18% · RAM 6 / 16 GiB · Disk 120 GiB free · GPU and private bytes unavailable"
          : "Waiting for a simulated connection"}
      </AppCard>
      <AppCard>
        <SectionHeader>Media telemetry</SectionHeader>Bitrate, frame rate, resolution, latency,
        loss, dropped frames and network throughput unavailable until live transport.
      </AppCard>
    </Stack>
  );
}
