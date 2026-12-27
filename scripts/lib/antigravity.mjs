// Claude 도구 이름 -> Antigravity 도구 이름
const TOOL_MAP = {
  Read: ['read_file'],
  Glob: ['read_file'],
  Grep: ['read_file'],
  Bash: ['run_command', 'manage_task'],
};

// 본문의 Claude 전용 표현 -> Antigravity 표현
const BODY_RULES = [
  ['(Grep for them)', '(search with `git grep` through `run_command`)'],
  ['Bash is for', '`run_command` is for'],
  ['a fresh dir from `mktemp -d`', 'a fresh temp dir (`mktemp -d`, or a new folder under `$env:TEMP` in PowerShell)'],
];

// frontmatter에서 한 필드를 여러 줄 값까지 그대로 꺼낸다
function field(head, key) {
  const match = head.match(new RegExp(`^${key}:.*(?:\\n[ \\t]+.*)*`, 'm'));
  if (!match) throw new Error(`Missing "${key}" in frontmatter`);
  return match[0];
}

// Claude 에이전트 문서를 Antigravity 형식으로 바꾼다
export function toAntigravity(source) {
  const parts = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!parts) throw new Error('Frontmatter not found');
  const [, head, body] = parts;

  const claudeTools = field(head, 'tools').replace('tools:', '').split(',').map((t) => t.trim());
  const tools = new Set();
  for (const tool of claudeTools) {
    // 모르는 도구 이름을 넣으면 Antigravity 에이전트가 멈출 수 있어서 여기서 막는다
    if (!TOOL_MAP[tool]) throw new Error(`No Antigravity equivalent for tool: ${tool}`);
    TOOL_MAP[tool].forEach((t) => tools.add(t));
  }
  tools.add('send_message');

  const newBody = BODY_RULES.reduce((text, [from, to]) => text.replaceAll(from, to), body);
  const leftover = newBody.match(/\b(Bash|Grep|Glob|AskUserQuestion)\b/);
  if (leftover) throw new Error(`Claude-only term left in the text: ${leftover[0]}`);

  const newHead = [
    field(head, 'name'),
    field(head, 'description'),
    'mainAgent: false',
    'subagent: true',
    'tools:',
    ...[...tools].map((t) => `  - ${t}`),
  ];
  return `---\n${newHead.join('\n')}\n---\n${newBody}`;
}
