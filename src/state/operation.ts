import { ALL_SQUAD_IDS, SQUAD_INFO, STATIONS } from '../config/stations';
import type { OperationState, SquadRuntime, Zone } from './types';

/* ───────────────────────── 생성 ───────────────────────── */

function emptySquad(id: string): SquadRuntime {
  return {
    id,
    zone: 'roster',
    headcount: null,
    firstDeployedAt: null,
    sortieStartedAt: null,
    completedSorties: [],
  };
}

export function createOperation(siteName: string, at: number, id: string): OperationState {
  return {
    schemaVersion: 1,
    id,
    siteName: siteName.trim(),
    status: 'active',
    startedAt: at,
    endedAt: null,
    squads: Object.fromEntries(ALL_SQUAD_IDS.map((sid) => [sid, emptySquad(sid)])),
    order: { hot: [], safety: [] },
    imageGeneratedAt: null,
    imageSavedAt: null,
  };
}

/* ───────────────────────── 액션 ───────────────────────── */

export type OperationAction =
  | { type: 'move'; squadId: string; to: Zone; at: number }
  | { type: 'setHeadcount'; squadId: string; value: number | null }
  | { type: 'setSiteName'; siteName: string }
  | { type: 'end'; at: number }
  | { type: 'imageGenerated'; at: number }
  | { type: 'imageSaved'; at: number };

/**
 * 순수 리듀서. 모든 시각은 액션으로 전달받는다(테스트 가능, 재실행해도 결과 동일).
 * 타이머는 "시작 시각"만 저장하고, 경과 시간은 항상 (현재 시각 − 시작 시각)으로 계산한다.
 */
export function operationReducer(state: OperationState, action: OperationAction): OperationState {
  switch (action.type) {
    case 'move':
      return moveSquad(state, action.squadId, action.to, action.at);
    case 'setHeadcount': {
      if (state.status !== 'active') return state;
      const sq = state.squads[action.squadId];
      if (!sq || sq.zone === 'roster') return state;
      const v = action.value;
      if (v !== null && (!Number.isInteger(v) || v < 0)) return state;
      return { ...state, squads: { ...state.squads, [sq.id]: { ...sq, headcount: v } } };
    }
    case 'setSiteName':
      if (state.status !== 'active') return state;
      return { ...state, siteName: action.siteName.trim() || state.siteName };
    case 'end':
      return endOperation(state, action.at);
    case 'imageGenerated':
      return { ...state, imageGeneratedAt: action.at };
    case 'imageSaved':
      return { ...state, imageSavedAt: action.at };
  }
}

/** 진행 중 회차를 at 시점에 마감한다. */
function closeSortie(sq: SquadRuntime, at: number): SquadRuntime {
  if (sq.sortieStartedAt === null) return sq;
  return {
    ...sq,
    sortieStartedAt: null,
    completedSorties: [...sq.completedSorties, Math.max(0, at - sq.sortieStartedAt)],
  };
}

function moveSquad(state: OperationState, squadId: string, to: Zone, at: number): OperationState {
  if (state.status !== 'active') return state; // 작전 종료 후 이동 금지
  const sq = state.squads[squadId];
  if (!sq || sq.zone === to) return state;

  let next: SquadRuntime;
  if (to === 'roster') {
    // 배치 취소: 잘못 배치한 분대를 목록으로 되돌림 (기록 초기화)
    next = emptySquad(squadId);
  } else if (to === 'hot') {
    // Hot Zone 진입 즉시 새 회차 시작. 인원수 입력을 기다리지 않는다.
    next = {
      ...sq,
      zone: 'hot',
      sortieStartedAt: at,
      firstDeployedAt: sq.firstDeployedAt ?? at,
    };
  } else {
    // Safety Zone: 현재 회차를 마감하고 누적에 합산. 대기 시간은 작전 시간에 포함하지 않는다.
    next = { ...closeSortie(sq, at), zone: 'safety' };
  }

  const order = {
    hot: state.order.hot.filter((id) => id !== squadId),
    safety: state.order.safety.filter((id) => id !== squadId),
  };
  if (to !== 'roster') order[to].push(squadId);

  return { ...state, squads: { ...state.squads, [squadId]: next }, order };
}

function endOperation(state: OperationState, at: number): OperationState {
  if (state.status !== 'active') return state;
  const squads = Object.fromEntries(
    Object.values(state.squads).map((sq) => [sq.id, closeSortie(sq, at)]),
  );
  // 분대의 최종 위치(zone)는 그대로 유지 → "Hot Zone 투입 중 종료" / "Safety Zone 대기" 구분
  return { ...state, status: 'ended', endedAt: at, squads };
}

/* ───────────────────────── 계산(셀렉터) ───────────────────────── */

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** 현재 진행 중 회차의 작전 시간. 작전 중이 아니면 null */
export function currentSortieMs(sq: SquadRuntime, now: number): number | null {
  if (sq.sortieStartedAt === null) return null;
  return Math.max(0, now - sq.sortieStartedAt);
}

/** 가장 최근 회차 시간: 진행 중이면 진행 중 회차, 아니면 마지막으로 마감된 회차 */
export function latestSortieMs(sq: SquadRuntime, now: number): number | null {
  const cur = currentSortieMs(sq, now);
  if (cur !== null) return cur;
  return sq.completedSorties.length ? sq.completedSorties[sq.completedSorties.length - 1] : null;
}

/** 누적 작전 시간 = 마감된 회차 합 + 진행 중 회차 */
export function totalOperationMs(sq: SquadRuntime, now: number): number {
  return sum(sq.completedSorties) + (currentSortieMs(sq, now) ?? 0);
}

/** 투입 회차 수 (진행 중 회차 포함) */
export function sortieCount(sq: SquadRuntime): number {
  return sq.completedSorties.length + (sq.sortieStartedAt !== null ? 1 : 0);
}

export interface ZoneStats {
  squads: number;
  /** 인원수가 확인된 분대들의 인원 합계 (미확인 제외) */
  personnel: number;
  /** 인원 미확인 분대 수 */
  unconfirmedSquads: number;
}

export interface OperationStats {
  hot: ZoneStats;
  safety: ZoneStats;
  total: ZoneStats;
}

function zoneStats(ids: string[], state: OperationState): ZoneStats {
  const list = ids.map((id) => state.squads[id]);
  return {
    squads: list.length,
    personnel: sum(list.map((s) => s.headcount ?? 0)),
    unconfirmedSquads: list.filter((s) => s.headcount === null).length,
  };
}

export function computeStats(state: OperationState): OperationStats {
  const hot = zoneStats(state.order.hot, state);
  const safety = zoneStats(state.order.safety, state);
  return {
    hot,
    safety,
    total: {
      squads: hot.squads + safety.squads,
      personnel: hot.personnel + safety.personnel,
      unconfirmedSquads: hot.unconfirmedSquads + safety.unconfirmedSquads,
    },
  };
}

/** 소방서별로 묶은 분대 목록 (설정 순서 유지) */
export function squadsByStation(state: OperationState) {
  return STATIONS.map((station) => ({
    station,
    squads: station.squads.map((cfg) => ({ info: SQUAD_INFO[cfg.id], rt: state.squads[cfg.id] })),
  }));
}

/* ───────────────────────── 저장 데이터 검증 ───────────────────────── */

/** 로컬 임시 저장 데이터를 검증하고, 설정에 새로 추가된 분대는 보충한다. */
export function reviveOperation(raw: unknown): OperationState | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as OperationState;
  if (s.schemaVersion !== 1 || typeof s.startedAt !== 'number' || !s.squads || !s.order) return null;
  const squads: Record<string, SquadRuntime> = {};
  for (const id of ALL_SQUAD_IDS) squads[id] = s.squads[id] ?? emptySquad(id);
  const valid = (ids: string[]) => (Array.isArray(ids) ? ids.filter((id) => squads[id]) : []);
  return { ...s, squads, order: { hot: valid(s.order.hot), safety: valid(s.order.safety) } };
}
