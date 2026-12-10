# 스케줄 관리 웹앱

구글 캘린더 스타일의 일정 관리 + D-day 강조 + To-do + 루틴(연속 기록) 웹앱. 자세한 요구사항은 [docs/PRD.md](docs/PRD.md) 참고.

카카오톡 아침 알림과 Cloud Functions(서버 발송)는 다음 단계에서 추가한다. 이번 범위는 프론트엔드와 Firestore 데이터 계층까지다.

## 요구 사항

- Node.js 20 이상
- Java 11 이상 (Firestore 에뮬레이터 실행용 — 설치 안 돼 있으면 `npm run dev`는 되지만 `npm run emulators`/`npm run test:rules`는 안 된다)
- (선택) Firebase CLI는 devDependency로 설치돼 있어 전역 설치가 필요 없다

## 설치

```bash
npm install
```

루트가 npm workspaces(`shared`, `web`)라 한 번만 실행하면 된다.

## 개발 서버 실행

1. Firebase 에뮬레이터(Auth + Firestore)를 먼저 띄운다:

   ```bash
   npm run emulators
   ```

   `http://127.0.0.1:4000`에서 에뮬레이터 UI 확인 가능. `web/src/firebase.ts`가 개발 모드에서 자동으로 이 에뮬레이터에 연결한다.

   에뮬레이터 데이터는 `web/.emulator-data/`에 자동 저장·복원된다 (로그인 계정, 일정, 할 일, 루틴 전부 포함). **터미널에서 `Ctrl+C`로 종료해야** 그 시점 데이터가 저장되고, 다음 `npm run emulators` 때 그대로 돌아온다 — 터미널 창을 그냥 닫아버리면 그 사이 작업은 저장되지 않는다.

2. 다른 터미널에서 웹 개발 서버를 띄운다:

   ```bash
   npm run dev
   ```

   `http://localhost:5174`에서 확인.

Google 로그인은 에뮬레이터의 가짜 로그인 화면(Auth Emulator IDP widget)에서 테스트 계정을 추가해 진행하면 된다. 실제 Firebase 프로젝트에 연결하려면 `web/.env.example`을 `web/.env.local`로 복사해 Firebase 콘솔의 웹 앱 설정값을 채우고, `VITE_USE_FIREBASE_EMULATORS=false`로 바꾼다.

## 테스트

```bash
npm test              # shared(Vitest) + web(Vitest + Testing Library) 유닛 테스트
cd web && npm run test:rules   # Firestore 보안 규칙 테스트 (에뮬레이터 자동 실행, Java 필요)
```

## 빌드

```bash
npm run build          # shared 타입체크 + web 프로덕션 빌드 (web/dist)
```

## Lint

```bash
npm run lint           # web: oxlint
```
