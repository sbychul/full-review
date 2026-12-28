# security axis

Injection (SQL, command, XSS). AuthN/AuthZ gaps, missing permission checks. Secrets or tokens in code, logs, URLs. Insecure deserialization. Path traversal. SSRF. CSRF. Unvalidated input at trust boundaries. Unsafe defaults (CORS `*`, debug on, weak crypto). Dependencies added or bumped: real package name (typosquat?), maintained, license compatible with the project, lockfile updated, install scripts.

**Lockfiles** are left out of the diff command; the caller lists the changed ones. Don't read them whole. Count the addresses the change adds: `<diff command for that path> | grep '^+' | grep -oE '[a-z+]+:(//[^/" ]+|\.)' | sort | uniq -c`, then open only the lines that look off, and the hash lines (`integrity`, `checksum`, `go.sum` rows) of packages whose version didn't change.

- An address on a host the lockfile didn't use before, or a new git, file or plain `http` source → 🔴 unless the manifest change explains it.
- A hash that changed while the version did not → 🔴.
- Lockfile changed with no manifest change → ❓.

Diff target: also follow `_removed.md`, next to this file, for deleted checks.
