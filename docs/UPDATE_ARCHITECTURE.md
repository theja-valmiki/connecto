# Updates in 0.8.0

Signed update checks are blocked. No verified feed and pinned update public key are configured. About shows the installed package version and explains that checks are unavailable. The simulated update prompt has been removed. The application does not download or execute an update.

Before enabling checks, provision a signing key outside the repository, pin its public key in the client, publish signed artifacts and a versioned HTTPS manifest, and test invalid signatures, downgrade rejection, cancellation, offline use and rollback on Windows. The installer workflow alone does not provide an update trust chain.
