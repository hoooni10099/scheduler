# Golden Rules

이 저장소의 코드 규칙. 각 규칙에는 ID가 있고, **검사** 열이 `자동`인 규칙은 `scripts/harness/check.mjs`가 기계적으로 검사한다.
위반 메시지에는 규칙 ID와 "고치는 법"이 함께 나오므로, 메시지대로 고치면 된다.

| ID | 규칙 | 검사 |
|----|------|------|
| R1 | `shared/`는 React·Firebase·`web/`을 import하지 않는다 | 자동 (파일 수정 시) |
| R2 | Firestore 접근은 `web/src/data/`에서만 | 자동 (파일 수정 시) |
| R3 | 날짜 판단은 `shared/src/time.ts`를 거친다 (브라우저 로컬 타임존 금지) | 자동 (파일 수정 시) |
| R4 | `shared/src`의 모든 모듈에는 짝이 되는 `*.test.ts`가 있다 | 자동 (파일 수정 시) |
| R5 | `shared/`를 고치면 같은 작업에서 해당 테스트도 갱신한다 | 자동 (작업 종료 시) |
| R6 | 여러 컬렉션에 걸친 조작은 `web/src/data/prepSync.ts`에 모은다 | 리뷰어 에이전트 |
| R7 | 소스 파일은 300줄을 넘기지 않는다 | 자동 (파일 수정 시) |
| T  | 작업을 끝내기 전 `npm test`가 통과해야 한다 | 자동 (작업 종료 시) |

예외가 꼭 필요하면 해당 줄에 `// harness-allow: R3 <이유>`처럼 규칙 ID와 이유를 적는다. 이유 없는 예외는 리뷰에서 차단한다.

---

## R1 — shared/ 순수성

- `shared/`는 React·Firebase를 **import하지 않는다**. 순수 TypeScript + `date-fns`/`date-fns-tz`만 의존한다. 다음 단계의 `functions/`(Node.js)에서도 그대로 재사용하기 위함이다.
- `shared/` 각 모듈은 자기 완결적인 계산/조립 함수만 내보낸다 (Firestore 조회, React state 등은 `web/src/data`·`web/src/hooks`의 몫).

**고치는 법:** 계산 로직만 `shared/`에 남기고, React/Firebase가 필요한 부분은 `web/src/hooks` 또는 `web/src/data`로 옮긴다.

## R2 — Firestore 접근 경로

- `web/src/data/*Repo.ts`가 유일한 Firestore 접근 경로다. 컴포넌트·훅에서 `firebase/firestore`를 직접 import하지 않는다.
- 허용 위치: `web/src/data/**`, `web/src/firebase.ts`(초기화), 테스트 파일.

**고치는 법:** `web/src/data/`에 함수를 추가하거나 기존 Repo 함수를 쓰고, 컴포넌트는 `hooks/useXxx`를 통해 호출한다.

## R3 — KST 날짜 규칙

- "오늘"과 날짜 차이 계산은 전부 `shared/src/time.ts`를 거친다. 브라우저의 로컬 타임존에 의존하는 `new Date()`/`Date#getDate()` 등을 날짜 판단에 직접 쓰지 않는다.
- Firestore 타임스탬프(순간)를 KST 달력 날짜 문자열로 바꿀 때는 `toKSTDateString`/`todayKST` (date-fns-tz `formatInTimeZone` 사용, 호스트 타임존 무관).
- 폼에 입력된 "YYYY-MM-DD" + "HH:mm"을 KST 기준 순간(Date)으로 바꿀 때는 `kstWallTimeToInstant`.
- 날짜 문자열끼리의 덧셈/뺄셈(준비 할 일 마감일 역산, 주 경계 등)은 `addDaysToDateString`/`diffInDays`처럼 UTC epoch-day 정수 연산만 쓴다. 날짜만 다루는 계산에 실제 타임존 변환이 끼어들 이유가 없고, 끼어들면 자정 경계에서 깨지기 쉽다.

검사 대상: `getDate()`·`getDay()`·`getMonth()`·`getFullYear()`·`getHours()`·`setDate()`·`setHours()`·`toLocaleDateString`·`new Date()` (`shared/src/time.ts`와 테스트 파일은 제외).

**고치는 법:** `shared/src/time.ts`의 함수(`todayKST`, `toKSTDateString`, `kstWallTimeToInstant`, `addDaysToDateString`, `diffInDays`)를 쓴다. 필요한 함수가 없으면 `time.ts`에 추가하고 `time.test.ts`에 자정·월말·연말 경계 테스트를 함께 넣는다.

## R4 — shared 모듈 테스트 존재

- `shared/src/X.ts`(`index.ts`, `types.ts` 제외)에는 `shared/src/X.test.ts`가 있어야 한다.

**고치는 법:** 같은 폴더에 `X.test.ts`를 만들고, 날짜 경계(자정, 월말, 연말, 요일) 케이스를 포함한다.

## R5 — shared 변경 시 테스트 갱신

- `shared/`를 고치면 반드시 같은 커밋에서 해당 `*.test.ts`도 갱신한다. 날짜 경계(자정, 월말, 연말, 요일)는 특히 회귀가 쉬우므로 테스트 없이 로직만 바꾸지 않는다.

**고치는 법:** 바뀐 동작을 검증하는 케이스를 `X.test.ts`에 추가한다.

## R6 — 다중 컬렉션 조작

- 일정↔준비 할 일처럼 여러 컬렉션에 걸친 조작(`PREP-03/04`)은 `web/src/data/prepSync.ts`에 모은다.

**검사:** 기계로 판단하기 어려워 `reviewer` 서브에이전트가 확인한다.

## R7 — 파일 크기

- `web/src`, `shared/src`의 소스 파일(테스트 제외)은 300줄을 넘기지 않는다. 길어진 파일은 에이전트도 사람도 맥락을 놓치기 쉽다.

**고치는 법:** 하위 컴포넌트나 훅, 순수 함수로 나눈다.

## T — 테스트 통과

- 코드(`shared/src`, `web/src`)를 바꾼 작업은 끝내기 전에 `npm test`가 통과해야 한다.

---

## 규칙 추가 방법

리뷰에서 같은 지적이 두 번 나오면 규칙으로 승격한다.

1. 이 문서에 새 ID로 규칙·이유·고치는 법을 적는다.
2. 기계로 검사할 수 있으면 `scripts/harness/check.mjs`에 검사를 추가한다 (같은 커밋).
3. `docs/harness/log.md`에 승격 기록을 남긴다.
