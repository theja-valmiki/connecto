# Recording recovery

Writers periodically flush media fragments and update progress in SQLite. On first catalog use after startup the console checks unfinished rows. It walks top-level ISO BMFF box lengths and retains complete movie fragments through the last complete media data box. A valid prefix can be copied into a new MP4 while leaving a damaged tail in the original partial. Missing or incomplete data is marked for recovery. Recovery never resumes capture or restores consent.

A crash before the first complete fragment can leave no playable media. Recovery checks container boundaries, not every encoded sample. Discontinuities may yield separate parts. Partial files are retained when finalization cannot be verified. Check available space and preserve originals before manual recovery.
