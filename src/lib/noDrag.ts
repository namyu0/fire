import type { SyntheticEvent } from 'react';

/**
 * 카드 안의 버튼/입력란을 누를 때 카드 드래그가 시작되지 않도록 이벤트 전파를 막는다.
 * (dnd-kit 센서는 카드 요소의 onMouseDown/onTouchStart로 동작)
 */
const stop = (e: SyntheticEvent) => e.stopPropagation();
export const noDrag = { onMouseDown: stop, onTouchStart: stop, onPointerDown: stop } as const;
