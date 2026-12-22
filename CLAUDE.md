# CLAUDE.md

이 저장소에서 작업할 때 참고할 내용. 전체 제품 요구사항은 [docs/PRD.md](docs/PRD.md) 참고.

## 폴더 구조

```
new_job/
├── docs/PRD.md          # 제품 요구사항 문서
├── docs/golden-rules.md # 코드 규칙 (R1~R7, T) — 규칙의 원문은 여기 한 곳
├── docs/harness/        # 하네스 설명·기록 (README.md, log.md, events.jsonl)
├── scripts/harness/     # 규칙 검사기, 작업 종료 게이트, 기록 요약
├── shared/              # UI·Firebase에 의존하지 않는 순수 TypeScript
│   └── src/
│       ├── types.ts       # Event/Todo/Routine/Settings 등 공용 도메인 타입
│       ├── time.ts        # KST 고정 날짜 계산 (오늘, 날짜 차이, KST→Date 변환)
│       ├── dday.ts        # D-day 배지 단계 계산 (3.2)
│       ├── prep.ts        # 역산 준비 할 일 마감일 계산 (3.6)
│       ├── streak.ts      # 루틴 연속 기록 계산 (3.8)
│       └── briefing.ts    # 카카오톡 브리핑/주간 미리보기 문구 조립 (6장) — 다음 단계(functions/)에서도 재사용
└── web/                  # Vite + React 18 + TypeScript(strict) + Tailwind
    ├── firebase.json, .firebaserc, firestore.rules  # Firestore 에뮬레이터/보안 규칙
    └── src/
        ├── firebase.ts     # Auth/Firestore 초기화, 개발 모드에서 에뮬레이터 자동 연결
        ├── data/           # Firestore 읽기·쓰기는 전부 여기로만 (컴포넌트에서 직접 호출 금지)
        ├── context/        # AuthProvider, DataProvider(이벤트·할 일·루틴·설정 구독), CategoryFilterProvider
        ├── hooks/          # useEvents/useTodos/useRoutines/useSettings — context + shared 로직 조합
        ├── components/     # layout/ calendar/ event/ todo/ routine/ common/ auth/
        └── pages/          # MainScreen, WeeklyPreviewScreen, RoutineManagerScreen, SettingsScreen
```

다음 단계(프롬프트 2)에서 `functions/`를 추가해 카카오톡 발송과 Cloud Functions를 붙인다. `shared/`의 `time.ts`·`dday.ts`·`streak.ts`·`briefing.ts`는 그때 `functions/`에서도 그대로 가져다 쓴다.

## 실행 명령

루트에서 (npm workspaces: `shared`, `web`):

```bash
npm install          # 루트에서 한 번
npm run start        # 에뮬레이터+개발 서버를 터미널 1개에서 같이 (concurrently). Ctrl+C 한 번으로 둘 다 종료
npm run dev          # web 개발 서버만 (http://localhost:5174)
npm run emulators    # Firebase Auth+Firestore 에뮬레이터만 (Java 필요). 데이터는 web/.emulator-data/에
                      # 자동 저장·복원된다 — Ctrl+C로 종료해야 저장되고, 창을 그냥 닫으면 안 저장됨
npm run lint         # 각 워크스페이스 lint (web: oxlint)
npm test             # 각 워크스페이스 테스트 (shared: Vitest, web: Vitest+Testing Library)
npm run build        # shared 타입체크 + web 빌드
```

Firestore 보안 규칙 테스트는 에뮬레이터가 필요해 별도 명령으로 분리했다:

```bash
cd web && npm run test:rules   # firebase emulators:exec로 Firestore 에뮬레이터를 띄우고 실행
```

## 규칙과 하네스

코드 규칙(KST 날짜 처리, shared/ 순수성, Firestore 접근 경로 등)은 [docs/golden-rules.md](docs/golden-rules.md)에 ID(R1~R7, T)로 정리돼 있다. 코드를 쓰기 전에 읽는다.

- 파일을 고칠 때마다 Hook이 그 파일을 검사한다. `[하네스 Rx]` 메시지가 오면 메시지의 "고치는 법"대로 바로 고친다.
- 작업을 끝내려 하면 Stop Hook이 전체 검사 + R5 + `npm test`를 돌린다. 실패하면 고친 뒤 다시 끝낸다. 테스트를 지우거나 skip해서 통과시키지 않는다.
- 기능 하나를 끝내면 `reviewer` 서브에이전트에게 리뷰를 맡기고, "차단" 항목은 고친다.
- 리뷰에서 같은 지적이 반복되면 golden-rules.md에 규칙으로 추가하고, 가능하면 `scripts/harness/check.mjs`에 검사도 같은 커밋에서 추가한다. 의미 있는 사례는 [docs/harness/log.md](docs/harness/log.md)에 한 줄 남긴다.
- 수동 확인: `npm run verify` (check + lint + test), 기록 요약: `npm run harness:report`

하네스 구조와 설계 이유는 [docs/harness/README.md](docs/harness/README.md) 참고.
