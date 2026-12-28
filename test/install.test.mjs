import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { toAntigravity } from '../scripts/lib/antigravity.mjs';
import { installAgents } from '../scripts/lib/install.mjs';

const source = fs.readFileSync(new URL('../agents/reviewer.md', import.meta.url), 'utf8');

const common = fs.readFileSync(new URL('../skills/full-review/axes/_common.md', import.meta.url), 'utf8');

// 테스트마다 쓰고 버릴 홈 폴더를 만든다
function tempHome(t, ...dirs) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'full-review-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  dirs.forEach((d) => fs.mkdirSync(path.join(home, d)));
  return home;
}

test('Antigravity 도구 이름으로 바꾸고 Claude 이름은 남기지 않는다', () => {
  const out = toAntigravity(source);
  assert.match(out, /tools:\n {2}- read_file\n {2}- run_command\n {2}- manage_task\n {2}- send_message\n---/);
  assert.doesNotMatch(out, /\b(Bash|Grep|Glob)\b/);
  assert.match(out, /name: reviewer/);
});

test('CRLF 원본도 같은 결과가 나온다', () => {
  const lf = source.replace(/\r\n/g, '\n');
  assert.equal(toAntigravity(lf.replace(/\n/g, '\r\n')), toAntigravity(lf));
});

test('모르는 도구가 있으면 설치하지 않고 멈춘다', () => {
  assert.throws(() => toAntigravity('---\nname: a\ndescription: b\ntools: Magic\n---\n'), /Magic/);
});

test('있는 도구에만 설치하고, 다시 돌리면 그대로 둔다', (t) => {
  const home = tempHome(t, '.claude');
  assert.deepEqual(installAgents(source, home).map((r) => r.status), ['created', 'skipped']);
  assert.deepEqual(installAgents(source, home).map((r) => r.status), ['unchanged', 'skipped']);
  assert.equal(fs.existsSync(path.join(home, '.gemini')), false);
});

test('다른 내용이 있으면 백업하고 갱신한다', (t) => {
  const home = tempHome(t, '.claude', '.gemini');
  installAgents(source, home);
  const file = path.join(home, '.claude/agents/reviewer.md');
  fs.writeFileSync(file, 'mine');
  assert.deepEqual(installAgents(source, home).map((r) => r.status), ['updated', 'unchanged']);
  assert.equal(fs.readFileSync(`${file}.bak`, 'utf8'), 'mine');
});

test('설치된 파일에 출처와 라이선스 고지가 남는다', (t) => {
  const home = tempHome(t, '.claude', '.gemini');
  for (const { dest } of installAgents(source, home)) {
    const text = fs.readFileSync(dest, 'utf8');
    assert.match(text, /Copyright \(c\) 2026 Julius Brussee/);
    assert.match(text, /Permission is hereby granted/);
  }
});

test('reviewer와 _common.md의 안전 규칙이 같다', () => {
  const safety = (text) => text.replace(/\r\n/g, '\n').match(/^## Safety\n[\s\S]*?(?=^## )/m)?.[0];
  assert.ok(safety(source));
  assert.equal(safety(source), safety(common));
});
