import { afterEach, expect, it, vi } from "vitest";
import { useSession, session } from "@services/session";
import { useAppStore } from "@stores/useAppStore";
import { events, log } from "@services/events";
import { bindManagement, incoming, management, propose } from "@services/management";
import { control } from "@services/lan";
vi.mock("@services/lan", () => ({ control: vi.fn() }));
afterEach(() => {
  session().disconnect();
  vi.useRealTimers();
  vi.clearAllMocks();
});
it("drops old-link settings and expires unanswered requests", async () => {
  vi.useFakeTimers();
  useAppStore.setState({ role: "COM2" });
  const stop = bindManagement();
  useSession.setState({ phase: "connected", id: "test" });
  propose(5);
  expect(control).not.toHaveBeenCalled();
  useSession.setState({ allowed: { ...session().allowed, configuration: true } });
  await incoming("other", { kind: "Current", seconds: 10 });
  expect(management.getState().seconds).toBe(0);
  await incoming("test", { kind: "Current", seconds: 3 });
  propose(5);
  expect(management.getState().change?.seconds).toBe(5);
  vi.advanceTimersByTime(60001);
  expect(management.getState().change).toBeNull();
  expect(management.getState().seconds).toBe(3);
  session().disconnect();
  expect(management.getState().seconds).toBe(0);
  stop();
});
it("keeps raw error text out of diagnostic rows and notices", () => {
  useAppStore.setState({ role: "COM1" });
  log("Window", "private-file-name", "warning");
  expect(events.getState().rows[0]?.module).toBe("Window");
  expect(JSON.stringify(events.getState())).not.toContain("private-file-name");
});

it("retries unacknowledged batches on the 30 second tick and stops on revocation", async () => {
  vi.useFakeTimers();
  const db = vi
    .spyOn(await import("@services/events"), "database")
    .mockResolvedValue([
      { remote: false, received: 1, time: 1, id: "a".repeat(32), code: "Started" },
    ]);
  useAppStore.setState({ role: "COM1" });
  const stop = bindManagement();
  useSession.setState({ phase: "connected", id: "sync-test" });
  vi.mocked(control).mockClear();
  useSession.setState({ allowed: { ...session().allowed, logs: true } });
  await vi.advanceTimersByTimeAsync(29999);
  expect(control).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  expect(control).toHaveBeenCalledTimes(2);
  useSession.setState({ allowed: { ...session().allowed, logs: false } });
  await vi.advanceTimersByTimeAsync(60000);
  expect(control).toHaveBeenCalledTimes(2);
  stop();
  db.mockRestore();
});
