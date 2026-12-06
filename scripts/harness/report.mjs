#!/usr/bin/env node
// 하네스 기록 요약: docs/harness/events.jsonl
//   node scripts/harness/report.mjs

import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './check.mjs';

const FILE = path.join(ROOT, 'docs', 'harness', 'events.jsonl');
const SOURCE_LABEL = { hook: '파일 수정 직후 (Hook)', stop: '작업 종료 시 (Stop 게이트)' };

if (!fs.existsSync(FILE)) {
  console.log('아직 기록이 없습니다. (하네스가 위반을 잡으면 docs/harness/events.jsonl에 쌓입니다)');
  process.exit(0);
}

const events = fs.readFileSync(FILE, 'utf8').split(/\r?\n/).filter(Boolean).flatMap((l) => {
  try { return [JSON.parse(l)]; } catch { return []; }
});

const count = (key) => events.reduce((m, e) => m.set(e[key], (m.get(e[key]) ?? 0) + 1), new Map());
const days = [...new Set(events.map((e) => e.ts.slice(0, 10)))].sort();

console.log(`하네스가 잡아낸 위반: 총 ${events.length}건 (${days[0]} ~ ${days.at(-1)}, ${days.length}일)\n`);
console.log('규칙별');
for (const [k, n] of [...count('rule')].sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(3)} ${n}건`);
console.log('\n잡힌 시점');
for (const [k, n] of count('source')) console.log(`  ${SOURCE_LABEL[k] ?? k}: ${n}건`);
console.log('\n자주 걸린 파일 (상위 5)');
for (const [k, n] of [...count('file')].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`  ${k}: ${n}건`);
