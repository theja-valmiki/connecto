import { expect, it, afterEach, vi } from "vitest";
import { session } from "@services/session";
afterEach(() => {
  session().disconnect();
  vi.useRealTimers();
});
it("locks out on five failures and rejects late approval", () => {
  session().join();
  for (let i = 0; i < 5; i++) session().request("000000");
  session().approve();
  expect(session().phase).toBe("failed");
});
it("cancels delayed discovery", () => {
  vi.useFakeTimers();
  session().discover("Available");
  session().disconnect();
  vi.runAllTimers();
  expect(session().discovered).toBe(false);
});
it("drops consent on retry and times out after 60 seconds", () => {
  vi.useFakeTimers();
  session().join();
  session().request(session().code);
  session().approve();
  session().grant("screen", true);
  session().interrupt(true);
  expect(session().allowed.screen).toBe(false);
  vi.advanceTimersByTime(1000);
  session().retry();
  vi.advanceTimersByTime(3000);
  session().retry();
  expect(session().phase).toBe("connected");
  session().interrupt(false);
  vi.advanceTimersByTime(60000);
  session().retry();
  expect(session().phase).toBe("disconnected");
});
