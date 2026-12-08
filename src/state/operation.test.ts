import { describe, expect, it } from 'vitest';
import {
  computeStats,
  createOperation,
  currentSortieMs,
  latestSortieMs,
  operationReducer as r,
  reviveOperation,
  sortieCount,
  totalOperationMs,
} from './operation';

const MIN = 60_000;
const T0 = Date.UTC(2026, 11, 8, 5, 0, 0);
const A = 'dongnae-sup1';
const B = 'saha-res1';

describe('타이머 규칙', () => {
  it('Hot Zone 진입 즉시 타이머가 시작된다 (인원수 입력과 무관)', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 + MIN });
    const sq = s.squads[A];
    expect(sq.zone).toBe('hot');
    expect(sq.headcount).toBeNull();
    expect(sq.firstDeployedAt).toBe(T0 + MIN);
    expect(currentSortieMs(sq, T0 + 3 * MIN)).toBe(2 * MIN);
  });

  it('15분 + 20분 + 10분 = 누적 45분, Safety 대기 시간은 제외', () => {
    let s = createOperation('테스트', T0, 'op');
    let t = T0;
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: t });
    t += 15 * MIN;
    s = r(s, { type: 'move', squadId: A, to: 'safety', at: t });
    t += 30 * MIN; // 대기 30분
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: t });
    t += 20 * MIN;
    s = r(s, { type: 'move', squadId: A, to: 'safety', at: t });
    t += 5 * MIN; // 대기 5분
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: t });
    t += 10 * MIN;
    const sq = s.squads[A];
    expect(currentSortieMs(sq, t)).toBe(10 * MIN);
    expect(totalOperationMs(sq, t)).toBe(45 * MIN);
    expect(sortieCount(sq)).toBe(3);
    expect(sq.firstDeployedAt).toBe(T0); // 최초 투입 시각은 유지
  });

  it('Safety Zone에 있는 동안 시간이 흘러도 누적이 늘지 않는다', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 });
    s = r(s, { type: 'move', squadId: A, to: 'safety', at: T0 + 7 * MIN });
    const sq = s.squads[A];
    expect(currentSortieMs(sq, T0 + 60 * MIN)).toBeNull();
    expect(latestSortieMs(sq, T0 + 60 * MIN)).toBe(7 * MIN);
    expect(totalOperationMs(sq, T0 + 60 * MIN)).toBe(7 * MIN);
  });

  it('목록에서 바로 Safety Zone으로 보내면 타이머는 시작되지 않는다', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: B, to: 'safety', at: T0 });
    expect(s.squads[B].firstDeployedAt).toBeNull();
    expect(totalOperationMs(s.squads[B], T0 + MIN)).toBe(0);
  });

  it('분대는 한 구역에만 존재한다', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 });
    s = r(s, { type: 'move', squadId: A, to: 'safety', at: T0 + 1 });
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 + 2 });
    expect(s.order.hot).toEqual([A]);
    expect(s.order.safety).toEqual([]);
  });
});

describe('인원 집계', () => {
  it('미확인과 0명을 구분하고, 미확인은 합계에 넣지 않는다', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 });
    s = r(s, { type: 'move', squadId: B, to: 'hot', at: T0 });
    s = r(s, { type: 'move', squadId: 'busanjin-sup1', to: 'safety', at: T0 });
    s = r(s, { type: 'setHeadcount', squadId: A, value: 4 });
    s = r(s, { type: 'setHeadcount', squadId: 'busanjin-sup1', value: 0 });
    const st = computeStats(s);
    expect(st.hot).toEqual({ squads: 2, personnel: 4, unconfirmedSquads: 1 });
    expect(st.safety).toEqual({ squads: 1, personnel: 0, unconfirmedSquads: 0 });
    expect(st.total.personnel).toBe(4);
  });

  it('음수·소수 인원은 거부한다', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 });
    s = r(s, { type: 'setHeadcount', squadId: A, value: -1 });
    s = r(s, { type: 'setHeadcount', squadId: A, value: 2.5 });
    expect(s.squads[A].headcount).toBeNull();
  });
});

describe('작전 종료', () => {
  it('종료 시 진행 중 타이머를 종료 시각으로 마감하고 이후 조작을 막는다', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 });
    s = r(s, { type: 'end', at: T0 + 12 * MIN });
    const sq = s.squads[A];
    expect(s.status).toBe('ended');
    expect(sq.zone).toBe('hot'); // 최종 위치 유지
    expect(sq.sortieStartedAt).toBeNull();
    expect(totalOperationMs(sq, T0 + 99 * MIN)).toBe(12 * MIN); // 종료 후 시간 정지
    const after = r(s, { type: 'move', squadId: A, to: 'safety', at: T0 + 13 * MIN });
    expect(after).toBe(s);
    expect(r(s, { type: 'setHeadcount', squadId: A, value: 3 })).toBe(s);
  });
});

describe('임시 저장 복원', () => {
  it('JSON 직렬화 후 복원해도 진행 중 타이머가 이어진다', () => {
    let s = createOperation('테스트', T0, 'op');
    s = r(s, { type: 'move', squadId: A, to: 'hot', at: T0 });
    const restored = reviveOperation(JSON.parse(JSON.stringify(s)))!;
    expect(currentSortieMs(restored.squads[A], T0 + 5 * MIN)).toBe(5 * MIN);
  });
  it('잘못된 데이터는 거부한다', () => {
    expect(reviveOperation(null)).toBeNull();
    expect(reviveOperation({ foo: 1 })).toBeNull();
  });
});
