import { expect, it } from "vitest";
import { retain, type EventRow } from "@services/events";
it("discards expired and duplicate events and bounds the queue", () => {
  const row = { message: "event", id: "one", time: new Date().toISOString() } as EventRow;
  expect(retain([row, row, { ...row, id: "old", time: "2001-01-01" }])).toEqual([row]);
  expect(retain(Array.from({ length: 550 }, (_, i) => ({ ...row, id: String(i) })))).toHaveLength(
    500,
  );
});
