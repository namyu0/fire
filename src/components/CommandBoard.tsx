import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useMemo, useState } from 'react';
import { SQUAD_INFO } from '../config/stations';
import { formatDuration } from '../lib/time';
import { computeStats, totalOperationMs } from '../state/operation';
import { useStore } from '../state/store';
import type { OperationState, Zone } from '../state/types';
import { ConfirmDialog } from './ConfirmDialog';
import { RosterPanel } from './RosterPanel';
import { DraggableSquadCard, DragPreview, type SquadCardActions } from './SquadCard';
import { TopBar } from './TopBar';
import { ZonePanel } from './ZonePanel';

/** 손가락 위치 기준 판정 → 실패 시 카드 영역 겹침으로 보조 */
const collision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

interface Props {
  op: OperationState;
  now: number;
  onRequestEnd: () => void;
}

export function CommandBoard({ op, now, onRequestEnd }: Props) {
  const { dispatch } = useStore();
  const locked = op.status !== 'active';
  const stats = useMemo(() => computeStats(op), [op]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);

  // 마우스: 6px 이상 움직이면 드래그 / 터치: 0.15초 누른 뒤 드래그(빠른 스와이프는 목록 스크롤)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
  );

  const actions: SquadCardActions = useMemo(
    () => ({
      // 배치 완료 시각 = 버튼/드롭 순간의 실제 시각 → Hot Zone이면 즉시 타이머 시작
      onMove: (squadId: string, to: Zone) => dispatch({ type: 'move', squadId, to, at: Date.now() }),
      onHeadcount: (squadId: string, value: number | null) => dispatch({ type: 'setHeadcount', squadId, value }),
      onCancelPlacement: (squadId: string) => {
        const sq = op.squads[squadId];
        const hasRecord = sq.headcount !== null || sq.firstDeployedAt !== null;
        if (hasRecord) setCancelTarget(squadId);
        else dispatch({ type: 'move', squadId, to: 'roster', at: Date.now() });
      },
    }),
    [dispatch, op.squads],
  );

  const onDragStart = (e: DragStartEvent) => setDragging(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    const to = e.over?.id;
    if (to !== 'hot' && to !== 'safety') return;
    dispatch({ type: 'move', squadId: String(e.active.id), to, at: Date.now() });
  };

  const cancelSq = cancelTarget ? op.squads[cancelTarget] : null;

  return (
    <div className="flex h-full flex-col">
      <TopBar op={op} stats={stats} now={now} onEnd={onRequestEnd} />

      {locked && (
        <div className="bg-slate-700 px-4 py-1.5 text-center text-base font-bold text-white">
          작전이 종료되어 분대 이동과 인원 수정이 잠겨 있습니다 (읽기 전용)
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={collision} onDragStart={onDragStart} onDragEnd={onDragEnd}
        onDragCancel={() => setDragging(null)}>
        <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_18.5rem] gap-2.5 p-2.5">
          <ZonePanel zone="hot" stats={stats.hot} locked={locked} empty={op.order.hot.length === 0}>
            {op.order.hot.map((id) => (
              <DraggableSquadCard key={id} squad={op.squads[id]} now={now} locked={locked} actions={actions} />
            ))}
          </ZonePanel>
          <ZonePanel zone="safety" stats={stats.safety} locked={locked} empty={op.order.safety.length === 0}>
            {op.order.safety.map((id) => (
              <DraggableSquadCard key={id} squad={op.squads[id]} now={now} locked={locked} actions={actions} />
            ))}
          </ZonePanel>
          <RosterPanel op={op} now={now} locked={locked} actions={actions} />
        </main>
        <DragOverlay dropAnimation={null}>{dragging ? <DragPreview squadId={dragging} /> : null}</DragOverlay>
      </DndContext>

      <ConfirmDialog
        open={!!cancelSq}
        title="배치 취소"
        confirmLabel="목록으로 되돌리기"
        tone="danger"
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) dispatch({ type: 'move', squadId: cancelTarget, to: 'roster', at: Date.now() });
          setCancelTarget(null);
        }}
      >
        {cancelSq && (
          <>
            <p className="font-bold">
              {SQUAD_INFO[cancelSq.id].station.name} {SQUAD_INFO[cancelSq.id].name}
            </p>
            <p className="mt-2">
              잘못 배치한 분대를 우측 목록으로 되돌립니다. 이 분대의 인원수
              {cancelSq.headcount !== null ? `(${cancelSq.headcount}명)` : ''}와 작전 시간 기록
              {cancelSq.firstDeployedAt ? `(누적 ${formatDuration(totalOperationMs(cancelSq, now))})` : ''}이 삭제됩니다.
            </p>
          </>
        )}
      </ConfirmDialog>
    </div>
  );
}
