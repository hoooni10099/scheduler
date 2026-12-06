#!/usr/bin/env node
// 하네스 규칙 검사기. 규칙 원문: docs/golden-rules.md
//
//   node scripts/harness/check.mjs          전체 검사 (위반 시 exit 1)
//   node scripts/harness/check.mjs --hook   Claude Code PostToolUse Hook용 (stdin JSON, 위반 시 exit 2)
//
// 외부 의존성 없이 Node 내장 모듈만 쓴다.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const EVENTS_FILE = path.join(ROOT, 'docs', 'harness', 'events.jsonl');
const MAX_LINES = 300;
const SCAN_DIRS = ['shared/src', 'web/src'];
const SOURCE_EXT = /\.(ts|tsx)$/;

const RULE_DOC = 'docs/golden-rules.md';

const MESSAGES = {
  R1: {
    what: 'shared/에서 React·Firebase·web/ 코드를 import했습니다.',
    why: 'shared/는 다음 단계의 functions/(Node.js)에서도 그대로 재사용해야 하는 순수 TypeScript 계층입니다.',
    fix: '계산 로직만 shared/에 남기고, React/Firebase가 필요한 부분은 web/src/hooks 또는 web/src/data로 옮기세요.',
  },
  R2: {
    what: 'web/src/data/ 밖에서 Firestore를 직접 import했습니다.',
    why: 'Firestore 접근 경로를 web/src/data/*Repo.ts 하나로 모아야 변환·보안 로직이 한곳에서 관리됩니다.',
    fix: 'web/src/data/에 함수를 추가하거나 기존 Repo 함수를 쓰고, 컴포넌트는 hooks/useXxx를 통해 호출하세요.',
  },
  R3: {
    what: '브라우저 로컬 타임존에 의존하는 Date 사용이 있습니다.',
    why: '사용자 기기 타임존과 상관없이 KST 기준으로 날짜를 판단해야 자정·월말 경계에서 깨지지 않습니다.',
    fix: 'shared/src/time.ts의 todayKST / toKSTDateString / kstWallTimeToInstant / addDaysToDateString / diffInDays를 쓰세요. 날짜 판단이 아닌 정당한 사용이면 해당 줄에 "// harness-allow: R3 <이유>"를 붙이세요.',
  },
  R4: {
    what: 'shared/src 모듈에 짝이 되는 테스트 파일이 없습니다.',
    why: 'shared/의 날짜 계산은 회귀가 쉬워 모듈마다 테스트가 있어야 합니다.',
    fix: '같은 폴더에 <모듈명>.test.ts를 만들고 자정·월말·연말·요일 경계 케이스를 넣으세요.',
  },
  R5: {
    what: 'shared/ 모듈을 고쳤는데 해당 테스트 파일은 바뀌지 않았습니다.',
    why: '테스트 없이 shared/ 로직만 바꾸면 날짜 경계 회귀를 놓칩니다.',
    fix: '바뀐 동작을 검증하는 케이스를 같은 이름의 .test.ts에 추가하세요.',
  },
  R7: {
    what: `파일이 ${MAX_LINES}줄을 넘었습니다.`,
    why: '긴 파일은 에이전트와 사람 모두 맥락을 놓치기 쉽습니다.',
    fix: '하위 컴포넌트, 훅, 순수 함수로 나누세요.',
  },
  T: {
    what: 'npm test가 실패했습니다.',
    why: '코드를 바꾼 작업은 테스트가 통과해야 끝난 것입니다.',
    fix: '아래 실패 출력을 보고 코드 또는 테스트를 고치세요. 테스트를 지우거나 skip해서 통과시키지 마세요.',
  },
};

const toPosix = (p) => p.split(path.sep).join('/');
const isTest = (rel) => /\.test\.(ts|tsx)$/.test(rel);
const allowed = (line, rule) => new RegExp(`harness-allow:\\s*${rule}\\b`).test(line);

/** 저장소 기준 상대 경로(posix)로 변환. 저장소 밖이면 null */
export function toRel(file) {
  const abs = path.isAbsolute(file) ? file : path.join(ROOT, file);
  const rel = toPosix(path.relative(ROOT, abs));
  return rel.startsWith('..') ? null : rel;
}

function inScope(rel) {
  return rel && SOURCE_EXT.test(rel) && SCAN_DIRS.some((d) => rel.startsWith(d + '/'));
}

function listSources() {
  const out = [];
  const walk = (dir) => {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) return;
    for (const ent of fs.readdirSync(abs, { withFileTypes: true })) {
      const rel = `${dir}/${ent.name}`;
      if (ent.isDirectory()) {
        if (ent.name !== 'node_modules' && ent.name !== 'dist') walk(rel);
      } else if (SOURCE_EXT.test(ent.name)) out.push(rel);
    }
  };
  SCAN_DIRS.forEach(walk);
  return out;
}

const IMPORT_RE = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g;
const R1_PKG = /^(react|react-dom|react-router-dom|firebase|@firebase)(\/|$)/;
const R2_PKG = /^(firebase\/firestore|@firebase\/firestore)(\/|$)/;
const R3_RE = /\.(getDate|getDay|getMonth|getFullYear|getHours|setDate|setHours)\s*\(|toLocaleDateString|new\s+Date\s*\(\s*\)/;

/** 파일 하나 검사 → 위반 목록 */
export function checkFile(rel) {
  if (!inScope(rel)) return [];
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return [];
  const lines = fs.readFileSync(abs, 'utf8').split(/\r?\n/);
  const v = [];
  const test = isTest(rel);

  lines.forEach((line, i) => {
    const at = { file: rel, line: i + 1 };
    for (const m of line.matchAll(IMPORT_RE)) {
      const spec = m[1];
      // R1: shared/ 순수성
      if (rel.startsWith('shared/') && !allowed(line, 'R1')) {
        if (R1_PKG.test(spec) || /(^|\/)web\//.test(spec)) v.push({ rule: 'R1', ...at, detail: `import '${spec}'` });
      }
      // R2: Firestore 접근 경로
      if (
        rel.startsWith('web/src/') && !test && R2_PKG.test(spec) &&
        !rel.startsWith('web/src/data/') && rel !== 'web/src/firebase.ts' && !allowed(line, 'R2')
      ) v.push({ rule: 'R2', ...at, detail: `import '${spec}'` });
    }
    // R3: KST 날짜 규칙
    if (!test && rel !== 'shared/src/time.ts' && !allowed(line, 'R3')) {
      const code = line.replace(/\/\/.*$/, '');
      const m = code.match(R3_RE);
      if (m) v.push({ rule: 'R3', ...at, detail: m[0].trim() });
    }
  });

  // R4: shared 모듈 테스트 존재
  if (/^shared\/src\/.+\.ts$/.test(rel) && !test && !/\/(index|types)\.ts$/.test(rel)) {
    const t = rel.replace(/\.ts$/, '.test.ts');
    if (!fs.existsSync(path.join(ROOT, t))) v.push({ rule: 'R4', file: rel, detail: `${t} 없음` });
  }
  // R7: 파일 크기
  if (!test && lines.length > MAX_LINES) v.push({ rule: 'R7', file: rel, detail: `${lines.length}줄` });

  return v;
}

export function checkAll() {
  return listSources().flatMap(checkFile);
}

export function format(violations) {
  const byRule = new Map();
  for (const x of violations) {
    if (!byRule.has(x.rule)) byRule.set(x.rule, []);
    byRule.get(x.rule).push(x);
  }
  const out = [];
  for (const [rule, list] of byRule) {
    const m = MESSAGES[rule];
    out.push(`[하네스 ${rule}] ${m.what}`);
    for (const x of list) out.push(`  - ${x.file}${x.line ? `:${x.line}` : ''}${x.detail ? `  — ${x.detail}` : ''}`);
    out.push(`  왜: ${m.why}`);
    out.push(`  고치는 법: ${m.fix}`);
    out.push(`  규칙 원문: ${RULE_DOC} 의 ${rule} 항목`);
    out.push('');
  }
  return out.join('\n');
}

/** 위반 기록을 docs/harness/events.jsonl에 추가 (실패해도 검사 결과에는 영향 없음) */
export function logEvents(violations, source) {
  if (!violations.length) return;
  try {
    fs.mkdirSync(path.dirname(EVENTS_FILE), { recursive: true });
    const ts = new Date().toISOString(); // harness-allow: R3 기록용 타임스탬프
    const lines = violations.map((x) =>
      JSON.stringify({ ts, source, rule: x.rule, file: x.file, ...(x.line ? { line: x.line } : {}) }),
    );
    fs.appendFileSync(EVENTS_FILE, lines.join('\n') + '\n');
  } catch {
    /* 기록 실패는 무시 */
  }
}

async function readStdin() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

async function main() {
  if (process.argv.includes('--hook')) {
    let input = {};
    try { input = JSON.parse(await readStdin() || '{}'); } catch { process.exit(0); }
    const file = input?.tool_input?.file_path ?? input?.tool_input?.path;
    const rel = file ? toRel(file) : null;
    if (!rel || !inScope(rel)) process.exit(0);
    const v = checkFile(rel);
    if (!v.length) process.exit(0);
    logEvents(v, 'hook');
    process.stderr.write(format(v) + '방금 수정한 파일에서 규칙 위반이 발견됐습니다. 위 "고치는 법"대로 바로 고치세요.\n');
    process.exit(2);
  }

  const v = checkAll();
  if (!v.length) {
    console.log(`하네스 검사 통과 (${listSources().length}개 파일, 규칙 R1·R2·R3·R4·R7)`);
    return;
  }
  console.error(format(v));
  console.error(`위반 ${v.length}건`);
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
