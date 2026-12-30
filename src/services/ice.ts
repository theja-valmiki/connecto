import { invoke } from "@tauri-apps/api/core";
import { record } from "./events";
import { create } from "zustand";
export type Ice = {
  stun: string;
  turn: string;
  username: string;
  credential: string;
  relay: string | null;
};
export const emptyIce: Ice = { stun: "", turn: "", username: "", credential: "", relay: null };
export const routes = create(() => ({ audio: "", video: "", data: "", ready: false }));
let config: Ice = emptyIce;
export function servers(c: Ice): RTCIceServer[] {
  const result: RTCIceServer[] = [];
  if (c.stun) result.push({ urls: c.stun });
  if (c.turn) result.push({ urls: c.turn, username: c.username, credential: c.credential });
  return result;
}
export async function loadIce() {
  try {
    config = await invoke<Ice>("lan_command", { request: { op: "ice" } });
    return config;
  } catch {
    config = emptyIce;
    return emptyIce;
  }
}
export async function saveIce(ice: Ice) {
  const probe = new RTCPeerConnection({ iceServers: servers(ice) });
  probe.close();
  await invoke("lan_command", { request: { op: "configureIce", ice } });
  config = ice;
}
export function mediaPeer(kind: "audio" | "video" | "data") {
  let pc: RTCPeerConnection;
  try {
    pc = new RTCPeerConnection({
      iceServers: servers(config),
      bundlePolicy: "max-bundle",
      iceTransportPolicy: "all",
    });
  } catch {
    record("IceError", "setup");
    pc = new RTCPeerConnection({ iceServers: [], bundlePolicy: "max-bundle" });
  }
  record("IceNegotiation", "negotiation");
  pc.addEventListener("icecandidateerror", () => record("IceError", "candidate"));
  pc.addEventListener("connectionstatechange", () => {
    if (pc.connectionState !== "connected") {
      routes.setState({ [kind]: "" });
      return;
    }
    void pc
      .getStats()
      .then((stats) => {
        if (pc.connectionState !== "connected") return;
        stats.forEach((item) => {
          if (item.type !== "transport" || !item.selectedCandidatePairId) return;
          const pair = stats.get(item.selectedCandidatePairId);
          if (!pair) return;
          const local = stats.get(pair.localCandidateId),
            remote = stats.get(pair.remoteCandidateId);
          if (!local || !remote) return;
          const relay = [local, remote].some((c) => c.candidateType === "relay");
          routes.setState({ [kind]: relay ? "TURN relay" : "Direct ICE" });
          record(relay ? "RelayMedia" : "DirectMedia", "route");
        });
      })
      .catch(() => record("IceError", "stats"));
  });
  return pc;
}
