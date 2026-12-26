# Windows validation matrix

| Platform                 | Evidence                                                                                   | Pending                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Windows 11 x64           | Earlier two-profile loopback and WebView2 playback. See the Phase 10 report for RC checks. | Clean installs, upgrade, uninstall, two physical devices and graphics matrix                                                  |
| Windows 10 22H2 x64      | Compatibility target only                                                                  | All installation and runtime tests. Standard support ended in October 2025. Confirm applicable security servicing before use. |
| Windows ARM64 and 32-bit | Outside v1 scope                                                                           | No support claim                                                                                                              |

Test Intel, AMD and NVIDIA graphics, hardware and fallback modes, multiple displays, mixed DPI, lock, sleep and virtual desktop changes. Repeat on wired LAN and Wi-Fi. Keep measured results separate from planned coverage.
