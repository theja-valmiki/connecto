import { expect, it } from "vitest";
import { retain, type EventRow } from "@services/events";
it("discards expired and duplicate events and bounds the queue", () => {
  const row = { message: "event", id: "one", time: new Date().toISOString() } as EventRow;
  expect(retain([row, row, { ...row, id: "old", time: "2001-01-01" }])).toEqual([row]);
  expect(retain(Array.from({ length: 550 }, (_, i) => ({ ...row, id: String(i) })))).toHaveLength(
    500,
  );
});

import { receive } from "@services/lan";
import { events } from "@services/events";
import { useAppStore } from "@stores/useAppStore";
it("shows the native stage, source and sanitized failure without arbitrary error text", () => {
  useAppStore.setState({ role: "COM2" });
  receive({ type: "failed", error: "Expired", site: "host", line: 250 });
  expect(events.getState().rows[0]).toMatchObject({
    source: "crates/connection/src/session.rs:250",
    functionName: "run_detailed",
    stage: expect.stringContaining("host"),
    reason: expect.stringContaining("Code expired"),
  });
  receive({ type: "warning", error: "private-file-name", site: "private-file-name", line: 32 });
  expect(JSON.stringify(events.getState().rows[0])).not.toContain("private-file-name");
});
