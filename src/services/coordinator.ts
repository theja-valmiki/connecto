import { recordingInputs } from "./mediaLifecycle";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useSession, session } from "./session";
import { useVideo, useOutgoing, watchVideo } from "./video";
import { useAudio, listenAudio, stopListening } from "./audio";
import { useOptions } from "./options";
import { library, catalog } from "./recordings";
import { useLan } from "./lan";
import { desktop } from "./windows";
type Job = { token: number; key: string; rec?: MediaRecorder; close: () => Promise<void> };
type Status = { token: number; outgoing: boolean; active: boolean; error: string | null };
const jobs = new Map<boolean, Job>();
const blocked = new Set<boolean>();
let retry = () => {};
let resync = () => {};
export async function finishRecordings() {
  blocked.add(true);
  blocked.add(false);
  const running = [...jobs.values()];
  jobs.clear();
  await Promise.all(running.map((j) => j.close()));
  for (let n = 0; n < 25; n++) {
    await catalog();
    if (!library.getState().items.some((e) => e.status === "Recording")) break;
    await new Promise((r) => setTimeout(r, 120));
  }
}
export function stopScreen() {
  blocked.add(false);
  resync();
}
export function retryRecording() {
  retry();
}
export function codec(audio: boolean) {
  return ["avc1.42001E", "avc1.4D001F", "avc1"]
    .map((c) => "video/mp4;codecs=" + c + (audio ? ",mp4a.40.2" : ""))
    .find((c) => MediaRecorder.isTypeSupported(c));
}
const notice = (e: unknown) => library.setState({ notice: String(e) });
const end = (token: number) => invoke("end_recording", { token }).catch(() => {});
function screenRecorder(
  token: number,
  tracks: MediaStreamTrack[],
  mimeType: string,
  key: string,
): Job {
  const rec = new MediaRecorder(new MediaStream(tracks), {
    mimeType,
    videoBitsPerSecond: 5000000,
    audioBitsPerSecond: 128000,
  });
  let queued = 0,
    writes = Promise.resolve(),
    stopping = false;
  const stopped = new Promise<void>((resolve) => {
    rec.onstop = () => {
      resolve();
      if (!stopping) failure("Screen encoder stopped");
    };
  });
  function failure(reason: string) {
    if (stopping) return;
    blocked.add(false);
    notice(reason);
    if (rec.state !== "inactive") rec.stop();
    void end(token);
  }
  rec.onerror = () => failure("Screen encoder failed. Check WebView2 codec support.");
  rec.ondataavailable = (e) => {
    if (!e.data.size) return;
    if (++queued > 3) {
      failure("Recording storage is too slow");
      return;
    }
    writes = writes
      .then(async () => {
        const data = await e.data.arrayBuffer();
        await invoke("recording_chunk", data, { headers: { "x-recording": String(token) } });
      })
      .catch(() => failure("Screen recording interrupted"))
      .finally(() => {
        queued--;
      });
  };
  rec.start(1000);
  return {
    rec,
    token,
    key,
    close: async () => {
      stopping = true;
      if (rec.state !== "inactive") rec.stop();
      await stopped;
      await writes;
      await end(token);
    },
  };
}
export function runRecordings() {
  let disposed = false,
    manual = false,
    lastId = "",
    pending = false;
  let release: (() => void) | undefined;
  let path = "";
  let videoOnly = false;
  function enabled() {
    return manual || useOptions.getState().automatic;
  }
  function valid(out: boolean) {
    const s = session(),
      v = (out ? useOutgoing : useVideo).getState();
    return (
      !disposed &&
      s.phase === "connected" &&
      useLan.getState().phase === "Connected" &&
      enabled() &&
      !blocked.has(out) &&
      s.allowed[out ? "windowRecord" : "record"] &&
      v.authorized &&
      !v.minimized
    );
  }
  function plan(out: boolean) {
    const s = session(),
      a = useAudio.getState(),
      v = (out ? useOutgoing : useVideo).getState();
    if (!valid(out)) return;
    const inputs = out
      ? undefined
      : recordingInputs(v.media, a.track, !videoOnly && s.allowed.recordAudio && a.authorized);
    if (!out && !inputs) return;
    const video = inputs?.video,
      audio = inputs?.audio;
    return {
      key: [s.id, v.source, video?.id, audio?.id].join("/"),
      audio,
      video,
      source: v.source,
      format: out ? v.effective || "H.264 window" : "H.264 " + (audio ? "AAC" : "video"),
      session: s.id,
    };
  }
  async function reconcile(out: boolean) {
    const next = plan(out),
      job = jobs.get(out);
    if (job && job.key !== next?.key) {
      jobs.delete(out);
      await job.close();
      schedule();
      return;
    }
    if (!next || job) return;
    let token = 0;
    try {
      const mime = out ? "" : codec(!!next.audio);
      if (!mime && next.audio && codec(false)) {
        videoOnly = true;
        notice("AAC unavailable. Recording video only.");
        schedule();
        return;
      }
      if (!out && !mime) throw Error("MP4 encoder unavailable in this WebView2 runtime");
      token = await invoke<number>("begin_recording", {
        request: {
          session: next.session,
          source: next.source,
          outgoing: out,
          audio: !!next.audio,
          path,
          minimum: useOptions.getState().minimum,
          format: next.format,
        },
      });
      if (plan(out)?.key !== next.key) {
        await end(token);
        return;
      }
      jobs.set(
        out,
        out
          ? {
              key: next.key,
              token,
              close: async () => {
                await end(token);
              },
            }
          : screenRecorder(
              token,
              [next.video, next.audio].filter((t): t is MediaStreamTrack => !!t),
              mime || "",
              next.key,
            ),
      );
      if (!videoOnly) library.setState({ notice: "" });
    } catch (e) {
      if (token) await end(token);
      if (next.session === session().id) {
        blocked.add(out);
        notice(e);
        schedule();
      }
    }
  }
  let chain = Promise.resolve();
  function schedule() {
    if (pending || disposed) return;
    pending = true;
    chain = chain
      .then(async () => {
        pending = false;
        if (disposed) return;
        const s = session();
        if (lastId !== s.id) {
          lastId = s.id;
          manual = false;
          videoOnly = false;
          blocked.clear();
          path = useOptions.getState().path;
        }
        const want = valid(false);
        if (want && !release) {
          if (desktop.getState().viewer) await invoke("close_viewer");
          release = watchVideo();
        } else if (!want && release) {
          release();
          release = undefined;
        }
        const a = useAudio.getState();
        if (
          want &&
          !videoOnly &&
          a.authorized &&
          s.allowed.recordAudio &&
          !a.error &&
          !a.track &&
          !a.listening &&
          !a.recordOnly
        )
          void listenAudio(true);
        else if ((!want || videoOnly || !s.allowed.recordAudio) && a.recordOnly) stopListening();
        await Promise.all([reconcile(true), reconcile(false)]);
      })
      .catch(notice);
  }
  resync = schedule;
  retry = () => {
    manual = true;
    videoOnly = false;
    blocked.clear();
    schedule();
  };
  const off = listen<Status>("recording-state", ({ payload: p }) => {
    if (disposed) return;
    void catalog();
    if (p.error) notice(p.error);
    if (p.active) {
      const active = jobs.get(p.outgoing);
      if (active?.token === p.token)
        library.setState(
          p.outgoing
            ? { window: true }
            : { screen: true, audio: !!active.rec?.stream.getAudioTracks().length },
        );
      return;
    }
    const job = jobs.get(p.outgoing);
    if (job && job.token !== p.token) return;
    if (p.error && job && p.error !== "Format changed") blocked.add(p.outgoing);
    if (job) {
      jobs.delete(p.outgoing);
      void job.close();
    }
    library.setState(p.outgoing ? { window: false } : { screen: false, audio: false });
    schedule();
  });
  const unsub = [
    useSession.subscribe(schedule),
    useLan.subscribe(schedule),
    useVideo.subscribe(schedule),
    useOutgoing.subscribe(schedule),
    useAudio.subscribe(schedule),
    useOptions.subscribe(schedule),
  ];
  void catalog();
  schedule();
  return () => {
    disposed = true;
    resync = () => {};
    retry = () => {};
    void off.then((f) => f());
    unsub.forEach((f) => f());
    release?.();
    for (const job of jobs.values()) void job.close();
    jobs.clear();
    library.setState({ screen: false, audio: false, window: false });
  };
}
