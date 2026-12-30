import { version } from "../../package.json";
export const messages: Record<string, string> = {
  Address:
    "Check the numeric IP. For a routed connection select the same pairing and enable routed access on both computers.",
  Port: "Choose an available port from 1024 to 65535.",
  Unreachable: "Check the address, listener and Windows Firewall private network access.",
  Timeout: "Connection timed out. Check the network and retry.",
  Protocol: "Invalid session message. Start a new session.",
  Version: "Both computers must use DualConnect " + version + ".",
  Identity:
    "TLS or pinned identity mismatch. Verify the fingerprints locally before changing trust.",
  Authentication: "Pairing failed. Check the code and remaining attempts on COM 2.",
  Expired: "Code expired. Create a fresh session.",
  Rejected: "Pairing declined on COM 2.",
  Disconnected: "Connection closed. Retry when the console is available.",
  Busy: "Another operation is active. Cancel it first.",
  Discovery: "Discovery unavailable. Enter the address manually.",
  Storage: "Windows credential store unavailable. Check your Windows account.",
  Denied: "This role cannot perform that action.",
  Attempts: "Five attempts used. Generate a new code.",
};

// Stable numeric IDs persist in local SQLite. Never reuse or reorder IDs.
const sessionFile = "crates/connection/src/session.rs";
const lan = "src/services/lan.ts";
const ice = "src/services/ice.ts";
const presence = "src/services/presence.ts";
const sites = {
  validate: [1, sessionFile, "run_detailed", "Validate session configuration"],
  identity: [2, sessionFile, "run_detailed", "Load device identity"],
  trust: [3, sessionFile, "run_detailed", "Validate paired device"],
  listen: [4, sessionFile, "run_detailed", "Open listener"],
  host: [5, sessionFile, "run_detailed", "Session.host / accept and approve peer"],
  join: [6, sessionFile, "run_detailed", "Session.join / connect and await approval"],
  retry: [7, sessionFile, "run_detailed", "Session.reconnect / restore trusted connection"],
  session: [8, sessionFile, "run_detailed", "Session.control / active connection"],
  verify: [9, sessionFile, "Session.host", "Verify incoming peer"],
  control: [10, "crates/connection/src/control.rs", "Session.control", "Process control request"],
  browse: [11, "src-tauri/src/commands/lan.rs", "browse", "Discover devices"],
  receive: [12, lan, "receive", "Handle LAN event"],
  devices: [13, lan, "devices", "Load local identity, peers and interfaces"],
  request: [14, lan, "requestAccess", "Request session permission"],
  hostCommand: [15, lan, "command", "Start listener"],
  joinCommand: [16, lan, "command", "Start outgoing connection"],
  command: [17, lan, "command", "Execute LAN command"],
  windows: [
    18,
    "src/components/Lifecycle.tsx",
    "Lifecycle",
    "Windows interrupted the session. Reconnect and authorize sharing again.",
  ],
  settings: [
    19,
    "src/features/settings/index.tsx",
    "SettingsPage",
    "Save preferences to local storage",
  ],
  window: [20, "src/components/Lifecycle.tsx", "Lifecycle", "Window state reported an error"],
  recording: [
    21,
    "src/services/events.ts",
    "monitor",
    "Recording library reported a blocked operation",
  ],
  video: [22, lan, "bindLan.monitor", "Video pipeline reported an error"],
  audio: [23, lan, "bindLan.monitor", "Audio pipeline reported an error"],
  setup: [24, ice, "mediaPeer", "ICE configuration failed. Retrying without ICE servers."],
  candidate: [25, ice, "mediaPeer", "ICE candidate gathering reported an error"],
  stats: [26, ice, "mediaPeer", "Could not read WebRTC route statistics"],
  open: [27, presence, "openPresence", "Could not initialize the presence channel"],
  answer: [
    28,
    presence,
    "receivePresence",
    "Could not apply or answer the remote session description",
  ],
  waiting: [29, lan, "receive", "Listener started and is waiting for a pairing request"],
  stop: [30, lan, "command", "Stopped the pairing listener"],
  capture: [
    31,
    "src/services/video.ts",
    "videoEvent",
    "Capture failed. Check the selected source and graphics support.",
  ],
  playback: [
    32,
    "src/services/video.ts",
    "playbackFailed",
    "Video playback failed. Check H.264 support and network route.",
  ],
  audioDevice: [33, "src/services/audio.ts", "output", "Playback device unavailable"],
  audioCapture: [
    34,
    "src/services/audio.ts",
    "audioEvent",
    "Audio capture failed. Check the selected application and playback device.",
  ],
  transition: [35, "src/services/events.ts", "monitor", "Session state changed"],
  library: [36, "src/services/events.ts", "monitor", "Recording library updated"],
  media: [37, lan, "bindLan", "Media state changed"],
  encoder: [38, "src/services/video.ts", "videoEvent", "Selected video encoder"],
  negotiation: [39, ice, "mediaPeer", "Created WebRTC peer connection"],
  route: [40, ice, "mediaPeer", "Selected WebRTC media route"],
  proposed: [41, "src/services/management.ts", "propose", "Requested configuration change"],
  decision: [42, "src/services/management.ts", "decide", "Local configuration decision"],
  incoming: [43, "src/services/management.ts", "incoming", "Remote configuration decision"],
  chat: [44, "src/services/chat.ts", "chat", "Ordered WebRTC chat"],
  chatFailure: [
    45,
    "src/services/chat.ts",
    "transmit",
    "Check the connection and retry the first unacknowledged message.",
  ],
  chatStorage: [
    46,
    "src/services/chat.ts",
    "archive",
    "Check local disk space and refresh history.",
  ],
  chatExport: [47, "src/features/chat/Console.tsx", "manage", "Local history export"],
  chatRejected: [
    48,
    "src/services/chat.ts",
    "packet",
    "Rejected invalid, stale or unauthorized chat data.",
  ],
} as const;
export type Site = keyof typeof sites;
export type Detail = {
  site: number;
  session?: number;
  message?: number;
  line?: number;
  fault?: string;
};
export function detail(site: Site): Detail {
  return { site: sites[site][0] };
}
export function connectionDetail(site: string | undefined, error: unknown, line?: number): Detail {
  const known = site && Object.hasOwn(sites, site);
  return {
    ...detail(known ? (site as Site) : "receive"),
    line: known && Number.isSafeInteger(line) && Number(line) > 0 ? line : undefined,
    fault: typeof error === "string" && Object.hasOwn(messages, error) ? error : undefined,
  };
}
export function describe(d?: Detail) {
  const site = Object.values(sites).find((x) => x[0] === d?.site);
  if (!site) return {};
  const [, file, fn, stage] = site;
  const fault = d?.fault;
  return {
    source: file + (d?.line ? ":" + d.line : ""),
    functionName: fn,
    stage:
      stage +
      (d?.session != null ? " / Session " + d.session.toString(16).padStart(8, "0") : "") +
      (d?.message != null ? " / Message " + d.message.toString(16).padStart(8, "0") : ""),
    reason: fault && Object.hasOwn(messages, fault) ? fault + " - " + messages[fault] : undefined,
  };
}
