# 스케줄 관리 웹앱

바이브 코딩(AI와의 대화만으로 기획·구현·배포)으로 만든, 구글 캘린더 스타일의 일정 관리 + D-day 강조 + To-do + 루틴(연속 기록) 웹앱. 자세한 요구사항은 [docs/PRD.md](docs/PRD.md), PRD 범위 밖 추가 기능과 버그 수정 기록은 [CHANGELOG.md](CHANGELOG.md) 참고.

**실제 서비스**: https://scheduler-a2c56.web.app

카카오톡 아침 알림과 Cloud Functions(서버 발송)는 다음 단계에서 추가한다. 이번 범위는 프론트엔드와 Firestore 데이터 계층까지다.

<p align="center">
  <img src="docs/screenshots/main-calendar.jpg" width="48%" alt="월 뷰: D-day 배지, 카테고리별 색상, 할 일/루틴 패널" />
  <img src="docs/screenshots/week-view.jpg" width="48%" alt="주 뷰: 시간대별 일정과 종일 할 일" />
</p>

*(스크린샷은 실제 개인 데이터가 아닌 샘플 데이터입니다.)*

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

**한 번에 띄우기** (터미널 1개만 쓰면 됨):

```bash
npm run start
```

에뮬레이터(Auth+Firestore)와 웹 개발 서버를 한 터미널에서 같이 띄운다. `http://localhost:5174`에서 앱, `http://127.0.0.1:4000`에서 에뮬레이터 UI 확인 가능. 끝낼 때는 그 터미널에서 **`Ctrl+C` 한 번**이면 둘 다 종료되고, 그 시점 데이터(로그인 계정·일정·할 일·루틴)가 `web/.emulator-data/`에 저장된다. 다음에 `npm run start`로 다시 켜면 그대로 돌아온다. (창을 그냥 닫아버리면 저장 안 됨 — 꼭 그 터미널 안에서 `Ctrl+C`.)

**따로 띄우고 싶을 때** (예: 에뮬레이터는 켜둔 채 개발 서버만 재시작하고 싶을 때):

1. 터미널 1:

   ```bash
   npm run emulators
   ```

   `web/src/firebase.ts`가 개발 모드에서 자동으로 이 에뮬레이터에 연결한다. 데이터 저장 방식은 위와 동일 — `Ctrl+C`로 종료.

2. 터미널 2:

   ```bash
   npm run dev
   ```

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

## 배포 (실제 웹사이트)

로컬 에뮬레이터 대신 실제 Firebase 프로젝트(`scheduler-a2c56`)에 배포돼 있다 — 터미널 없이 아래 주소로 바로 접속해서 쓸 수 있다:

**https://scheduler-a2c56.web.app**

코드를 바꾼 뒤 다시 배포하려면:

```bash
npm run build           # web/dist 새로 생성
cd web && npx firebase deploy --only hosting   # dist를 Hosting에 업로드
```

Firestore 보안 규칙(`web/firestore.rules`)을 바꿨으면 `--only firestore:rules,hosting`으로 같이 올린다. 처음 배포하는 기기라면 `npx firebase login`으로 한 번 로그인해야 한다 (브라우저로 구글 계정 인증). 실제 프로젝트 설정값은 `web/.env.local`에 있다 (git에는 안 올라감 — 새 기기에서 배포하려면 Firebase 콘솔 > 프로젝트 설정 > 내 앱에서 값을 다시 복사해 채운다).

**배포했는데 반영이 안 보일 때**:
1. 강력 새로고침 (Windows/Linux `Ctrl+Shift+R`, Mac `Cmd+Shift+R`) — 브라우저가 이전 버전을 캐시하고 있는 경우가 대부분
2. 그래도 안 되면 `npx firebase deploy --only hosting` 출력에 에러 없이 끝났는지 확인
3. 브라우저 개발자 도구 콘솔에 에러가 있는지 확인

## 업데이트 및 유지보수

**평소 쓸 때**: 할 것 없음. https://scheduler-a2c56.web.app 접속해서 쓰면 Firestore가 알아서 저장한다.

**기능 추가/버그 수정**:
1. 로컬 에뮬레이터(`npm run start`)로 테스트 — 실서버 데이터는 건드리지 않는다
2. `npm run verify` 통과 확인 → 커밋
3. 위 "배포" 섹션의 명령으로 재배포

**가끔 확인할 것**:
- Firestore 보안 규칙을 고치면 `firestore:rules`도 같이 배포 (위 참고)
- [사용량](https://console.firebase.google.com/project/scheduler-a2c56/usage) — Spark(무료) 플랜 한도 내인지. 개인 사용 규모로는 거의 넘지 않는다
- 백업: 무료 플랜이라 자동 예약 백업은 지원되지 않고, 실수로 지운 데이터는 복구가 안 된다

**다음 단계로 남겨둔 것** (PRD 범위 밖):
- 카카오톡 아침 알림 / Cloud Functions (`functions/`) — 필요해지면 이어서 작업
- 커스텀 도메인 연결 — 도메인만 구매하면 Firebase Hosting에 무료로 연결 가능

## 라이선스

[MIT](LICENSE)
