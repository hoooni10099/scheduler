# 변경 기록

PRD 범위를 넘어서 추가한 기능과 주요 버그 수정을 기록한다. PRD 원래 범위의 진행 상황은 [docs/PRD.md](docs/PRD.md) 11장 체크리스트 참고.

## 2026-12-23 ~ 2026-12-24

### 추가 기능 (무료 요금제 안에서 할 수 있는 사용성 개선, PRD 범위 밖)

- **반복 일정** (CAL-09) — 매일·매주·매월 반복 일정 생성
- **휴지통(소프트 삭제)** — 일정 삭제 시 바로 지우지 않고 30일간 휴지통에 보관, 복원·영구 삭제 가능
- **데이터 내보내기** — 설정 화면에서 전체 데이터 JSON 백업, 일정 ICS(다른 캘린더 앱으로 가져오기용) 내보내기
- **한국 공휴일 표시** — 캘린더에 2025~2027년 공휴일·대체공휴일 표시 (출처: kholidayz.com 단일 출처 — 정확도가 중요하면 인사혁신처 고시로 재확인 필요)
- **PWA(홈 화면에 추가) 지원** — 매니페스트, 아이콘, 서비스 워커 추가. iOS는 Safari에서만 "홈 화면에 추가"가 가능하고 Chrome 앱은 플랫폼 제약으로 지원하지 않는다

### 버그 수정

- **모바일 Google 로그인 실패** — `authDomain`이 앱이 실제로 서빙되는 `scheduler-a2c56.web.app`과 다른 `scheduler-a2c56.firebaseapp.com`으로 설정돼 있어서, Safari(iOS 16.1+)와 Chrome(115+)의 교차 사이트 저장소 차단에 걸려 로그인이 에러 없이 조용히 실패하던 문제. `authDomain`을 앱과 같은 도메인으로 맞추고 Google Cloud OAuth 클라이언트에 리디렉션 URI(`https://scheduler-a2c56.web.app/__/auth/handler`)를 추가해서 해결했다. 로그인 방식도 `signInWithPopup` → `signInWithRedirect`로 바꿔서, 모바일 브라우저에서 팝업 창과 sessionStorage를 공유하지 못해 로그인이 깨지는 문제를 함께 없앴다

### 남은 것

- 카카오톡 아침 알림 / Cloud Functions (PRD 3.4, 6장) — 계속 보류
