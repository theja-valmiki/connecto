import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { record as log } from "./events";
import { detail, type Site } from "./diagnosticDetails";
function record(code: string, site: Site, id?: string) {
  const ref = (v: string) => (/^[0-9a-f]{32}$/.test(v) ? parseInt(v.slice(0, 8), 16) : undefined);
  log(code, { ...detail(site), session: ref(root), message: id ? ref(id) : undefined });
}

export const languages = [
  "Plain Text",
  "Java",
  "JavaScript",
  "TypeScript",
  "Python",
  "Rust",
  "SQL",
  "HTML",
  "CSS",
  "JSON",
  "XML",
  "Bash",
  "PowerShell",
  "C",
  "C++",
  "C#",
];
export type Message = {
  id: string;
  sessionId: string;
  senderDeviceId: string;
  recipientDeviceId: string;
  username: string;
  type: "TEXT" | "CODE";
  language: string;
  content: string;
  createdAt: string;
  sequenceNumber: number;
};
export type Row = Message & { status: "Pending" | "Sending" | "Failed" | "Delivered" };
type Link = { id: string; peer: string; local: string; name: string; primary: boolean };
export const useChat = create(() => ({
  ready: false,
  error: "",
  revision: 0,
  received: [] as Message[],
  blocked: "",
  busy: false,
  paused: false,
}));
const set = useChat.setState;
const bytes = (s: string) => new TextEncoder().encode(s).length;
export function validContent(s: string) {
  return !!s.trim() && bytes(s) <= 16384;
}
export async function archive<T>(request: Record<string, unknown>) {
  try {
    return await invoke<T>("chat", { request });
  } catch (e) {
    if (request.op !== "Export") record("ChatDatabaseError", "chatStorage");
    throw new Error(typeof e === "string" ? e : "Chat history unavailable. Refresh and retry.", {
      cause: e,
    });
  }
}
export function refresh() {
  set((s) => ({ revision: s.revision + 1 }));
}
let link: Link | undefined,
  channel: RTCDataChannel | undefined,
  root = "",
  sent = 0,
  last = 0,
  timer: ReturnType<typeof setTimeout> | undefined;
let interrupted = false,
  queue: Message[] = [],
  inFlight = "",
  attempts = 0,
  rate = 0,
  start = 0;
let writes = Promise.resolve();
function status(m: Message, value: Row["status"]) {
  writes = writes
    .then(() => archive({ op: "Status", id: m.id, status: value }))
    .then(refresh)
    .catch(() => set({ error: "Could not update delivery history. Refresh to check." }));
}
export function endChat(resume = false) {
  clearTimeout(timer);
  if (channel) record("ChatClosed", "chat");
  channel = undefined;
  inFlight = "";
  attempts = 0;
  interrupted = resume && !!link;
  if (!interrupted) {
    queue.forEach((m) => status(m, "Failed"));
    queue = [];
    sent = last = 0;
    link = undefined;
    root = "";
    set({ received: [], blocked: "", paused: false, busy: false, error: "" });
  } else if (queue[0]) status(queue[0], "Pending");
  set({ ready: false });
}
export function beginChat(next: Link) {
  const resume =
    interrupted &&
    link?.peer === next.peer &&
    link.local === next.local &&
    link.primary === next.primary;
  if (!resume) {
    endChat();
    root = next.id;
  }
  interrupted = false;
  set({ busy: false });
  link = next;
  rate = start = 0;
  record("ChatOpening", "chat");
}
function send(data: object) {
  if (!channel || channel.readyState !== "open" || channel.bufferedAmount > 131072) return false;
  try {
    channel.send(JSON.stringify({ ...data, link: link?.id }));
    return true;
  } catch {
    return false;
  }
}
export function attachChat(c: RTCDataChannel) {
  if (channel || !c.ordered || c.maxRetransmits != null || c.maxPacketLifeTime != null)
    return false;
  channel = c;
  return true;
}
export function hello() {
  if (link?.primary) {
    record("ChatSyncStarted", "chat");
    send({ kind: "sync", root, paused: useChat.getState().paused });
  }
}
export function pauseChat(paused: boolean) {
  if (!link?.primary) return;
  set({ paused, ready: !paused && !!channel });
  send({ kind: "sync", root, paused });
}
function fail(m: Message) {
  inFlight = "";
  status(m, "Failed");
  set({ blocked: m.id, error: "Delivery not confirmed. Retry the oldest pending message." });
  record("ChatFailed", "chatFailure", m.id);
}
function transmit() {
  const m = queue[0];
  const state = useChat.getState();
  if (
    !m ||
    !state.ready ||
    state.blocked ||
    inFlight ||
    link?.primary !== false ||
    link.peer !== m.recipientDeviceId ||
    m.sessionId !== root
  )
    return;
  if (++attempts > 3) {
    fail(m);
    return;
  }
  inFlight = m.id;
  if (send({ kind: "message", message: m })) status(m, "Sending");
  timer = setTimeout(() => {
    inFlight = "";
    transmit();
  }, 5000);
}
export function retry() {
  if (!useChat.getState().blocked) return;
  attempts = 0;
  set({ blocked: "", error: "" });
  transmit();
}
export async function submit(content: string, type: Message["type"], language: string) {
  const x = link,
    s = useChat.getState();
  if (
    !x ||
    x.primary ||
    s.busy ||
    !s.ready ||
    s.blocked ||
    !validContent(content) ||
    !languages.includes(language)
  )
    return false;
  if (queue.length >= 32) {
    set({ error: "Delivery queue full. Wait for receipts before sending again." });
    return false;
  }
  const message: Message = {
    content,
    type,
    language,
    username: x.name,
    sessionId: root,
    senderDeviceId: x.local,
    recipientDeviceId: x.peer,
    id: crypto.randomUUID().replaceAll("-", ""),
    createdAt: new Date().toISOString(),
    sequenceNumber: sent + 1,
  };
  set({ busy: true });
  try {
    await archive({ op: "Save", message });
    refresh();
    if (x !== link) {
      status(message, "Failed");
      return false;
    }
    sent++;
    queue.push(message);
    record("ChatSubmitted", "chat", message.id);
    transmit();
    return true;
  } catch {
    set({ error: "Message not saved. Check local storage and retry." });
    return false;
  } finally {
    if (link === x) set({ busy: false });
  }
}
function valid(m: Message, x: Link) {
  return (
    m &&
    Object.keys(m).length === 10 &&
    typeof m.username === "string" &&
    m.username.length <= 256 &&
    typeof m.id === "string" &&
    /^[0-9a-f]{32}$/.test(m.id) &&
    m.sessionId === root &&
    m.senderDeviceId === x.peer &&
    m.recipientDeviceId === x.local &&
    typeof m.content === "string" &&
    validContent(m.content) &&
    languages.includes(m.language) &&
    ["TEXT", "CODE"].includes(m.type) &&
    typeof m.createdAt === "string" &&
    m.createdAt.length === 24 &&
    Number.isFinite(Date.parse(m.createdAt)) &&
    Number.isSafeInteger(m.sequenceNumber) &&
    m.sequenceNumber > 0
  );
}
function reject() {
  record("ChatRejected", "chatRejected");
}
export function packet(raw: unknown) {
  const x = link;
  if (!x || !channel) return;
  if (Date.now() - start > 1000) {
    rate = 0;
    start = Date.now();
  }
  if (++rate > 64) {
    if (rate === 65) reject();
    return;
  }
  if (typeof raw !== "string" || raw.length > 110000 || bytes(raw) > 110000) return reject();
  try {
    const p = JSON.parse(raw);
    if (p.link !== x.id) return reject();
    if (!x.primary && p.kind === "sync" && p.root === root && typeof p.paused === "boolean") {
      clearTimeout(timer);
      inFlight = "";
      attempts = 0;
      set({ ready: !p.paused, paused: p.paused });
      if (p.paused) return;
      record("ChatSyncStarted", "chat");
      send({ kind: "ready", root });
      record("ChatReady", "chat");
      transmit();
      if (!queue.length) record("ChatSyncComplete", "chat");
      return;
    }
    if (x.primary && p.kind === "ready" && p.root === root && !useChat.getState().paused) {
      set({ ready: true });
      record("ChatReady", "chat");
      return;
    }
    if (!useChat.getState().ready) return reject();
    if (
      !x.primary &&
      p.kind === "ack" &&
      queue[0] &&
      (inFlight === p.id || useChat.getState().blocked === p.id) &&
      p.id === queue[0].id &&
      p.seq === queue[0].sequenceNumber &&
      p.root === root
    ) {
      clearTimeout(timer);
      inFlight = "";
      attempts = 0;
      status(queue[0], "Delivered");
      queue.shift();
      set({ blocked: "", error: "" });
      record("ChatAcknowledged", "chat", p.id);
      if (!queue.length) record("ChatSyncComplete", "chat");
      if (queue.length) timer = setTimeout(transmit, 50);
      return;
    }
    const m: Message = p.message;
    if (!x.primary || p.kind !== "message" || !valid(m, x)) return reject();
    if (m.sequenceNumber === last + 1 && !useChat.getState().received.some((v) => v.id === m.id)) {
      last++;
      set((s) => ({ received: [...s.received.slice(-199), m] }));
    } else if (m.sequenceNumber === last && useChat.getState().received.at(-1)?.id === m.id)
      record("ChatDuplicate", "chat");
    else return reject();
    send({ kind: "ack", root, id: m.id, seq: last });
  } catch {
    reject();
  }
}
