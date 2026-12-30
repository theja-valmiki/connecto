import { defaults, validOptions, streamHeight } from "@services/options";
import { expect, it } from "vitest";
import { mediaDefaults, quality, zoomBy } from "@services/media";
import { session } from "./sessionMock";
it("restores manual quality and limits zoom", () => {
  const weak = { ...mediaDefaults, weak: true };
  expect(quality(weak)).toBe("360p / 15 FPS");
  expect(quality({ ...weak, adaptive: false })).toBe("480p / 30 FPS");
  expect(zoomBy(200, 10)).toBe(200);
  expect(zoomBy(50, -10)).toBe(50);
});
it("audio source changes leave screen running but clear recording permission", () => {
  const s = session();
  s.create();
  s.request(session().code);
  s.approve();
  s.grant("screen", true);
  s.start("screen");
  s.grant("record", true);
  s.select("audio", "System audio");
  expect(session().active.screen).toBe(true);
  expect(session().allowed.record).toBe(false);
  s.disconnect();
});

it("limits manual settings to 360p and 480p", () => {
  expect(defaults.resolution).toBe("480p");
  for (const resolution of ["360p", "480p"])
    expect(validOptions({ ...defaults, resolution })).toBe(true);
  for (const resolution of ["540p", "720p", "1080p", "1440p", "Original"]) {
    expect(validOptions({ ...defaults, resolution })).toBe(false);
    expect(streamHeight(resolution)).toBe(480);
  }
});
