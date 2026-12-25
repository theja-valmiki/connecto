import { expect, it } from "vitest";
import { mediaDefaults, quality, zoomBy } from "@services/media";
import { session } from "@services/session";
it("restores manual quality and limits zoom", () => {
  const weak = { ...mediaDefaults, weak: true };
  expect(quality(weak)).toBe("720p / 15 FPS");
  expect(quality({ ...weak, adaptive: false })).toBe("1080p / 30 FPS");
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
