import { it, expect, afterEach, vi } from "vitest";
import { receive } from "@services/lan";
import { activity, audioEvent, resetAudio, useAudio, playback } from "@services/audio";
import { useVideo, useOutgoing } from "@services/video";
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
const connect = () =>
  receive({
    type: "connected",
    peer: { id: "other", primary: true, name: "PC" },
    id: "session",
    started: 3,
    trusted: true,
  });
afterEach(() => {
  resetAudio();
  receive({ type: "disconnected" });
  vi.unstubAllGlobals();
});
it("lists local devices without starting capture or playback", () => {
  connect();
  audioEvent({
    type: "audioSources",
    session: "session",
    source: 1,
    sources: { labels: ["Playback"], build: 19045, endpoints: 1 },
  });
  expect(useAudio.getState().index).toBe(-1);
  expect(useAudio.getState().authorized).toBe(false);
  expect(useAudio.getState().listening).toBe(false);
});
it("requires explicit playback and keeps video alive on audio failure", () => {
  connect();
  useVideo.setState({ authorized: true });
  useOutgoing.setState({ authorized: true });
  const signal = { kind: "ready" as const, application: true, source: 1 };
  audioEvent({ type: "audio", session: "old", signal });
  expect(useAudio.getState().authorized).toBe(false);
  audioEvent({ type: "audio", session: "session", signal });
  expect(useAudio.getState().authorized).toBe(true);
  expect(useAudio.getState().listening).toBe(false);
  audioEvent({ type: "audioError", session: "session", error: "SourceClosed" });
  expect(useAudio.getState().authorized).toBe(false);
  expect(useVideo.getState().authorized).toBe(true);
  expect(useOutgoing.getState().authorized).toBe(true);
});
it("volume and mute do not change consent, reconnect clears it", () => {
  connect();
  audioEvent({
    type: "audio",
    session: "session",
    signal: { kind: "ready", application: false, source: 3 },
  });
  playback(20, true);
  expect(useAudio.getState().muted).toBe(true);
  expect(useAudio.getState().authorized).toBe(true);
  receive({ type: "reconnecting" });
  expect(useAudio.getState().authorized).toBe(false);
  expect(useAudio.getState().label).toBe("");
  playback(100, false);
});

it("distinguishes low-volume audio from true digital silence", () => {
  expect(activity(0)).toBe(0);
  expect(activity(0.0027466)).toBe(0.27);
  expect(activity(0.000001)).toBeGreaterThan(0);
  expect(activity(1.1)).toBe(100);
  expect(activity(Number.NaN)).toBeNull();
});
