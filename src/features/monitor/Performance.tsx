import { useSession } from "@services/session";
import { useEffect, useState, useRef } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { invoke } from "@tauri-apps/api/core";
import { Stack, Typography, Button, Alert } from "@mui/material";
import { AppCard, PageHeader, SectionHeader } from "@components/common";
import { Access } from "@components/Management";
import { space, type Space } from "@services/recordings";
import { useOptions } from "@services/options";
import { useLan } from "@services/lan";
import { management, pollRemote, cancelPoll, type Sample } from "@services/management";
import { statsPeer, useVideo, useOutgoing } from "@services/video";
import { useAudio } from "@services/audio";
const mb = (n: number) => (n / 1048576).toFixed(1) + " MiB";
function Reading({ data }: { data: Sample }) {
  const [history, set] = useState<{ t: number; cpu: number }[]>([]);
  useEffect(() => {
    const t = Date.now();
    const frame = requestAnimationFrame(() =>
      set((old) => [...old.filter((r) => t - r.t < 300000), { t, cpu: data.cpu }].slice(-100)),
    );
    return () => cancelAnimationFrame(frame);
  }, [data]);
  return (
    <Stack spacing={1}>
      <Typography>
        {data.os} · {data.cores} logical CPUs · DualConnect {data.version} · Uptime {data.uptime}s
      </Typography>
      <Typography>
        Device CPU {data.system.toFixed(1)}% · RAM {mb(data.used)} / {mb(data.total)}
      </Typography>
      <Typography>
        Application CPU {data.cpu.toFixed(1)}% · Process tree {mb(data.memory)} · Native CPU{" "}
        {data.native_cpu.toFixed(1)}% · Native working set {mb(data.native)} · WebView2{" "}
        {data.webview ? mb(data.webview) : "unavailable"}
      </Typography>
      <Typography>
        Private commit · Native {data.native_private ? mb(data.native_private) : "unavailable"} ·
        Tree {data.private ? mb(data.private) : "unavailable"} · WebView2 CPU{" "}
        {data.webview_cpu?.toFixed(1) ?? "—"}%
      </Typography>
      <Typography>
        Process I/O · Read {mb(data.read)} · Written {mb(data.written)}
      </Typography>
      <Typography>
        Application CPU · Last five minutes · Peak{" "}
        {Math.max(data.cpu, ...history.map((r) => r.cpu)).toFixed(1)}%
      </Typography>
      <svg
        width="100%"
        height="56"
        viewBox="0 0 300 100"
        preserveAspectRatio="none"
        aria-label="Application CPU history"
      >
        <polyline
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          points={history
            .map((r) =>
              [300 - (dataTime(history) - r.t) / 1000, 99 - Math.min(98, r.cpu)].join(","),
            )
            .join(" ")}
        />
      </svg>
      {(data.used / data.total > 0.9 || data.system > 90) && (
        <Alert severity="warning">High device resource use</Alert>
      )}
    </Stack>
  );
}
function dataTime(rows: { t: number }[]) {
  return rows.at(-1)?.t ?? 0;
}
export default function Performance() {
  const [sample, set] = useState<Sample>(),
    [disk, store] = useState<Space>(),
    [media, show] = useState(""),
    [stamp, time] = useState(0),
    [failed, fail] = useState(false);
  const { remote, received, seconds } = management();
  const permitted = useSession((s) => s.allowed.metrics);
  useEffect(() => {
    if (!permitted) return;
    let active = true;
    async function request() {
      try {
        if (
          document.hidden ||
          (await getCurrentWindow().isMinimized()) ||
          !active ||
          document.hidden
        )
          return;
        pollRemote();
      } catch {
        return;
      }
    }
    void request();
    const interval = setInterval(() => void request(), (seconds || 3) * 1000);
    return () => {
      active = false;
      clearInterval(interval);
      cancelPoll();
    };
  }, [permitted, seconds]);
  const peer = useLan((s) => s.peer);
  const video = useVideo(),
    out = useOutgoing(),
    audio = useAudio();
  const manual = useRef<() => void>(() => {});
  useEffect(() => {
    let alive = true,
      busy = false,
      bytes = 0,
      ts = 0;
    async function refresh() {
      if (busy || !alive || document.hidden) return;
      busy = true;
      try {
        if ((await getCurrentWindow().isMinimized()) || !alive || document.hidden) return;
        const now = Date.now();
        const [s, d, report] = await Promise.all([
          invoke<Sample>("local_metrics"),
          space(useOptions.getState().path).catch(() => undefined),
          statsPeer()
            ?.getStats()
            .catch(() => undefined),
        ]);
        if (!alive || document.hidden) return;
        let line = "";
        report?.forEach((r) => {
          if (r.type === "inbound-rtp" && r.kind === "video") {
            const kbps =
              ts && r.timestamp > ts && r.bytesReceived >= bytes
                ? Math.round(((r.bytesReceived - bytes) * 8) / (r.timestamp - ts))
                : "—";
            line = [
              r.frameWidth ?? "—",
              "×",
              r.frameHeight ?? "—",
              r.framesPerSecond ?? "—",
              "fps ·",
              kbps,
              "kbps · Lost",
              r.packetsLost ?? "—",
              "· Dropped",
              r.framesDropped ?? "—",
              "· Jitter",
              r.jitter == null ? "—" : Math.round(r.jitter * 1000),
              "ms",
            ].join(" ");
            ts = r.timestamp;
            bytes = r.bytesReceived;
          }
        });
        if (!line) ts = 0;
        show(line);
        set(s);
        store(d);
        time(now);
        fail(false);
      } catch {
        if (alive) fail(true);
      } finally {
        busy = false;
      }
    }
    manual.current = () => void refresh();
    const visibility = () => {
      if (document.hidden) cancelPoll();
      else void refresh();
    };
    document.addEventListener("visibilitychange", visibility);
    void refresh();
    const timer = setInterval(() => void refresh(), 3000);
    return () => {
      alive = false;
      clearInterval(timer);
      cancelPoll();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <Stack spacing={2}>
      <PageHeader title="Performance" />
      <Button onClick={() => manual.current()}>Refresh now</Button>
      <AppCard>
        <SectionHeader>COM 2 · Local sample every 3 seconds</SectionHeader>
        {failed ? (
          <Alert severity="warning">Sample unavailable · Retrying</Alert>
        ) : sample ? (
          <Reading data={sample} />
        ) : (
          "Sampling…"
        )}
        Recording volume · {disk ? mb(disk.free) + " available" : "unavailable"} · GPU counters
        unavailable
      </AppCard>
      <AppCard>
        <SectionHeader>COM 1 · {peer?.name || "Disconnected"}</SectionHeader>
        <Access scope="metrics" />
        {received > 0 && (
          <Typography>
            Last sample {new Date(received).toLocaleTimeString()} ·{" "}
            {stamp - received > Math.max(9000, seconds * 2000) ? "Stale" : "Received"}
          </Typography>
        )}
        {remote ? <Reading data={remote} /> : "No remote sample"}
      </AppCard>
      <AppCard>
        <SectionHeader>Media telemetry</SectionHeader>Screen · {video.status} · {video.effective} ·
        Window · {out.status} · Audio · {audio.status} · {audio.effective}
        <Typography>{media || "No incoming video statistics"}</Typography>
      </AppCard>
    </Stack>
  );
}
