# Removed code (bugs and security axes, diff targets only)

A deleted line can be the fix for an old bug, and nothing in the new code shows it is gone. Check what the diff takes out, not only what it adds.

1. List the `-` lines of the diff. Skip code that only moved (the same line comes back as `+`), renames, formatting, comments and tests.
2. Keep the ones that protected something and have no equivalent in the new code.
   - bugs axis: null, empty and range checks, error handling, retries, timeouts, locks, cleanup, ordering, special cases that look odd.
   - security axis: auth and permission checks, input validation, escaping, rate limits, signature or token checks, safe defaults.
3. Find out why each one existed, from the base commit the caller gives. At most 10 lines, the riskiest first:
   - `git log --follow --format='%h %ad %s' --date=short -S'<distinctive part of the line>' <base> -- <path>`: the last row is the commit that added it. Keep `--follow` and one path per command: without it, a renamed file blames the rename.
   - `git show <sha> -- <path>` when the message alone doesn't explain it.
4. Judge:
   - Added by a fix (message or issue says fix, bug, security, CVE, hotfix) and an input that broke before breaks again → 🔴. Name the input and the commit: `drops the guard from a1b2c3d ("fix: empty cart crash"); an empty cart throws again`.
   - Protected something, reason unknown, nothing replaces it → 🟡 with the input it no longer handles, or ❓ when the author may have meant it.
   - The case can't happen any more → no finding. Say so under `checked:`.
5. The reverse too: a line the diff adds that an earlier fix had removed (`-S` shows it added, then removed) → same judgement.

Cite the nearest line that still exists in the new file. No base commit, or a shallow clone without the history → review the removal from the diff alone and list the history check under `unverified:`.
