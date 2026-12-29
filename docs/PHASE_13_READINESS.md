# Phase 13 entry review

Phase 13 has not started. [Phase 12 implementation](PHASE_12_REPORT.md) and [validation evidence](PHASE_12_3_REPORT.md) describe the exact tested boundary. Review the development PR and verify its merge into develop before branching.

## Required acceptance

| Environment                                      | Procedure                                                                                                                                                               | Evidence needed                                                                                                             |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Two authorized Windows profiles on different PCs | Verify the signed builds, then test first launch, username validation, role switch, saved data, upgrade and uninstall on snapshots.                                     | Windows policy decision, signer status, versions and retained settings, identity, recordings and logs.                      |
| Same LAN                                         | Test Ethernet, Wi-Fi, mixed interfaces, IPv4 and IPv6 where available. Try mDNS and numeric entry, wrong and expired codes, rejection and a second simultaneous client. | One approved session, correct username and indicators, no media before permission.                                          |
| Multiple peers                                   | Pair two COM 1 devices one at a time. Restart both profiles. Select a peer, reject the wrong fingerprint, switch and revoke.                                            | The second pin survives deletion of the first. No cross-session grants, duplicate capture or stale authorization.           |
| Interruption                                     | Interrupt the trusted connection briefly, restore connectivity, then deliberately disconnect and restart both apps.                                                     | Bounded recovery, fresh consent, stopped recording and no automatic session after intentional disconnect.                   |
| Different networks                               | Provide an authorized COM 2 route. Test separate ISPs, hotspot, address changes and a reachable IPv6 pair.                                                              | Actual WebSocket session, data readiness, independent media state, direct selected pairs and sanitized failure diagnostics. |
| Restrictive NAT                                  | Use an approved authenticated relay. Check working and expired credentials, denied UDP and relay unavailability.                                                        | Selected relay pair reported for each successful path. Preserve existing LAN behavior on failure.                           |

No public endpoint, external provider or router change is authorized by this checklist. Obtain approval before provisioning infrastructure or opening ports. Never include codes, credentials, SDP or private keys in test reports.

## Engineering decisions before media expansion

Review whether retaining separate transports is acceptable. Consolidating browser data and native per-source senders into one peer requires a design for renegotiation, consent boundaries, playback and recording. Resolve missing native TURN allocations, automatic endpoint discovery, device availability and trusted policy acceptance before claiming universal cross-network readiness. Existing RustSec findings and physical device acceptance still gate production.
