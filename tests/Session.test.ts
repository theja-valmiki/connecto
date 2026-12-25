import { beforeEach, it, expect, vi } from "vitest";
import { session, recording } from "@services/session";
beforeEach(() => session().disconnect());
function pair() {
  session().create();
  session().request(session().code);
  session().approve();
}
it("separates pairing, permission, activation and recording", () => {
  pair();
  session().start("screen");
  expect(session().active.screen).toBe(false);
  session().grant("screen", true);
  expect(session().active.screen).toBe(false);
  session().start("screen");
  expect(recording(session())).toBe(false);
  session().grant("record", true);
  expect(recording(session())).toBe(true);
  session().select("screen", "Display 2");
  expect(session().active.screen).toBe(false);
  expect(session().allowed.record).toBe(false);
});
it("rejects stale pairing without consent", () => {
  session().create();
  vi.spyOn(Date, "now").mockReturnValue(session().expires);
  session().request(session().code);
  session().approve();
  vi.restoreAllMocks();
  expect(session().phase).toBe("failed");
});
