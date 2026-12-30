import { mediaPeer, routes } from "./ice";
import { attachChat, endChat, hello, packet, beginChat } from "./chat";
import { record } from "./events";

// A fixed readiness message has no authority over pairing, media, or recording.
type Exchange = {
  id: string;
  primary: boolean;
  channel?: RTCDataChannel;
  pc: RTCPeerConnection;
  send: (sdp: string) => void;
};
let active: Exchange | undefined;
export function closePresence(resume = false) {
  endChat(resume);
  const prior = active;
  active = undefined;
  prior?.pc.close();
  routes.setState({ data: "", ready: false });
}
function accept(x: Exchange, channel: RTCDataChannel) {
  if (channel.label !== "presence-v1" || active !== x || x.channel || !attachChat(channel)) {
    channel.close();
    return;
  }
  x.channel = channel;
  channel.onopen = () => {
    if (active === x) channel.send("ready");
  };
  channel.onmessage = ({ data }) => {
    if (active !== x) return;
    if (data === "ready" && !routes.getState().ready) {
      routes.setState({ ready: true });
      hello();
      return;
    }
    if (routes.getState().ready) packet(data);
  };
  channel.onerror = channel.onclose = () => {
    if (active === x) {
      endChat(true);
      routes.setState({ ready: false });
    }
  };
}
async function describe(x: Exchange) {
  const pc = x.pc;
  await pc.setLocalDescription(x.primary ? await pc.createOffer() : await pc.createAnswer());
  if (pc.iceGatheringState !== "complete")
    await new Promise<void>((resolve) => {
      const end = () => {
        clearTimeout(timer);
        pc.removeEventListener("icegatheringstatechange", check);
        resolve();
      };
      const check = () => {
        if (pc.iceGatheringState === "complete" || active !== x) end();
      };
      const timer = setTimeout(end, 6000);
      pc.addEventListener("icegatheringstatechange", check);
      check();
    });
  if (active !== x) return;
  const sdp = pc.localDescription?.sdp;
  if (!sdp || sdp.length > 12000) throw Error();
  x.send(sdp);
}
export async function openPresence(
  id: string,
  primary: boolean,
  send: (sdp: string) => void,
  peer?: { id: string; name: string },
  local = "",
) {
  if (active?.id === id) return;
  if (active) closePresence();
  if (peer && local) beginChat({ id, primary, peer: peer.id, local, name: peer.name });
  if (typeof RTCPeerConnection === "undefined") return;
  try {
    const pc = mediaPeer("data");
    const x = { id, primary, pc, send };
    active = x;
    if (primary) {
      accept(x, pc.createDataChannel("presence-v1"));
      await describe(x);
    } else pc.ondatachannel = ({ channel }) => accept(x, channel);
  } catch {
    if (active?.id === id) record("IceError", "open");
  }
}
export async function receivePresence(id: string, sdp: string) {
  const x = active;
  if (!x || x.id !== id) return;
  try {
    await x.pc.setRemoteDescription({ type: x.primary ? "answer" : "offer", sdp });
    if (!x.primary && active === x) await describe(x);
  } catch {
    if (active === x) record("IceError", "answer");
  }
}
