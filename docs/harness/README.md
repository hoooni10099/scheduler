# 하네스 (Harness)

AI 코딩 에이전트(Claude Code)가 이 저장소에서 **규칙을 지키며 스스로 검증하고 끝내도록** 만든 개발 환경.
OpenAI의 [Harness engineering](https://openai.com/index/harness-engineering/)과 Anthropic의 [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)를 참고해 개인 프로젝트 규모로 적용했다.

## 문제

- 규칙을 CLAUDE.md에 글로만 적어 두면 에이전트가 작업 중에 잊거나 어긴다. 특히 KST 날짜 처리, Firestore 접근 경로처럼 **어겨도 당장은 잘 돌아가는** 규칙이 그렇다.
- 사람이 매번 diff를 읽고 규칙 위반을 찾는 건 오래 못 간다.

## 설계 원칙

1. **지도, 매뉴얼 아님** — CLAUDE.md는 짧게 두고, 규칙은 `docs/golden-rules.md`에 ID를 붙여 분리한다.
2. **규칙은 기계가 강제** — 판단 가능한 규칙은 스크립트로 검사한다 (R1~R5, R7, T).
3. **가르치는 에러 메시지** — 위반 메시지에 "왜"와 "고치는 법"을 넣어, 에이전트가 읽고 바로 고치게 한다.
4. **끝내기 전 스스로 검증** — 작업 종료 시점에 전체 검사와 테스트를 돌리고, 실패하면 에이전트가 계속 고친다.
5. **기록이 남는다** — 하네스가 잡아낸 위반은 자동으로 `events.jsonl`에 쌓인다.

## 구성

| 파일 | 역할 |
|------|------|
| `CLAUDE.md` | 저장소 지도 (구조·명령어·규칙 문서 링크) |
| `docs/golden-rules.md` | 규칙 원문, ID, 고치는 법 |
| `scripts/harness/check.mjs` | 규칙 검사기 (의존성 없는 Node 스크립트) |
| `scripts/harness/stop-gate.mjs` | 작업 종료 게이트: 전체 검사 + R5 + 테스트 |
| `scripts/harness/report.mjs` | 기록 요약 (`npm run harness:report`) |
| `.claude/settings.json` | Hooks: 파일 수정 시 검사, 작업 종료 시 게이트 |
| `.claude/agents/reviewer.md` | 기계로 못 잡는 규칙(R6, PRD 정합성)을 보는 리뷰 에이전트 |
| `docs/harness/events.jsonl` | 자동 기록 (규칙, 파일, 시점) |
| `docs/harness/log.md` | 사람이 남기는 주요 사례·규칙 승격 기록 |

## 동작 흐름

```
에이전트가 파일 수정
   └─ PostToolUse Hook → check.mjs --hook (그 파일만 검사)
        └─ 위반 시: 메시지를 에이전트에게 돌려줌 → 에이전트가 고침
에이전트가 작업을 끝내려 함
   └─ Stop Hook → stop-gate.mjs
        ├─ 코드 변경이 없으면 통과
        ├─ 전체 규칙 검사 + R5(shared 변경 시 테스트 갱신) + npm test
        └─ 실패 시: 에이전트가 끝내지 못하고 계속 고침 (무한 반복 방지: 두 번째 종료는 통과)
기능 단위 완료
   └─ reviewer 서브에이전트 → 차단/권고 목록 → 반복되는 지적은 규칙으로 승격
```

## 설치 (처음 한 번)

Hook 설정과 리뷰 에이전트는 `scripts/harness/install/`에 들어 있다. 저장소 루트에서 `.claude/`로 복사한 뒤 Claude Code를 다시 시작한다.

```powershell
Copy-Item scripts\harness\install\settings.json .claude\settings.json
New-Item -ItemType Directory -Force .claude\agents | Out-Null
Copy-Item scripts\harness\install\agents\reviewer.md .claude\agents\
```

Claude Code에서 `/hooks`를 입력하면 PostToolUse·Stop Hook이 등록됐는지 확인할 수 있다.

## 직접 실행

```bash
npm run check            # 전체 규칙 검사
npm run verify           # check + lint + test
npm run harness:report   # 하네스가 잡아낸 위반 요약
```

## 한계

- R3(날짜) 검사는 패턴 기반이라, 날짜 판단이 아닌 정당한 `new Date()`도 걸릴 수 있다. 이때는 `// harness-allow: R3 <이유>`로 예외를 명시한다.
- Hook은 Claude Code 안에서만 동작한다. 사람이 직접 고칠 때는 `npm run verify`를 수동으로 돌려야 한다 (다음 단계: git pre-commit 또는 GitHub Actions).
