---
name: full-review
description: "Pre-ship review + QA: the project's gates (build, typecheck, lint, tests), parallel reviewer sub-agents (bugs, security, Spring/JPA, QA/test gaps, over-engineering, standards, spec, UI/accessibility) and an app smoke run, merged into one numbered, severity-ranked list with a verdict and a manual QA checklist. Scope: (none)=uncommitted, staged, branch, last N, #PR, repo, path/ref; `:quick` suffix (e.g. `branch:quick`) = gates + bugs + security + Spring + spec only; a PR target defaults to that, `:full` (e.g. `#12:full`) runs everything; no scope named → asks first. Then \"fix 2 5\" fixes picks, regression test first. Use on /full-review, or whenever the user asks in words for a full or thorough review or QA pass, in any language: \"풀 리뷰\", \"전체 리뷰\", \"지난 3개 커밋 풀 리뷰 하자\", \"커밋하기 전에 풀 리뷰 빠르게\", \"PR 올리기 전에 리뷰\", \"PR 12 리뷰\", \"PR 12 풀 리뷰\", \"full review the last 3 commits\". Not for a quick look at one function or a plain \"review this\"."
argument-hint: "[staged | branch | last N | #PR | repo | <path> | <ref>][:quick | :full]   (empty = uncommitted, asks first)"
---

Gates, review axes and a smoke run, then one merged, numbered report. The review never edits code; the only writes are additions to an existing bug history doc (step 8) and fixes the user picks (step 9).

## 1. Pin the scope

**Quick mode** (see step 3) when `$ARGUMENTS` ends in `:quick` (`:quick` alone, `branch:quick`, `last 3:quick`) or holds the word `quick`. **Full mode** when it ends in `:full`. Strip the suffix, then read the rest. No argument text shown there (Antigravity) → use what the user typed after the skill name.

**Called in words, not `/full-review`**: map the request to the same scope, then carry on:

| The user says | Scope |
|---|---|
| "지난/최근 3개 커밋", "last 3 commits" | `last 3` |
| "커밋하기 전에", "지금까지 작업한 것", "커밋 안 한 것", "before I commit" | (none) |
| "스테이징한 것", "staged" | `staged` |
| "이 브랜치", "PR 올리기 전에", "머지 전에", "before the PR" | `branch` |
| "PR 12", "#12" | `#12` |
| "PR 12 풀 리뷰", "PR 12 전체 리뷰", "full review #12" | `#12:full` |
| "레포 전체", "프로젝트 전체", "whole repo" | `repo` |
| a file or folder name | that path |
| "빠르게", "가볍게", "간단히", "quick", "fast" | add `:quick` |

Nothing names a scope → (none); if that diff is empty but the branch has commits ahead of its base, use `branch`. The report's `target:` line says which scope and mode were used, so the user can correct them.

| Argument | Target | Diff command |
|---|---|---|
| (none) | uncommitted changes | `git diff HEAD` + untracked from `git ls-files --others --exclude-standard` |
| `staged` | what the next commit holds | `git diff --cached` |
| `branch` | everything on this branch, committed or not | `git diff $(git merge-base <base> HEAD)` + untracked. `<base>`: `git symbolic-ref --short refs/remotes/origin/HEAD`, else `main`, else `master` |
| `last N` | the last N non-merge commits | `git diff <oldest>^ <newest>`, picking them with `git log --no-merges -n N --format=%h`. Not `HEAD~N`: through a merge it walks first parents only and can pull in a whole merged branch |
| `#12`, `pr 12`, or a PR URL | a pull request | `gh pr diff 12` |
| `repo` | whole repo, no diff | tracked source files from `git ls-files`, minus lockfiles, binaries, generated, vendored |
| existing path | those files, no diff | file list |
| anything else | a ref | `git diff <ref>...HEAD` (check `git rev-parse` first) |

`last N` checks, said in the `target:` line when they fail: `git rev-list --no-merges --count <oldest>^..<newest>` is N (otherwise the picked commits come from parallel branches and the range holds others too; list the extra ones), and `git diff <newest> HEAD` is empty (otherwise a later merge changed more; say so, don't review it).

`repo` and paths are **path targets** (whole files); the rest are **diff targets**. Diff empty → say `No changes to review.` and stop. Untracked files: reviewers Read them as wholly new files.

**Pick the mode**, first match wins:

1. `:quick`, `:full`, or their words above → that mode.
2. PR target → quick.
3. The argument or the request named a scope → full.
4. No scope named → ask with `AskUserQuestion` (Antigravity: `ask_question`) before any review work, in the user's language. The question shows the target and its size (`git diff --shortstat` plus the untracked file count). Options: **Full** (gates, every axis, smoke), **Quick** (gates, bugs, security, spec, Spring if that code changed), **Cancel** (stop). No way to ask, e.g. an unattended run → quick, and the `target:` line says `quick (couldn't ask)`.

## 2. Gather context once

- **Standards files**: whichever exist of `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `CODING_STANDARDS.md`, `docs/adr/`, `GLOSSARY.md`.
- **Bug history**: a doc of past bug classes, e.g. `docs/bug-history.md` (Grep `docs/` for "bug history" if not at that path). Pass its bug classes to the bugs axis. Missing → note it for step 8.
- **Gates**: the project's own check commands, from `package.json` scripts (`build`, `typecheck`, `lint`, `test`), `Makefile`, `Cargo.toml` (`cargo check`; `cargo test` if it has tests), `pyproject.toml`, `go.mod`, CI workflow files. Only commands the project defines or its toolchain implies; never install anything.
- **Base commit** (diff targets only), for the removed-code check and the gate baseline: (none) and `staged` → `HEAD`; `branch` → the merge-base; `last N` → `<oldest>^`; PR → `git merge-base <headRefOid> origin/<baseRefName>` (after the fetch below, if one is needed); ref → `git merge-base <ref> HEAD`.
- **Tests**: where they live and how they run. Pass to the bugs, security and qa axes.
- **QA docs**: test plans, QA checklists, verification notes (e.g. `qa.md`, `verification.md`, `TESTING.md`, under `.scratch/`, `docs/`). Pass to the qa axis.
- **Spec**: in order: a spec path the user gave; for a PR target, its linked issues and then issue refs in its body (`gh pr view 12 --json closingIssuesReferences,body`, read each with `gh issue view`); issue refs in `git log` of the reviewed commits, resolved via `docs/agents/issue-tracker.md` if present; a file under `.scratch/`, `docs/`, or `specs/` matching the branch name. None found → no spec axis. Don't ask.
- **Frontend changed?** Any changed `.html .css .scss .jsx .tsx .vue .svelte` file, or markup/styles inside other files → run the ui axis.
- **Spring changed?** The build file pulls in `org.springframework` and the target holds `.kt` or `.java` files, SQL migrations or `application*` config → run the spring axis.
- **Runnable app?** How the project launches (dev server, desktop app, CLI). Changes only in docs, tests or comments → no smoke run.
- **PR target: is the checkout the reviewed code?** `gh pr view 12 --json headRefOid,baseRefName`. It is only when `headRefOid` equals `git rev-parse HEAD` and `git status --porcelain` is empty. Otherwise gates and smoke are `blocked (checkout is not the PR head)`, and the `target:` line says so. Reviewers must not read the working tree then: run `git fetch origin pull/12/head` and tell them to read with `git show <headRefOid>:<path>` and search with `git grep <pattern> <headRefOid>`. Fetch fails → they review from the diff alone and list caller checks as `unverified`.

## 3. Spawn reviewers, then run gates while they work

One message, one `Agent` call per axis (Antigravity: `invoke_subagent`), `subagent_type: "reviewer"` (Antigravity: the agent named `reviewer`), with the `model` for its tier from the tables below. Each reviewer prompt carries: the axis name, the absolute paths of `axes/_common.md` and its axis file (both in this skill's folder), the diff command, the untracked-file list if any, the context from step 2 that axis needs (bugs and security: also the base commit), and `Write findings, checked and unverified in <the user's language>.` (the language the user writes to you in, not the language of this skill or your prompt). Path target: also tell each reviewer to report at most 10 findings, the most severe first.

While they run, do step 4 yourself, then step 5.

No `reviewer` agent here → use a general agent with the same prompt. No subagents at all → work through the axis files yourself, one at a time, following `axes/_common.md`; same for the smoke run.

| Axis | Tier | Axis file |
|---|---|---|
| bugs | top (quick: mid) | `axes/bugs.md` |
| security | top (quick: mid) | `axes/security.md` |
| spring (only if Spring changed) | top (quick: mid) | `axes/spring.md` |
| qa | mid | `axes/qa.md` |
| simplify | light | `axes/simplify.md` |
| standards | light | `axes/standards.md` |
| spec (only if a spec was found) | top (quick: mid) | `axes/spec.md` |
| ui (only if frontend changed) | light | `axes/ui.md` |

| Tier | Claude Code `model` | Antigravity `model` | Other tools |
|---|---|---|---|
| top | `opus` | `pro` | the strongest model it can pick |
| mid | `sonnet` | `inherit` | a balanced model |
| light | `haiku` | `flash` | a fast, cheap model |

A tool that can't pick a model per agent uses its default.

**Quick mode**: gates, bugs, security, spec (if found) and spring (if Spring changed) only. No qa, simplify, standards or ui axes, no smoke run, no bug history step.

## 4. Gates

Run each gate command from step 2, one at a time so they don't collide on ports or build output (in the background when it may exceed 2 minutes). Report each as exactly one of:

- `pass`
- `fail`: becomes a 🔴 finding tagged `[gate]`, citing the shortest decisive error line and its file:line if it has one.
- `fail (pre-existing)`: every failure also happens at the base commit (below). Becomes a 🟡 finding tagged `[gate]`.
- `unavailable`: the tool isn't installed or the script doesn't exist.
- `blocked`: needs network, credentials, or hardware this machine lacks, or the checkout is not the reviewed code (step 2).

Don't fix anything, don't rerun a failing gate hoping it passes, don't add tests. The one allowed rerun is the baseline:

**Baseline for a failing gate** (diff targets only), at the base commit from step 2:

1. `git worktree add --detach <fresh mktemp -d>/base <base commit>`.
2. If the gate needs a git-ignored dependency folder (`node_modules`, `.venv`), link it from the main checkout (Windows: `cmd /c mklink /J <link> <target>`; elsewhere: `ln -s <target> <link>`). Never install anything.
3. Run only that gate there and compare its failures with the reviewed code's.
4. Remove each link first (Windows: `cmd /c rmdir <link>`; elsewhere: `rm <link>`), then `git worktree remove --force <path>`. Links go first so the removal can't reach the main checkout's folder.

Any failure that doesn't happen at the base stays `fail`. The baseline can't run or fails for another reason (missing dependency, environment) → stays `fail`, and the finding says `baseline unavailable`.

## 5. Smoke run

Skip when step 2 found no runnable app, the change touches only docs/tests/comments, or the checkout is not the PR head (`smoke: blocked (checkout is not the PR head)`). Otherwise, once the gates have finished so they can't collide on ports or build output, spawn one `general-purpose` agent (mid tier), prompted as below. No such agent (e.g. Antigravity) → any other agent that can run commands; none → do these steps yourself in the main thread. `reviewer` is read-only, so never use it here.

1. Protect real systems: if launching could touch real credentials or production data (`.env`, a live API or database), use mocks or a test environment instead. Neither is possible → don't launch; report `launched: no (real data at risk)`.
2. Invoke the `run` skill to launch the app (no such skill, e.g. Antigravity: the launch command from the project's docs, else its dev script, e.g. in `package.json`, run in the background; wait until it answers before using it).
3. Exercise what the change touched (name the screens, commands or flows), take a screenshot, and capture console/log errors.
4. Stop the app and anything it started. Edit no files.
5. Report `launched: yes/no`, what it exercised and saw, errors verbatim, screenshot path, and anything it could not reach (other OS, hardware, accounts, real services behind mocks) as steps for a human.

Launch fails or an error shows on the touched path → 🔴 tagged `[smoke]`. Couldn't run here → `smoke: unavailable (<why>)`, and the steps go to `you check`. Not launched because real data was at risk → `smoke: blocked (real data at risk)`, same.

## 6. Verify, then merge

1. For each 🔴 from a reviewer: Read the cited code yourself. False → drop it. Real but overstated → downgrade to 🟡. Gate and smoke 🔴 are already evidence.
2. A 🔴 that rests on how an external tool or runtime behaves (CI, Docker, a database, a framework, a library, an OS) needs more than reading the code: reproduce it safely, or find the behavior in the official docs for the version in use. Safely means a fresh `mktemp -d`, tools already installed, and no real credentials, data or services. Say in `checked` which one confirmed it (command and result, or doc URL). Neither possible → downgrade to ❓, keep its Problem and Fix in the card, and put the check a human can run in `you check`.
3. Same file:line reported by two axes → keep one finding, the higher severity, both axis tags (`[bugs, security]`).
4. Path target: note every axis that returned 10 findings. It hit the cap from step 3, so the report marks it.
5. Pick the **user-impact** findings: the few, of any severity, that a user of the software would actually hit.
6. Sort: 🔴, 🟡, ❓, 🔵; within a tier by file, then line. Number them `1.` `2.` ... across the whole list.

## 7. Report

Write the report as an ordinary chat reply in markdown, not inside a code block, and entirely in the user's language: headings, labels, titles, problem and fix text, verdict. Translate reviewer lines that came back in another language. Code, paths, identifiers, axis tags and error text stay verbatim. The user reads every finding, then picks numbers to fix. Shape (a Korean user gets 판정 / 대상 / 게이트 / 스모크 / 버그: 병합 전에 고쳐야 함 / 위험: 고치는 걸 권장 / 질문: 네가 정해야 함 / 사소 / 문제 / 해결 / 범위 / 부작용 / 확인한 것 / 직접 확인해줘 / 추천):

```markdown
## Verdict: Request Changes
🔴 bug 1 · 🟡 risk 2 · ❓ question 1 · 🔵 nit 1 · dropped in verify: 1

**target**: branch, main...fix/login (5 files, +120/-30)
**gates**: build pass · typecheck pass · lint unavailable · test fail
**smoke**: launched, login flow exercised, 1 console error
**spec**: none found

### 🔴 Bug: fix before merging

**1. [gate] Expired tokens are accepted**
- `user.test.ts:31`
- Problem: test "rejects expired token" fails: expected 401, got 200.
- Fix: compare expiry with `<=` in `isExpired`.
- Size: 1 file, 1 line

### 🟡 Risk: fix recommended

**2. [qa] The retry path has no test**
- `user.ts:88`
- Problem: ...
- Fix: `fetchUser` with 2× 503 then 200 → returns user, in `user.test.ts`.
- Size: 1 test file

**3. [bugs] The app can serve 502 after a redeploy**
- `compose.yaml:41`
- Problem: ...
- Fix: ...
- Size: 1 file, 1 line · Side effect: restarting `app` also restarts nginx

### ❓ Question: your decision

**4. [spec] Should `status` keep these three values?**
- `V1__init.sql:92`
- Why it matters: ...

### 🔵 Nit

- **5. [simplify]** Hand-rolled date formatting; use `Intl.DateTimeFormat` · `fmt.ts:10`

**checked**: ran `npm test` (fail, #1); traced empty-list path in fmt.ts
**you check**:
- login on Safari with third-party cookies blocked: sign in; expect the dashboard, not a redirect loop.

### Recommended
- **User impact first**: `fix 1 3`
- **Worth doing together**: `fix 2`, same area as 1
- **Your decision first**: 4
- **Can wait**: 5
```

- **Verdict**: any 🔴 → `Request Changes`; else any ❓ or `you check` item → `Needs Discussion`; else `Approve`.
- **Title**: number, axis tag, then what goes wrong for whoever hits it, in one short line. The cause goes in Problem.
- **Severity heading**: always the emoji and the word together. Leave out a tier with no findings.
- **Location**: file name and line, linked to the repo-relative path where the chat opens links, otherwise the full path. Two findings in different files of the same name → add enough of the folder to tell them apart.
- **Size**: your estimate of what the fix touches. Add `Side effect` or `Alternative` only when there is one that could change the user's pick.
- **Reviewer cap**: when step 6 noted axes, add under the counts: `May have more: bugs, qa (each stopped at the 10-finding cap)`.
- **Long reports**: 🔴, 🟡 and ❓ always get their full card, however many there are. More than 30 findings → fold 🔵 into one line per axis: `+12 🔵 [ui]: 31-42 (say "more" to list)`. A user-impact 🔵 is never folded. Numbering covers the full list, so `fix 35` works on a folded one.
- **Recommended**: comes last, because the user picks after reading. Group by user impact (step 6), shared files, and decisions still open, with the reason when it isn't obvious. Leave out empty groups.
- `checked` / `you check` merge the reviewers' `checked:` / `unverified:` lines, the smoke agent's report, and your own step-6 verification, deduplicated. `you check` is the manual QA checklist: concrete steps and the expected result for each case no one could verify here. Omit the line when empty.
- Nothing left → the verdict, `No issues.`, the target, gates and smoke lines, and `checked` / `you check`. No praise, no closing advice.

## 8. Bug history

The repo's own rules for that doc win (e.g. AGENTS.md says rows are added after a bug is fixed, in its table format): follow them, and if they say not yet, list the candidate classes in the report instead of writing. Bug history doc missing → don't create it: a new file would land in the next review's untracked files. List candidate classes from this review's confirmed 🔴 findings under `**bug history candidates**:` in the report. If the user asks to create it, write `docs/bug-history.md`, seeded with those and with bug classes from `git log -i --grep=fix --oneline -n 100`. Doc exists → append a class for each confirmed 🔴 not already covered. One line per class, generalized (the kind of bug, not the incident), e.g. `- Coordinates mixed across scales (pixels vs points, per-monitor DPI).` Say in the report which classes were added.

## 9. Fix by number

When the user replies `fix 2 5` (or similar) after a report:

0. The checkout is not the PR head (step 2) → stop and ask the user to check out the PR: fixes would land on the wrong code. Otherwise snapshot before any edit: `git stash create` (empty output = clean tree, use `HEAD`), and note `git ls-files --others --exclude-standard`. This changes nothing in the tree.
1. Verify every pick before editing, unless step 6 already did. Read the cited code and what it depends on (callers, config, scripts, the versions in use) and look for whatever already handles the problem. Then:
   - Real → fix it.
   - Not real, or already handled elsewhere → don't edit. Report `not a problem` with the line that shows it.
   - Real, but the suggested fix is wrong or covers only part of it → say so and use the fix that works. Ask first if that one is clearly bigger.
   - Can't be confirmed here → don't edit. Give the check a human can run and what each result would mean, and ask.
2. Group the confirmed findings by file. Spawn one `general-purpose` agent (mid tier; no such agent → any other agent that can edit files, never `reviewer`) per group, with at most 2 files each: the source and its test file. Groups touching different files run in parallel. Each prompt carries the finding's full card verbatim, the cited code location, the test command, item 3 below, and `Edit only these files. Smallest change that fixes the finding: no refactoring, no new abstractions. No git commands that change anything.` A finding needing 3+ files, or no agent that can edit → fix it yourself in the main thread.
3. Regression test first, for every 🔴 and every picked logic finding: write a test that fails on the current code, run it and see it fail, then fix, then see it pass. Use the qa axis's `input → expected` case when there is one. No test harness reaches the code (UI, native, platform) → say so for that number and fix without one.
4. Rerun the gates from step 4 and show `git diff --stat`.
5. Review the fixes: one `reviewer` on the bugs axis, same model as the review, with the diff command `git diff <snapshot>`, `<snapshot>` as the base commit, plus any untracked files new since the snapshot. Verify its 🔴 as in step 6. A fix on a path the smoke run covers, or fixed without a test → rerun step 5.
6. Report per number: fixed (test name) / fixed, no test (why) / not a problem (why) / skipped (why). New findings from item 5 continue the numbering. Don't fix anything not picked.
