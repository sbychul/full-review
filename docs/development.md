# 개발 문서

## 구조

- `skills/full-review/`: 스킬 본문. `SKILL.md`가 진행 순서, `axes/`가 리뷰 축별 기준이다.
- `agents/reviewer.md`: 리뷰어 에이전트 원본(Claude Code 형식)
- `scripts/install-agents.mjs`: `reviewer` 설치 명령
- `scripts/lib/antigravity.mjs`: Antigravity 형식 변환
- `scripts/lib/install.mjs`: 파일 쓰기와 백업
- `test/`: 변환과 설치 테스트

## 고치는 순서

1. 설치된 폴더가 아니라 이 레포에서 고친다.
2. `npm test`를 통과시킨다.
3. 커밋하고 푸시한다.
4. 각 PC에서 README의 업데이트 명령을 실행한다.

## 지킬 것

- 스킬 파일은 Claude Code와 Antigravity가 함께 쓴다. 한쪽에만 있는 도구 이름에는 다른 쪽 이름도 적는다.
- `reviewer`는 `agents/reviewer.md`만 고친다. Antigravity용은 설치할 때 변환된다.
- `reviewer`에 새 도구나 Claude 전용 표현을 넣으면 `scripts/lib/antigravity.mjs`에 대응도 추가한다. 빠뜨리면 테스트가 실패한다.
- `agents/reviewer.md`와 `skills/full-review/axes/_common.md`에는 겹치는 규칙이 있다. 한쪽을 바꾸면 다른 쪽도 확인한다.
- `README.md`(영어)가 기본이다. 고치면 `README.ko.md`도 같이 고친다.
- `agents/reviewer.md`와 `_common.md`의 `## Safety` 절은 똑같아야 한다. 다르면 테스트가 실패한다. `SKILL.md`의 Safety rules도 같이 맞춘다.
- 외부에서 온 글(PR, 이슈, 댓글 등)을 새로 읽게 만들 때는 필요한 값만 뽑아 읽고, 작성자를 확인한다.
- PR 댓글 작성처럼 외부에 쓰는 기능을 추가한다면 리뷰와 별도 단계로 나눈다. 쓸 내용을 그대로 보여주고 사용자가 승인한 것만 쓴다. 리뷰어에게는 쓰기 권한을 주지 않는다.
