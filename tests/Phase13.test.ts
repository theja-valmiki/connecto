import { afterEach, it, expect, vi } from "vitest";
import { sampleReader } from "@services/rtpMetrics";
import { recordingInputs, observeTransport } from "@services/mediaLifecycle";
import { alignPlayout } from "@services/audio";
function report(kind: string, values: Record<string, unknown>) {
  return new Map<string, unknown>([
    ["rx", { id: "active", kind, type: "inbound-rtp", ...values }],
    ["transport", { type: "transport", selectedCandidatePairId: "pair" }],
    ["pair", { currentRoundTripTime: 0.031 }],
  ]) as RTCStatsReport;
}
afterEach(() => vi.useRealTimers());
it("derives interval measurements and drops reset counters", () => {
  const read = sampleReader("video");
  const a = read(
    report("video", {
      timestamp: 500,
      bytesReceived: 9000,
      framesDecoded: 10,
      totalDecodeTime: 1,
      packetsReceived: 90,
      packetsLost: 1,
    }),
  );
  expect(a).not.toContain("Mbps");
  const b = read(
    report("video", {
      timestamp: 1500,
      bytesReceived: 259000,
      frameWidth: 1280,
      frameHeight: 720,
      jitter: 0.009,
      framesDecoded: 20,
      totalDecodeTime: 1.04,
      packetsReceived: 188,
      packetsLost: 3,
    }),
  );
  for (const metric of ["2.00 Mbps", "1280 × 720", "9 ms", "4.0 ms decode", "2.0% loss", "31 ms"])
    expect(b).toContain(metric);
  expect(read(report("video", { timestamp: 2500, bytesReceived: 0 }))).not.toContain("Mbps");
});
it("measures Opus without displaying absent values", () => {
  const read = sampleReader("audio");
  read(report("audio", { timestamp: 10, bytesReceived: 1000 }));
  const value = read(report("audio", { timestamp: 1010, bytesReceived: 13000 }));
  expect(value).toContain("96 kbps");
  expect(value).not.toMatch(/NaN|loss|FPS/);
});
it("recovers a transient ICE disconnect and cancels pending failure on teardown", () => {
  vi.useFakeTimers();
  const peer = Object.assign(new EventTarget(), { connectionState: "disconnected" });
  const failure = vi.fn(),
    state = vi.fn();
  const stop = observeTransport(peer as unknown as RTCPeerConnection, failure, state);
  const change = () => peer.dispatchEvent(new Event("connectionstatechange"));
  change();
  vi.advanceTimersByTime(3000);
  peer.connectionState = "connected";
  change();
  expect(state).toHaveBeenLastCalledWith(false);
  peer.connectionState = "disconnected";
  change();
  vi.advanceTimersByTime(4000);
  expect(failure).toHaveBeenCalledOnce();
  stop();
  change();
  vi.advanceTimersByTime(5000);
  expect(failure).toHaveBeenCalledOnce();
});
it("borrows live authorized tracks independently from playback settings", () => {
  const screen = { readyState: "live" } as MediaStreamTrack;
  const media = { getVideoTracks: () => [screen] } as MediaStream;
  const audio = { readyState: "live" } as MediaStreamTrack;
  expect(recordingInputs(media, audio, false)?.audio).toBeUndefined();
  expect(recordingInputs(media, audio, true)?.audio).toBe(audio);
  expect(recordingInputs(media, null, false)?.video).toBe(screen);
  expect(recordingInputs(null, audio, true)).toBeUndefined();
});
it("uses the same bounded playback target where supported", () => {
  const receiver = { jitterBufferTarget: null } as unknown as RTCRtpReceiver;
  alignPlayout(receiver);
  expect(receiver.jitterBufferTarget).toBe(90);
  expect(() => alignPlayout({} as RTCRtpReceiver)).not.toThrow();
});
