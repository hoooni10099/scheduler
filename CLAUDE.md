# CLAUDE.md

이 저장소에서 작업할 때 참고할 내용. 전체 제품 요구사항은 [docs/PRD.md](docs/PRD.md) 참고.

## 폴더 구조

```
new_job/
├── docs/PRD.md          # 제품 요구사항 문서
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
npm run dev          # web 개발 서버 (http://localhost:5174)
npm run emulators    # Firebase Auth+Firestore 에뮬레이터 (Java 필요)
npm run lint         # 각 워크스페이스 lint (web: oxlint)
npm test             # 각 워크스페이스 테스트 (shared: Vitest, web: Vitest+Testing Library)
npm run build        # shared 타입체크 + web 빌드
```

Firestore 보안 규칙 테스트는 에뮬레이터가 필요해 별도 명령으로 분리했다:

```bash
cd web && npm run test:rules   # firebase emulators:exec로 Firestore 에뮬레이터를 띄우고 실행
```

## KST 규칙

- "오늘"과 날짜 차이 계산은 전부 `shared/src/time.ts`를 거친다. 브라우저의 로컬 타임존에 의존하는 `new Date()`/`Date#getDate()` 등을 날짜 판단에 직접 쓰지 않는다.
- Firestore 타임스탬프(순간)를 KST 달력 날짜 문자열로 바꿀 때는 `toKSTDateString`/`todayKST` (date-fns-tz `formatInTimeZone` 사용, 호스트 타임존 무관).
- 폼에 입력된 "YYYY-MM-DD" + "HH:mm"을 KST 기준 순간(Date)으로 바꿀 때는 `kstWallTimeToInstant`.
- 날짜 문자열끼리의 덧셈/뺄셈(준비 할 일 마감일 역산, 주 경계 등)은 `addDaysToDateString`/`diffInDays`처럼 UTC epoch-day 정수 연산만 쓴다. 날짜만 다루는 계산에 실제 타임존 변환이 끼어들 이유가 없고, 끼어들면 자정 경계에서 깨지기 쉽다.

## shared/ 원칙

- `shared/`는 React·Firebase를 **import하지 않는다**. 순수 TypeScript + `date-fns`/`date-fns-tz`만 의존한다. 다음 단계의 `functions/`(Node.js)에서도 그대로 재사용하기 위함이다.
- `shared/` 각 모듈은 자기 완결적인 계산/조립 함수만 내보낸다 (Firestore 조회, React state 등은 `web/src/data`·`web/src/hooks`의 몫).
- `shared/`를 고치면 반드시 같은 커밋에서 해당 `*.test.ts`도 갱신한다. 날짜 경계(자정, 월말, 연말, 요일)는 특히 회귀가 쉬우므로 테스트 없이 로직만 바꾸지 않는다.

## 기타

- `web/src/data/*Repo.ts`가 유일한 Firestore 접근 경로다. 컴포넌트·훅에서 `firebase/firestore`를 직접 import하지 않는다.
- 일정↔준비 할 일처럼 여러 컬렉션에 걸친 조작(`PREP-03/04`)은 `web/src/data/prepSync.ts`에 모은다.
