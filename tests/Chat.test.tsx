import { afterEach, expect, it, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { invoke } from "@tauri-apps/api/core";
import {
  beginChat,
  endChat,
  attachChat,
  submit,
  useChat,
  packet,
  pauseChat,
  retry,
  validContent,
} from "@services/chat";
import { Viewer } from "@features/chat/Messages";
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(async () => null) }));
const id = "a".repeat(32),
  local = "b".repeat(64),
  peer = "c".repeat(64);
const send = vi.fn();
function open(primary = false, sid = id, target = peer) {
  beginChat({ id: sid, primary, name: "Test", local, peer: target });
  expect(
    attachChat({
      ordered: true,
      send,
      readyState: "open",
      bufferedAmount: 0,
    } as unknown as RTCDataChannel),
  ).toBe(true);
  packet(JSON.stringify({ kind: primary ? "ready" : "sync", root: id, link: sid, paused: false }));
}
afterEach(() => {
  cleanup();
  endChat();
  vi.useRealTimers();
  vi.clearAllMocks();
});
it("renders ordered code as literal text and rejects duplicate, stale, revoked and misaddressed packets", async () => {
  open(true);
  const m = {
    id: "d".repeat(32),
    sessionId: id,
    username: "Test",
    senderDeviceId: peer,
    recipientDeviceId: local,
    createdAt: new Date().toISOString(),
    type: "CODE",
    content: "  let x = 1;\n<script>test</script>",
    language: "Rust",
    sequenceNumber: 1,
  };
  const receive = (message = m, link = id) =>
    packet(JSON.stringify({ link, kind: "message", message }));
  receive(m, "stale");
  receive({ ...m, sequenceNumber: 2 });
  receive({ ...m, recipientDeviceId: peer });
  expect(useChat.getState().received).toHaveLength(0);
  receive();
  receive();
  expect(useChat.getState().received).toHaveLength(1);
  const { container } = render(<Viewer />);
  expect(container.querySelector("pre")?.textContent).toBe(m.content);
  expect(container.querySelector("script")).toBeNull();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(await submit("test", "TEXT", "Plain Text")).toBe(false);
  pauseChat(true);
  receive({ ...m, id: "e".repeat(32), sequenceNumber: 2 });
  expect(useChat.getState().received).toHaveLength(1);
});
it("requires an exact receipt, retries the same ID and queues in order", async () => {
  vi.useFakeTimers();
  open();
  await submit("first", "TEXT", "Plain Text");
  await submit("second", "TEXT", "Plain Text");
  const m = JSON.parse(send.mock.calls[1]?.[0]).message;
  const ack = { link: id, root: id, kind: "ack", id: m.id, seq: 1 };
  packet(JSON.stringify({ ...ack, id: "wrong" }));
  await vi.advanceTimersByTimeAsync(15100);
  expect(useChat.getState().blocked).toBe(m.id);
  expect(JSON.stringify(vi.mocked(invoke).mock.calls)).not.toContain("Delivered");
  retry();
  expect(JSON.parse(send.mock.calls.at(-1)?.[0]).message.id).toBe(m.id);
  packet(JSON.stringify(ack));
  await vi.advanceTimersByTimeAsync(60);
  expect(JSON.stringify(vi.mocked(invoke).mock.calls)).toContain("Delivered");
  expect(JSON.parse(send.mock.calls.at(-1)?.[0]).message.content).toBe("second");
});
it("resends only within the interrupted peer session and enforces the UTF-8 byte limit", async () => {
  expect(validContent("\u03bb".repeat(8193))).toBe(false);
  open();
  await submit("hello", "TEXT", "Plain Text");
  endChat(true);
  send.mockClear();
  open(false, "e".repeat(32));
  expect(JSON.parse(send.mock.calls.at(-1)?.[0]).message.content).toBe("hello");
  endChat(true);
  send.mockClear();
  open(false, "f".repeat(32), "d".repeat(64));
  expect(send).not.toHaveBeenCalled();
});
