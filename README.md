# 디지털 소방 현장 지휘 시스템 (Digital Fireground Command System)

부산소방재난본부 현장대응단장용 **태블릿(가로 모드) 오프라인 단독형** 현장 지휘 보드.
자석·찍찍이 명찰 보드를 대체하여, 분대 카드를 HOT / SAFETY ZONE으로 끌어 놓으면
작전 시간과 인원이 자동 집계되고, 작전 종료 시 보고용 PNG 이미지를 생성한다.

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

| 기능 | 구현 |
|---|---|
| 분대 이동 | 카드 드래그(터치: 0.15초 누른 뒤 끌기 / 빠른 스와이프는 스크롤) + 카드의 이동 버튼 |
| 타이머 | HOT ZONE 배치 순간 시작. 시작 **시각**만 저장하고 `현재 시각 − 시작 시각`으로 계산 → 백그라운드·재실행 후에도 정확 |
| 회차/누적 | SAFETY 이동 시 회차 마감 후 누적 합산, 대기 시간 제외, 재투입 시 새 회차 |
| 인원 | 카드 안 비차단 입력(숫자만, −/+ 버튼). 빈 칸 = **미확인**, `0` = 0명 (구분), 미확인은 합계에서 제외하고 별도 표시 |
| 임시 저장 | 상태 변경 시마다 `localStorage` 저장 → 앱 종료·재부팅 후 자동 복원 |
| 작전 종료 | 확인 창 → 종료 시각 확정·모든 타이머 정지·조작 잠금 → 보고서 PNG 자동 생성 |
| 보고 이미지 | 화면 캡처가 아닌 별도 보고 레이아웃(전 분대 포함, 높이 자동), 미리보기·저장·공유·재생성 |
| 파일명 | `작전종료_현장명_YYYYMMDD_HHmm.png` |

## 설정 변경

- 소방서·분대·색상: [`src/config/stations.ts`](src/config/stations.ts) 한 곳만 수정하면 화면·보고서 모두 반영.

## 구조

```
src/
  config/stations.ts      소방서·분대·색상 설정 (테스트용 가상 데이터)
  state/operation.ts      순수 리듀서: 이동·타이머·종료 규칙, 집계 셀렉터
  state/operation.test.ts 규칙 단위 테스트
  state/store.tsx         전역 상태 + localStorage 임시 저장/복원
  components/             TopBar, ZonePanel, RosterPanel, SquadCard, HeadcountInput,
                          CommandBoard(드래그), EndScreen, Report(보고 레이아웃)
  lib/exportImage.ts      PNG 생성(html-to-image), 저장/공유
offline-plugin.ts         빌드 시 오프라인 서비스 워커 생성
```
