# Diagnostic events

The local demo.events.v1 collection contains bounded structured rows with a UUID, UTC time, role, optional session correlation, severity, module and fixed message. Duplicate IDs and events older than 30 days are removed on load and write. The maximum is 500 events. The console displays 20 rows at a time.

Connected COM 2 simulates a COM 1 batch every 30 seconds. A sync fault stops simulated delivery while preserving local history. Critical alerts remain visible until acknowledged. No remote queue or encrypted transport exists. JSON export and clipboard actions are explicit. Never add secrets, pairing codes, media samples or private file paths to events.
