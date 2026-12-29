// Keep only numeric measurements. Never retain a report, SDP or candidate address.
type Sample = {
  id: string;
  timestamp: number;
  bytesReceived?: number;
  packetsReceived?: number;
  packetsLost?: number;
  framesDropped?: number;
  framesDecoded?: number;
  totalDecodeTime?: number;
  jitterBufferDelay?: number;
  jitterBufferEmittedCount?: number;
};
const valid = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
export function sampleReader(kind: "audio" | "video") {
  let prior: Sample | undefined;
  return (report: RTCStatsReport) => {
    const metrics: string[] = [];
    report.forEach((row) => {
      if (row.type === "transport" && row.selectedCandidatePairId) {
        const pair = report.get(row.selectedCandidatePairId);
        if (valid(pair?.currentRoundTripTime))
          metrics.push("RTT " + Math.round(pair.currentRoundTripTime * 1000) + " ms");
        if (valid(pair?.availableIncomingBitrate))
          metrics.push((pair.availableIncomingBitrate / 1e6).toFixed(2) + " Mbps available");
      }
      if (row.type !== "inbound-rtp" || row.kind !== kind) return;
      const {
        id,
        timestamp,
        bytesReceived,
        packetsReceived,
        packetsLost,
        framesDropped,
        framesDecoded,
        totalDecodeTime,
        jitterBufferDelay,
        jitterBufferEmittedCount,
      } = row;
      const now: Sample = {
        id,
        timestamp,
        bytesReceived,
        packetsReceived,
        packetsLost,
        framesDropped,
        framesDecoded,
        totalDecodeTime,
        jitterBufferDelay,
        jitterBufferEmittedCount,
      };
      const old = prior;
      prior = now;
      if (row.frameWidth > 0 && row.frameHeight > 0)
        metrics.push(row.frameWidth + " × " + row.frameHeight);
      if (valid(row.framesPerSecond)) metrics.push(row.framesPerSecond + " FPS");
      if (valid(row.jitter)) metrics.push("Jitter " + Math.round(row.jitter * 1000) + " ms");
      if (!old || id !== old.id || !(timestamp > old.timestamp)) return;
      const delta = (key: keyof Omit<Sample, "id">) => {
        const a = old[key],
          b = now[key];
        return valid(a) && valid(b) && b >= a ? b - a : NaN;
      };
      const rate = (8 * delta("bytesReceived")) / (timestamp - old.timestamp);
      if (valid(rate))
        metrics.push(
          kind === "video" ? (rate / 1000).toFixed(2) + " Mbps" : Math.round(rate) + " kbps",
        );
      const lost = delta("packetsLost"),
        total = lost + delta("packetsReceived");
      if (total > 0) metrics.push(((100 * lost) / total).toFixed(1) + "% loss");
      const drops = delta("framesDropped");
      if (valid(drops)) metrics.push(drops + " dropped");
      const decode = (1000 * delta("totalDecodeTime")) / delta("framesDecoded");
      if (valid(decode)) metrics.push(decode.toFixed(1) + " ms decode");
      const delay = (1000 * delta("jitterBufferDelay")) / delta("jitterBufferEmittedCount");
      if (valid(delay)) metrics.push(Math.round(delay) + " ms buffered");
    });
    return metrics.join(" · ");
  };
}
