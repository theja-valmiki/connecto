# Local recording database

COM 2 stores recordings.sqlite in its application-local data directory. The initial migration uses SQLite user_version 1 in an immediate transaction and rejects newer versions. Bound parameters carry labels, IDs, paths and times.

| Table                    | Stored information                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| sessions                 | Unique session, local directory, peer name and first recording start                                       |
| recording_files          | ID, session, label, actual path, stream, start, last update or finish, state, gap, bytes, audio and format |
| recording_segments       | File ID, part path and timing                                                                              |
| recording_interruptions  | Affected file, time and interruption reason                                                                |
| recording_authorizations | Recording scope, owning role and time interval of each recorded part                                       |
| destinations             | Explicitly approved destinations and local default                                                         |

Authorization history describes recorded intervals. It does not store usable permissions. Device trust and connection credentials stay outside the recording catalog.
