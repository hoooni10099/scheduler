#!/usr/bin/env node
// 작업 종료 게이트 (Claude Code Stop Hook).
// 에이전트가 작업을 끝내려 할 때: 전체 규칙 검사 + R5 + npm test.
// 실패하면 exit 2 → 에이전트가 끝내지 못하고 메시지를 받아 계속 고친다.
// 같은 종료 시도에서 두 번째로 불리면(stop_hook_active) 통과시켜 무한 반복을 막는다.
//
// 수동 실행: node scripts/harness/stop-gate.mjs --manual

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, checkAll, format, logEvents } from './check.mjs';

const manual = process.argv.includes('--manual');

async function readStdin() {
  if (manual) return '{}';
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

function git(args) {
  const r = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean) : null;
}

/** HEAD 대비 바뀐 파일 + 새 파일 (git이 없으면 null) */
function changedFiles() {
  const diff = git(['diff', '--name-only', 'HEAD']);
  const untracked = git(['ls-files', '--others', '--exclude-standard']);
  if (!diff || !untracked) return null;
  return [...new Set([...diff, ...untracked])];
}

function checkR5(changed) {
  const v = [];
  for (const f of changed) {
    if (!/^shared\/src\/.+\.ts$/.test(f) || /\.test\.ts$/.test(f) || /\/(index|types)\.ts$/.test(f)) continue;
    if (!fs.existsSync(path.join(ROOT, f))) continue; // 삭제된 파일
    const t = f.replace(/\.ts$/, '.test.ts');
    if (!changed.includes(t)) v.push({ rule: 'R5', file: f, detail: `${t}는 바뀌지 않음` });
  }
  return v;
}

function runTests() {
  const r = spawnSync('npm', ['test'], { cwd: ROOT, encoding: 'utf8', shell: true, timeout: 170_000 });
  if (r.status === 0) return [];
  const tail = `${r.stdout ?? ''}\n${r.stderr ?? ''}`.trim().split(/\r?\n/).slice(-40).join('\n');
  return [{ rule: 'T', file: 'npm test', detail: r.error ? String(r.error.message) : `exit ${r.status}` , tail }];
}

async function main() {
  let input = {};
  try { input = JSON.parse((await readStdin()) || '{}'); } catch { /* 무시 */ }
  if (input.stop_hook_active) process.exit(0);

  const changed = changedFiles();
  const codeChanged = changed === null || changed.some((f) => /^(shared|web)\/src\//.test(f));
  if (!codeChanged) {
    if (manual) console.log('코드 변경 없음 — 게이트 통과');
    process.exit(0);
  }

  const violations = [...checkAll(), ...(changed ? checkR5(changed) : [])];
  const testFail = runTests();
  const all = [...violations, ...testFail];

  if (!all.length) {
    if (manual) console.log('게이트 통과: 규칙 검사 + R5 + npm test');
    process.exit(0);
  }

  if (!manual) logEvents(all, 'stop'); // 에이전트 작업 중 잡힌 것만 기록
  let msg = format(all);
  if (testFail.length) msg += `--- npm test 출력 (마지막 40줄) ---\n${testFail[0].tail}\n`;
  msg += '\n작업을 끝내기 전에 위 항목을 해결하세요.\n';
  process.stderr.write(msg);
  process.exit(manual ? 1 : 2);
}

main();
