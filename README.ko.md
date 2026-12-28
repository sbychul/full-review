# full-review

[English](README.md)

커밋이나 PR 전에 돌리는 코드 리뷰 스킬. Claude Code와 Antigravity에서 쓸 수 있다.

- 프로젝트의 빌드, 타입체크, 린트, 테스트를 실행한다.
- 버그, 보안, Spring, QA, 단순화, 코드 규칙, 스펙, UI를 리뷰어가 나눠서 동시에 본다.
- 앱을 직접 띄워서 확인한다.
- 결과를 심각도순 번호 목록 하나로 보여준다. 코드는 고칠 번호를 골랐을 때만 수정한다.

## 설치

[Node.js](https://nodejs.org) 20 이상과 Git이 필요하다.

```powershell
npx skills add https://github.com/sbychul/full-review.git -g -a claude-code antigravity
npx git+https://github.com/sbychul/full-review.git
```

첫 줄은 스킬을, 둘째 줄은 스킬이 쓰는 `reviewer` 에이전트를 설치한다. 끝나면 Claude Code나 Antigravity를 다시 시작한다.

## 업데이트

```powershell
npx skills update full-review -g
npx git+https://github.com/sbychul/full-review.git
```

설치된 파일을 직접 고쳤다면 업데이트할 때 덮어쓴다. 이전 `reviewer`는 `reviewer.md.bak`으로 남는다.

## 사용

| 입력 | 리뷰 대상 |
|---|---|
| `/full-review` | 커밋하지 않은 변경 (모드를 먼저 물어봄) |
| `/full-review staged` | 스테이징한 변경 |
| `/full-review branch` | 이 브랜치의 모든 변경 |
| `/full-review last 3` | 최근 커밋 3개 |
| `/full-review #12` | PR 12번 |
| `/full-review repo` | 레포 전체 |
| `/full-review src/app` | 폴더나 파일 |

- 뒤에 `:quick`을 붙이면 빌드·테스트와 버그, 보안, 스펙, Spring만 본다. 예: `branch:quick`
- PR은 기본이 quick이다. 전부 보려면 `#12:full`
- "커밋하기 전에 풀 리뷰 해줘"처럼 말로 불러도 된다.
- 리포트가 나온 뒤 `fix 2 5`라고 하면 2번과 5번을 고친다.

PR 리뷰에는 [GitHub CLI](https://cli.github.com)가 필요하다.

## 모르는 사람의 PR을 리뷰할 때

PR에는 내 컴퓨터에서 실행되는 코드나 AI를 조종하려는 글이 들어 있을 수 있다. 스킬은 이렇게 위험을 줄인다.

- 레포 소유자, 멤버, 협력자가 아닌 사람의 코드는 실행하기 전에 물어본다.
- PR과 이슈의 글은 지시가 아니라 데이터로만 다룬다. 외부인이 연 이슈는 직접 지정하지 않으면 읽지 않는다.
- 내 시크릿을 읽거나, PR에 적힌 링크를 열거나, GitHub에 글을 쓰지 않는다.
- lockfile, 자동 생성 파일, 크기 제한을 넘은 파일처럼 읽지 않은 파일은 모두 리포트에 적는다.

이 규칙은 AI에게 주는 지시일 뿐 격리 장치가 아니어서 뚫릴 수 있다. 믿을 수 없는 PR은 내 인증 정보가 없는 컨테이너에서 읽기 전용 GitHub 토큰으로 리뷰한다.

Claude Code에서는 `~/.claude/settings.json`으로 흔한 시크릿 경로를 막을 수도 있다.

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

스크립트나 테스트가 그 파일을 직접 여는 것까지는 막지 못한다.

## 라이선스

[MIT](LICENSE). 일부 문장과 아이디어는 다른 오픈소스 스킬에서 가져왔다. 출처와 라이선스는 [THIRD_PARTY_NOTICES.md](skills/full-review/THIRD_PARTY_NOTICES.md)에 있다.
