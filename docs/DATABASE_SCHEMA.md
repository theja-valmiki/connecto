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

## Phase 9 diagnostics

The main window uses fixed files primary-events.sqlite and console-events.sqlite under application-local data. Each events table has a composite primary key (remote, id), UTC stamp, received time, code, acked flag and UTC day bucket. Indexes cover timestamps, pending work and rotation. Each transaction prunes expired daily buckets and the boundary day at 30 days. The newest 10,000 rows survive the size cap, so older unsent rows can expire sooner. Rotation uses logical days in a single database. List queries read 100 rows at a time. Recording metadata and files are separate.

## Console chat

The additive chat_v1 table in console-events.sqlite stores id, peer, session, day, body and status as text. The unique id prevents reinsertion. Indexes cover peer and peer/session/day. Diagnostics cleanup does not remove chat rows. Only explicit filtered deletion clears history.
