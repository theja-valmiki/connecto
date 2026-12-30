# DualConnect documentation

**1.0.0-rc.1 is an unsigned testing candidate.** Review the [release decision](RELEASE_READINESS.md) and [known limitations](KNOWN_LIMITATIONS.md) before testing.

## Phase 14 chat

[User guide](CHAT_USER_GUIDE.md) | [Architecture](CHAT_ARCHITECTURE.md) | [Validation and build](PHASE_14_REPORT.md) | [Phase 15 readiness](PHASE_15_READINESS.md)

## Phase 13 media

[Implementation and build](PHASE_13_REPORT.md) · [Media audit and test matrix](PHASE_13_MEDIA_REPORT.md) · [Phase 14 readiness](PHASE_14_READINESS.md)

## Phase 12 development

[Connect COM 1 to COM 2](CONNECTION_GUIDE.md) · [Implementation and tests](PHASE_12_REPORT.md) · [Phase 13 readiness](PHASE_13_READINESS.md)

## Install and use

1. [Verify the installer and set up two Windows computers](INSTALLATION_GUIDE.md).
2. [Pair the devices, approve sharing and manage recordings](USER_GUIDE.md).
3. [Troubleshoot connection, playback and storage problems](TROUBLESHOOTING.md).

## Test the candidate

| Question                                               | Reference                                                                    |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- |
| What is complete and what still needs a physical test? | [Phase 1–13 checklist](PHASE_WISE_FINAL_TESTING.md)                          |
| Which packages were built and verified?                | [Test results and hashes](TEST_REPORT.md#verified-installer-artifacts)       |
| Which targets were missed?                             | [Performance measurements](PERFORMANCE_REPORT.md)                            |
| Which advisories and signing issues remain?            | [Security report](SECURITY_REPORT.md)                                        |
| What changed for this candidate?                       | [Release notes](RELEASE_NOTES.md) and [Phase 10 summary](PHASE_10_REPORT.md) |

## Development signing

See the [Phase 11 report](PHASE_11_REPORT.md), [baseline](PHASE_11_BASELINE_REPORT.md), [signed artifact evidence](PHASE_11_SIGNING_REPORT.md) and [Phase 12 plan](PHASE_12_READINESS.md). Follow the [key guide](DEVELOPMENT_SIGNING_GUIDE.md), [build instructions](SIGNED_BUILD_GUIDE.md) and [test computer trust procedure](CERTIFICATE_TRUST_GUIDE.md).

## Develop and maintain

Start with the [product goals](PROJECT_BLUEPRINT.md), [architecture](ARCHITECTURE.md), [Windows development setup and coding standards](DEVELOPMENT_SETUP.md) and [branch workflow](../CONTRIBUTING.md). Follow the [release guide](RELEASE_GUIDE.md) for packaging and update requirements.

| Area                    | Implementation guides                                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Application             | [Design system](DESIGN_SYSTEM.md), [preferences](PREFERENCES_SCHEMA.md), [Windows lifecycle and compatibility](WINDOWS_COMPATIBILITY.md) |
| Networking              | [Discovery and protocol](CONTROL_PROTOCOL.md), [security boundaries](SECURITY_DESIGN.md)                                                 |
| Streaming and recording | [Video and audio](MEDIA_PIPELINE.md), [recording and recovery](RECORDING_ARCHITECTURE.md), [database schema](DATABASE_SCHEMA.md)         |
| Console                 | [Monitoring, log delivery and configuration](DEVICE_MANAGEMENT_ARCHITECTURE.md)                                                          |

## History

The [historical test review](PHASE_WISE_PROGRESS_AND_TESTS.md) links to the original evidence, including the [pre-cleanup archive](https://github.com/theja-valmiki/connecto/tree/8ce7ee9190872e27a42d1403936409508ea68b9c/docs). The [Phase 10 prompt](prompt.md) records the requested scope. Use the checklist above for actual results.
