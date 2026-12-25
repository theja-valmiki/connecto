import { useOptions } from "./options";
import { create } from "zustand";
import { useSession } from "./session";
import type { Channel } from "./contracts";
export const profiles = {
  Performance: ["720p", 30],
  Balanced: ["1080p", 30],
  "High quality": ["1080p", 60],
} as const;
export const mediaDefaults = {
  profile: "Balanced",
  resolution: "1080p",
  fps: 30,
  adaptive: true,
  volume: 100,
  muted: false,
  weak: false,
  fallback: true,
  encoderFailed: false,
  autoHide: true,
  viewerMode: "Embedded",
  audioSource: "Disabled",
};
export type Media = typeof mediaDefaults;
export const useMedia = create<Media>(() => mediaDefaults);
export function quality(m: Media) {
  return m.adaptive && m.weak ? "720p / 15 FPS" : m.resolution + " / " + m.fps + " FPS";
}
export function profilePatch(profile: keyof typeof profiles) {
  const [resolution, fps] = profiles[profile];
  return { profile, resolution, fps };
}
export function canView(client: boolean) {
  return useSession.getState().active[client ? "window" : "screen"];
}
export const zoomBy = (value: number, delta: number) => Math.min(200, Math.max(50, value + delta));
export function unavailable(channel: Channel) {
  useSession.getState().stop(channel);
}
useSession.subscribe((s, prev) => {
  if (s.phase === "connected" && !prev.started) {
    const { profile, resolution, fps, volume, viewerMode, fallback, adaptive, autoHide } =
      useOptions.getState();
    useMedia.setState({
      profile,
      resolution,
      fps,
      volume,
      viewerMode,
      fallback,
      adaptive,
      autoHide,
    });
  }
  if (prev.id && prev.id !== s.id) useMedia.setState(mediaDefaults);
});
