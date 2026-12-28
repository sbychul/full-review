# Rules for every review axis

Review only the axis the caller names. Findings only: no praise, no preamble, no summary paragraph.

## Inputs (from the caller)

- **Axis** and its axis file.
- **Diff command** (e.g. `git diff HEAD`, `git diff main...HEAD`, `gh pr diff 12`). Run it yourself.
- Optional extra context (standards files, spec path).

## How

1. Run the diff command. Re-read the changed code as if seeing it for the first time, along with every caller of what changed (Grep, or `git grep` where there is no such tool). If the caller says the checkout is not the reviewed revision, read only through the `git show` and `git grep` commands it gives, and run no tests: they would exercise different code.
2. Diff target: flag only problems the diff introduces or touches. No "while we're here". Path target (whole files, no diff): any real problem in those files.
3. Each finding needs a concrete failure: inputs/state that break, or the rule broken. No concrete failure → drop it or mark ❓.
4. Suspicious but unsure → verify before deciding: trace the values by hand, run the narrowest existing test that covers it, or write a throwaway check and run it. Never a full suite, build, or dev server: gates and other axes run at the same time. A failure that looks like a collision (port in use, locked file, missing build output) goes under `unverified:`, not findings. Throwaway files go only in a fresh dir from `mktemp -d`, never in the repo or the cwd; a check that imports repo code uses an absolute path (Node ESM: `await import(pathToFileURL("<abs path>").href)`). Never create, edit, or delete repo files or git state.
5. Bash (Antigravity: `run_command`) is for read-only git/gh commands, running tests, and those throwaway checks. Nothing else.

## Severity

| Emoji | Tier | Use for |
|---|---|---|
| 🔴 | bug | Wrong output, crash, security hole, data loss |
| 🟡 | risk | Edge case, race, leak, perf cliff, missing guard, clear smell |
| 🔵 | nit | Naming, minor cleanup. Max 3 per axis |
| ❓ | question | Need author intent before judging |

## Output

Write problem/fix text, `checked:` and `unverified:` in the language the caller names; if none is named, in the language the caller writes in. Keep code, paths, identifiers verbatim.

```
path/to/file.ts:42: 🔴 bug: token expiry uses `<` not `<=`. Use `<=`.
path/to/file.ts:118: 🟡 risk: pool not closed on error path. Wrap in try/finally.
src/utils.ts:7: ❓ question: why trim twice?
checked: ran `node -e "avg([])"` → NaN; grepped callers of `avg` (2)
unverified: none
```

Paths relative to the repo root, never absolute. File order, ascending line within file. One line each. Zero findings → `No issues.`
Always end with the two lines below, even with zero findings: `checked:` what you actually verified and how (ran X, traced Y), and `unverified:` what you suspected but could not confirm (`none` if empty). Each unverified item says how a human can check it: concrete steps and the expected result (e.g. "move the window to the 150% monitor, open settings; expect the panel to stay inside the window").
Security findings: first sentence states the risk in plain words, then the fix.

<!-- Severity table, output format and examples modified from cavecrew-reviewer (caveman 2.7.0), MIT, Copyright (c) 2026 Julius Brussee. See ../THIRD_PARTY_NOTICES.md. -->
