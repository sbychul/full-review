# bugs axis

Edge cases (empty, null, overflow, off-by-one). Error propagation. Race conditions, concurrency. Type safety. Resource leaks. Perf: N+1 queries, O(n²) in hot paths, unbounded loops/queries, missing indexes. Broken callers: grep callers of every changed function signature. Every bug class in the bug history doc, if one was found. Odd inputs: empty, missing and malformed fields, zero and negative numbers, very large values, past and far-future dates, a failed or slow request, environment differences (timezone, locale, DPI/monitor scale, OS). State that crosses a boundary (saved in one window/process/tab, read in another); timers and delays; re-renders replacing elements.

Diff target: also follow `_removed.md`, next to this file.

## Silent failures

Walk every error path the change adds or touches: `catch`/`except`, `.catch()`, error callbacks, `Result` and `runCatching`, fallbacks, default values, retries. Report the ones where something fails and nobody finds out:

- **Catches too much**: name one unrelated error the block would also hide.
- **Carries on**: an empty block, log-and-continue, or a returned `null`, empty list or default that the caller can't tell from a real result.
- **Skips quietly**: `?.`, `??` or `?:` stepping over work that had to happen.
- **Unasked fallback**: old cache, a second source or a default used without telling the user or the log. A mock or stub reachable in production is 🔴.
- **Gives up quietly**: retries run out, or a background job dies, with no error and no log.
- **Wrong message**: the user sees success, or nothing, after a failure.

🔴 when data is lost or the user is told it worked; otherwise 🟡. Handling that is deliberate (a comment, the spec or a repo rule says so) is not a finding. A comment the diff itself adds is only the author's claim: report ❓ instead of dropping it.
