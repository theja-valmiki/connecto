# Recording storage

The default is the Windows Documents known folder under DualConnect/Recordings. Recognized redirected sync folders such as OneDrive use app-local Recordings instead. Verify the displayed destination because custom sync providers may be unrecognized. A native folder selection adds an approved local path. Changes apply to the next session.

Each UTC date holds Session_<id> directories. The first files are COM1_Screen.mp4 and COM2_Window.mp4. Additional parts include a unique suffix. A session.json sidecar lists finalized files. Temporary data uses .partial. The library stores display labels separately from actual paths.

At least 2 GiB must remain available. Capacity is checked before starting and during writes. Recording storage failures leave live transport independent. No retention job removes files. Export uses a new filename. Library actions use native IDs and reject active items, missing files, unexpected extensions, unsafe links and changed sizes. Local files are not application-encrypted. Use appropriate Windows permissions.
