# Authorized Windows loopback

The primary opens a local source list from an authenticated session. Enumeration runs on a dedicated COM apartment. It does not start a capture client. Disabled is the initial selection. An index is meaningful only within that list generation. The confirmation names the local source, scope and companion.

The system option enumerates active render endpoints and retains the selected Windows device object. Default output changes do not redirect capture. Invalidation requires a fresh selection. Process loopback is offered on builds 20348 and later for eligible visible applications. The worker keeps a synchronization handle to the original process, checks it before and after activation and while capturing, and requests inclusion of that process tree. Windows can still reject activation. No fallback broadens the scope. Windows 10 22H2 uses system loopback only.

After authorization and an explicit listener offer, the worker establishes DTLS and initializes event-driven shared WASAPI in 48 kHz stereo float format with Windows conversion. A bounded queue retains up to 60 ms of PCM. The encoder consumes 960 frames per channel per packet. Empty periods are padded with silence. Discontinuities discard stale queued samples. Capture timestamps use the Windows performance counter. No raw PCM crosses IPC.

Stop, session loss and worker drop set a cancellation flag. A listener suspension releases capture and encoding while retaining session-scoped consent. Closing the selected process or losing a device invalidates consent. Reconnection requires a fresh grant. Mute and volume are local playback controls.
