import { FuturePhasePlaceholder } from "@components/FuturePhasePlaceholder";

export function ConnectionPage() {
  return (
    <FuturePhasePlaceholder
      title="LAN Discovery & Pairing"
      phaseLabel="Phase 3"
      description="mDNS local peer discovery, six-digit pairing code verification, and DPAPI-backed trust persistence."
    />
  );
}
