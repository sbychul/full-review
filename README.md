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

## License

[MIT](LICENSE). Some text and ideas come from other open source skills. See [THIRD_PARTY_NOTICES.md](skills/full-review/THIRD_PARTY_NOTICES.md) for sources and licenses.
