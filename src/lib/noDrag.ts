import type { SyntheticEvent } from 'react';

/** 카드 안 입력란을 누를 때 드래그·선택이 시작되지 않도록 이벤트 전파를 막는다. */
const stop = (e: SyntheticEvent) => e.stopPropagation();
export const noDrag = { onMouseDown: stop, onTouchStart: stop, onPointerDown: stop, onClick: stop } as const;
