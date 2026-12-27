import fs from 'node:fs';
import path from 'node:path';
import { toAntigravity } from './antigravity.mjs';

// 내용이 다를 때만 쓰고, 기존 파일은 .bak으로 남긴다
function writeAgent(dest, text) {
  const old = fs.existsSync(dest) ? fs.readFileSync(dest, 'utf8').replace(/\r\n/g, '\n') : null;
  if (old === text) return 'unchanged';
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (old !== null) fs.copyFileSync(dest, `${dest}.bak`);
  fs.writeFileSync(dest, text);
  return old === null ? 'created' : 'updated';
}

// 홈 폴더에 있는 도구(Claude Code, Antigravity)에 reviewer를 설치한다
export function installAgents(source, home) {
  const text = source.replace(/\r\n/g, '\n');
  const targets = [
    { tool: 'Claude Code', root: '.claude', dir: '.claude/agents', convert: (t) => t },
    { tool: 'Antigravity', root: '.gemini', dir: '.gemini/config/agents', convert: toAntigravity },
  ];
  return targets.map(({ tool, root, dir, convert }) => {
    if (!fs.existsSync(path.join(home, root))) return { tool, status: 'skipped' };
    const dest = path.join(home, dir, 'reviewer.md');
    return { tool, dest, status: writeAgent(dest, convert(text)) };
  });
}
