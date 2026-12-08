import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { createOperation, operationReducer, reviveOperation, type OperationAction } from './operation';
import type { OperationState } from './types';

/**
 * 앱 전역 상태 + 로컬 임시 저장(localStorage).
 * 작전 중 앱 종료·재부팅에 대비한 "복구용" 저장일 뿐, 장기 이력 DB가 아니다.
 * 새 작전을 시작하면 이전 작전 데이터는 덮어쓴다.
 */
export const STORAGE_KEY = 'fgc.operation.v1';

interface RootState {
  operation: OperationState | null;
}

type RootAction =
  | { type: 'startOperation'; siteName: string; at: number; id: string }
  | { type: 'discardOperation' }
  | OperationAction;

function rootReducer(state: RootState, action: RootAction): RootState {
  switch (action.type) {
    case 'startOperation':
      // 진행 중(미종료) 작전이 있으면 새 작전을 시작하지 않는다.
      if (state.operation && state.operation.status === 'active') return state;
      return { operation: createOperation(action.siteName, action.at, action.id) };
    case 'discardOperation':
      // 종료된 작전만 정리할 수 있다.
      if (state.operation && state.operation.status !== 'ended') return state;
      return { operation: null };
    default:
      if (!state.operation) return state;
      return { ...state, operation: operationReducer(state.operation, action) };
  }
}

function loadInitial(): RootState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return { operation: raw ? reviveOperation(JSON.parse(raw)) : null };
  } catch {
    return { operation: null };
  }
}

interface StoreValue {
  operation: OperationState | null;
  dispatch: (a: RootAction) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(rootReducer, undefined, loadInitial);

  // 상태가 바뀔 때마다 즉시 임시 저장 (타이머는 시작 시각만 저장되므로 매초 저장할 필요 없음)
  useEffect(() => {
    try {
      if (state.operation) localStorage.setItem(STORAGE_KEY, JSON.stringify(state.operation));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* 저장 공간 부족 등: 작전 진행은 계속 가능해야 하므로 무시 */
    }
  }, [state.operation]);

  const value = useMemo(() => ({ operation: state.operation, dispatch }), [state.operation]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreContext);
  if (!v) throw new Error('StoreProvider 누락');
  return v;
}

export function newOperationId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `op-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
