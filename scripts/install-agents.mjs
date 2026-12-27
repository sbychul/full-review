#!/usr/bin/env node
// reviewer 에이전트를 Claude Code와 Antigravity에 설치하거나 갱신한다
import fs from 'node:fs';
import os from 'node:os';
import { installAgents } from './lib/install.mjs';

const LABEL = {
  created: '새로 설치함',
  updated: '갱신함 (이전 파일은 reviewer.md.bak)',
  unchanged: '이미 최신',
  skipped: '설치된 흔적이 없어서 건너뜀',
};

const source = fs.readFileSync(new URL('../agents/reviewer.md', import.meta.url), 'utf8');
for (const { tool, status, dest } of installAgents(source, os.homedir())) {
  console.log(`${tool}: ${LABEL[status]}${dest ? `\n  ${dest}` : ''}`);
}
