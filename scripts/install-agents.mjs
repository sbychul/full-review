#!/usr/bin/env node
// reviewer 에이전트를 Claude Code와 Antigravity에 설치하거나 갱신한다
import fs from 'node:fs';
import os from 'node:os';
import { installAgents } from './lib/install.mjs';

const LABEL = {
  created: 'installed',
  updated: 'updated (previous file kept as reviewer.md.bak)',
  unchanged: 'already up to date',
  skipped: 'not found on this computer, skipped',
};

const source = fs.readFileSync(new URL('../agents/reviewer.md', import.meta.url), 'utf8');
for (const { tool, status, dest } of installAgents(source, os.homedir())) {
  console.log(`${tool}: ${LABEL[status]}${dest ? `\n  ${dest}` : ''}`);
}
