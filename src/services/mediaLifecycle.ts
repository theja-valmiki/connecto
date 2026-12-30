// Keep a short ICE interruption local to its track. The authenticated session
// owns reconnection and is the only source of fresh authorizations.
export function observeTransport(
  pc: RTCPeerConnection,
  failed: () => void,
  recovering: (active: boolean) => void,
) {
  let timeout: number | undefined;
  const cancel = () => {
    clearTimeout(timeout);
    timeout = undefined;
  };
  const check = () => {
    if (pc.connectionState === "disconnected") {
      if (timeout !== undefined) return;
      recovering(true);
      timeout = window.setTimeout(() => {
        if (pc.connectionState === "disconnected") failed();
      }, 4000);
      return;
    }
    const pending = timeout !== undefined;
    cancel();
    if (pc.connectionState === "failed" || pc.connectionState === "closed") failed();
    else if (pending) recovering(false);
  };
  pc.addEventListener("connectionstatechange", check);
  return () => {
    cancel();
    pc.removeEventListener("connectionstatechange", check);
  };
}

// A recorder borrows live tracks. It must never stop or resize the viewer's source.
export function recordingInputs(
  video: MediaStream | null,
  audio: MediaStreamTrack | null,
  allowAudio: boolean,
) {
  const screen = video?.getVideoTracks().find((t) => t.readyState === "live");
  if (!screen) return;
  return { video: screen, audio: allowAudio && audio?.readyState === "live" ? audio : undefined };
}
