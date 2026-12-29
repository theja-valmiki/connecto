# Troubleshooting DualConnect

| Symptom                 | First checks                                                                                                                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App does not open       | Confirm Windows x64, runtime installation and package integrity. If Windows policy blocks the package, stop and contact the maintainer.                                                  |
| Discovery is empty      | Check the same private subnet, Wi-Fi client isolation and mDNS policy. Enter the listener's private IP and port.                                                                         |
| Manual connection fails | Verify that COM 2 is still listening, both builds match and the private network firewall allows the app. Only use routed mode with verified paired devices and an approved network path. |
| Pairing fails           | Generate a fresh code. Check local approval and identity. Investigate unexpected identity changes before removing old trust.                                                             |
| Blank or slow video     | Confirm the selected source, Windows capture availability and grant. Restore the source, check GPU drivers and test a lower profile on wired Ethernet.                                   |
| Audio is missing        | Verify COM 1 source, playback endpoint and authorization. Check COM 2 volume and mute. Reselect after device removal.                                                                    |
| Recording fails         | Confirm the separate recording grants, folder access and free-space reserve. Inspect the library after restarting. Preserve incomplete files before recovery attempts.                   |
| Viewer is off screen    | Exit fullscreen with Escape, reconnect the monitor or reopen the viewer on the current desktop.                                                                                          |
| Metrics or logs missing | Keep Performance visible. Reapprove each scope after reconnect. Check system clocks and allow a 30-second batch cycle.                                                                   |
| Updates unavailable     | Signed updates are disabled. Obtain a reviewed package manually.                                                                                                                         |

For a report include build, Windows version, phase number and reproduction steps. Redact device identity, paths, codes and personal content. Never post private recordings or keys.
