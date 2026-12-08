# 디지털 소방 현장 지휘 시스템 (Digital Fireground Command System)

부산소방재난본부 현장대응단장용 **태블릿(가로 모드) 오프라인 단독형** 현장 지휘 보드.
자석·찍찍이 명찰 보드를 대체하여, 분대 카드를 Hot / Safety Zone으로 끌어 놓으면
작전 시간과 인원이 자동 집계된다.

## 실행

```bash
npm install        # 최초 1회 (이후 인터넷 불필요)
npm run dev        # 개발 서버 (같은 Wi-Fi의 태블릿에서 http://<PC IP>:5173 접속 가능)
npm test           # 타이머·인원 집계 규칙 단위 테스트
npm run build      # dist/ 에 배포용 정적 파일 생성
npm run preview    # 빌드 결과 확인
```

## 태블릿 오프라인 배포

`dist/`는 서버 코드가 없는 정적 파일이다. 서비스 워커(`sw.js`)가 모든 파일을 미리 캐시하므로
**최초 1회 접속 후에는 인터넷 없이 실행**된다.

1. `dist/`를 HTTPS 정적 호스팅(내부망 서버 등)에 올린다. 서비스 워커는 HTTPS 또는 localhost에서만 동작한다.
2. 태블릿 브라우저로 한 번 접속 → 메뉴에서 **"홈 화면에 추가(앱 설치)"**.
3. 이후 비행기 모드에서도 홈 화면 아이콘으로 실행된다.

## 기능 요약

| 기능 | 동작 |
|---|---|
| 분대 이동 | 카드를 끌어 놓기 (터치: 0.15초 누른 뒤 끌기) 또는 카드를 눌러 선택 → 옮길 구역 누르기 |
| 배치 취소 | 카드를 오른쪽 소방서 목록으로 되돌리기 (기록이 있으면 확인 창) |
| 작전 시간 | Hot Zone에 있는 동안만 흐르고 Safety Zone에서는 멈춘다. 재투입하면 이어서 누적. 시작 **시각**을 저장해 `현재 시각 − 시작 시각`으로 계산 → 백그라운드·재실행 후에도 정확 |
| 인원 | 카드의 빈 칸을 누르면 숫자 키패드가 뜬다. 빈 칸은 미입력(합계 제외), `0`은 0명 |
| 임시 저장 | 상태 변경 시마다 `localStorage` 저장 → 앱 종료·재부팅 후 자동 복원 |
| 작전 종료 | 확인 후 모든 시간 정지·수정 잠금. 이후 `새 작전`으로 초기화 |

## 설정 변경

- 소방서·분대·색상: [`src/config/stations.ts`](src/config/stations.ts) 한 곳만 수정하면 된다.

## 구조

```
src/
  config/stations.ts      소방서·분대·색상 설정 (테스트용 가상 데이터)
  state/operation.ts      순수 리듀서: 이동·타이머·종료 규칙, 집계 셀렉터
  state/operation.test.ts 규칙 단위 테스트
  state/store.tsx         전역 상태 + localStorage 임시 저장/복원
  components/             TopBar, ZonePanel, RosterPanel, SquadCard, HeadcountInput,
                          CommandBoard(드래그·선택 이동), StartScreen, ConfirmDialog
offline-plugin.ts         빌드 시 오프라인 서비스 워커 생성
```
