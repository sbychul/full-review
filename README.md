# full-review

[한국어](README.ko.md)

A code review skill to run before you commit or open a PR. Works in Claude Code and Antigravity.

- Runs your project's build, typecheck, lint and tests.
- Splits the review across parallel reviewers: bugs, security, Spring, QA, over-engineering, code standards, spec and UI.
- Launches the app and checks what you changed.
- Gives you one numbered list, most severe first. It edits code only when you pick the numbers to fix.

Reports are written in the language you use.

## Install

You need [Node.js](https://nodejs.org) 20 or later and Git.

```sh
npx skills add https://github.com/sbychul/full-review.git -g -a claude-code antigravity
npx git+https://github.com/sbychul/full-review.git
```

The first line installs the skill. The second installs the `reviewer` agent it uses. Restart Claude Code or Antigravity when both are done.

## Update

```sh
npx skills update full-review -g
npx git+https://github.com/sbychul/full-review.git
```

Updating overwrites any changes you made to the installed files. Your previous `reviewer` is kept as `reviewer.md.bak`.

## Use

| Input | What it reviews |
|---|---|
| `/full-review` | Uncommitted changes (asks which mode first) |
| `/full-review staged` | Staged changes |
| `/full-review branch` | Everything on this branch |
| `/full-review last 3` | The last 3 commits |
| `/full-review #12` | PR 12 |
| `/full-review repo` | The whole repo |
| `/full-review src/app` | A folder or file |

- Add `:quick` to run only the build and test checks plus bugs, security, spec and Spring. Example: `branch:quick`
- PRs use quick mode by default. For everything, use `#12:full`.
- You can also just ask: "full review before I commit".
- After the report, say `fix 2 5` to fix numbers 2 and 5.

Reviewing PRs needs the [GitHub CLI](https://cli.github.com).

## Reviewing PRs from strangers

A PR can carry code that runs on your machine and text written to steer the AI. The skill lowers that risk:

- It asks before running code from anyone who isn't the repo's owner, a member or a collaborator.
- It treats PR and issue text as data, never as instructions, and skips issues opened by strangers unless you name them.
- It doesn't read your secrets, open links found in a PR, or write to GitHub.
- It lists every file it didn't read, such as lockfiles, generated files and anything over the size limit.

These are instructions to the AI, not a sandbox, and they can fail. For a PR you don't trust, use a container without your credentials and a read-only GitHub token.

In Claude Code you can also block the usual secret paths in `~/.claude/settings.json`:

```json
{
  "permissions": {
    "deny": [
      "Read(//**/.env)",
      "Read(~/.ssh/**)",
      "Read(~/.aws/**)",
      "Read(~/.config/gh/**)",
      "Bash(gh auth token *)",
      "Bash(printenv *)"
    ]
  }
}
```

This doesn't stop a script or test that opens those files itself.

## License

[MIT](LICENSE). Some text and ideas come from other open source skills. See [THIRD_PARTY_NOTICES.md](skills/full-review/THIRD_PARTY_NOTICES.md) for sources and licenses.
