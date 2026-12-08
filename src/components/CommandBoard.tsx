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
} from '@dnd-kit/core';
import { useMemo, useState } from 'react';
import { SQUAD_INFO } from '../config/stations';
import { computeStats } from '../state/operation';
import { useStore } from '../state/store';
import type { OperationState, Zone } from '../state/types';
import { ConfirmDialog } from './ConfirmDialog';
import { RosterPanel } from './RosterPanel';
import { DragPreview, SquadCard } from './SquadCard';
import { TopBar } from './TopBar';
import { ZonePanel } from './ZonePanel';

const collision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

type Dialog = { kind: 'end' } | { kind: 'new' } | { kind: 'unplace'; squadId: string } | null;

export function CommandBoard({ op, now }: { op: OperationState; now: number }) {
  const { dispatch } = useStore();
  const locked = op.status !== 'active';
  const stats = useMemo(() => computeStats(op), [op]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  // 마우스: 6px 이동 시 드래그 / 터치: 0.15초 누른 뒤 드래그 (짧게 쓸면 스크롤, 짧게 누르면 선택)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
  );

  const move = (squadId: string, to: Zone) => {
    setSelected(null);
    const sq = op.squads[squadId];
    if (sq.zone === to) return;
    // 목록으로 되돌리면 기록이 지워지므로, 기록이 있을 때만 확인
    if (to === 'roster' && (sq.headcount !== null || sq.firstDeployedAt !== null)) {
      setDialog({ kind: 'unplace', squadId });
      return;
    }
    dispatch({ type: 'move', squadId, to, at: Date.now() });
  };

  const onHeadcount = (squadId: string, value: number | null) => dispatch({ type: 'setHeadcount', squadId, value });
  const onSelect = (id: string) => setSelected((s) => (s === id ? null : id));
  const tapZone = (zone: Zone) => () => selected && move(selected, zone);

  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    const to = e.over?.id;
    if (to === 'hot' || to === 'safety' || to === 'roster') move(String(e.active.id), to);
  };

  const card = (id: string) => (
    <SquadCard key={id} squad={op.squads[id]} now={now} locked={locked} selected={selected === id}
      onSelect={onSelect} onHeadcount={onHeadcount} />
  );

  const selZone = selected ? op.squads[selected].zone : null;
  const unplace = dialog?.kind === 'unplace' ? SQUAD_INFO[dialog.squadId] : null;

  return (
    <div className="flex h-full flex-col">
      <TopBar op={op} stats={stats} onEnd={() => setDialog({ kind: 'end' })} onNew={() => setDialog({ kind: 'new' })} />

      <DndContext
        sensors={sensors}
        collisionDetection={collision}
        onDragStart={(e) => {
          setSelected(null);
          setDragging(String(e.active.id));
        }}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDragging(null)}
      >
        <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_17rem] gap-2 p-2">
          <ZonePanel zone="hot" stats={stats.hot} locked={locked} armed={!!selected && selZone !== 'hot'} onTap={tapZone('hot')}>
            {op.order.hot.map(card)}
          </ZonePanel>
          <ZonePanel zone="safety" stats={stats.safety} locked={locked} armed={!!selected && selZone !== 'safety'} onTap={tapZone('safety')}>
            {op.order.safety.map(card)}
          </ZonePanel>
          <RosterPanel op={op} now={now} locked={locked} selected={selected} armed={!!selected && selZone !== 'roster'}
            onTap={tapZone('roster')} onSelect={onSelect} onHeadcount={onHeadcount} />
        </main>
        <DragOverlay dropAnimation={null}>{dragging ? <DragPreview squadId={dragging} /> : null}</DragOverlay>
      </DndContext>

      <ConfirmDialog
        open={dialog?.kind === 'end'}
        title="작전을 종료할까요?"
        confirmLabel="종료"
        danger
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setDialog(null);
          setSelected(null);
          dispatch({ type: 'end', at: Date.now() });
        }}
      >
        모든 시간이 멈추고 더 이상 수정할 수 없습니다.
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog?.kind === 'new'}
        title="새 작전을 시작할까요?"
        confirmLabel="새 작전"
        onCancel={() => setDialog(null)}
        onConfirm={() => dispatch({ type: 'discardOperation' })}
      >
        현재 작전 기록은 지워집니다.
      </ConfirmDialog>

      <ConfirmDialog
        open={!!unplace}
        title={unplace ? `${unplace.station.name} ${unplace.name}` : ''}
        confirmLabel="되돌리기"
        danger
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          if (dialog?.kind === 'unplace') dispatch({ type: 'move', squadId: dialog.squadId, to: 'roster', at: Date.now() });
          setDialog(null);
        }}
      >
        목록으로 되돌리면 인원과 작전 시간이 지워집니다.
      </ConfirmDialog>
    </div>
  );
}
