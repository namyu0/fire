import { useDraggable } from '@dnd-kit/core';
import { SQUAD_INFO } from '../config/stations';
import { formatDuration } from '../lib/time';
import { totalOperationMs } from '../state/operation';
import type { SquadRuntime } from '../state/types';
import { HeadcountInput } from './HeadcountInput';

interface Props {
  squad: SquadRuntime;
  now: number;
  locked: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
  onHeadcount: (id: string, v: number | null) => void;
}

/** 분대 카드. 끌어서 옮기거나, 눌러서 선택한 뒤 옮길 구역을 누른다. */
export function SquadCard({ squad, now, locked, selected, onSelect, onHeadcount }: Props) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: squad.id, disabled: locked });
  const info = SQUAD_INFO[squad.id];
  const placed = squad.zone !== 'roster';
  const running = squad.sortieStartedAt !== null;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={-1}
      aria-pressed={selected}
      data-squad={squad.id}
      data-zone={squad.zone}
      onClick={(e) => {
        e.stopPropagation();
        if (!locked) onSelect(squad.id);
      }}
      className={`flex overflow-hidden rounded border bg-white outline-none ${
        selected ? 'border-zinc-900 ring-2 ring-zinc-900' : 'border-zinc-300'
      } ${isDragging ? 'opacity-30' : ''}`}
    >
      <div className="w-1.5 shrink-0" style={{ backgroundColor: info.station.color }} aria-hidden />
      {placed ? (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-2.5 py-2">
          <div className="min-w-0">
            <div className="truncate text-xs text-zinc-500">{info.station.name}</div>
            <div className="truncate text-lg font-semibold leading-tight">{info.name}</div>
            <div
              className={`tabular mt-0.5 text-2xl font-semibold leading-none ${running ? 'text-zinc-900' : 'text-zinc-400'}`}
              data-testid="op-timer"
            >
              {formatDuration(totalOperationMs(squad, now))}
            </div>
          </div>
          <HeadcountInput
            value={squad.headcount}
            disabled={locked}
            label={`${info.station.name} ${info.name}`}
            onChange={(v) => onHeadcount(squad.id, v)}
          />
        </div>
      ) : (
        <div className="min-w-0 flex-1 px-2.5 py-2.5">
          <div className="truncate text-base font-medium">{info.name}</div>
        </div>
      )}
    </div>
  );
}

export function DragPreview({ squadId }: { squadId: string }) {
  const info = SQUAD_INFO[squadId];
  return (
    <div className="flex w-56 overflow-hidden rounded border border-zinc-900 bg-white">
      <div className="w-1.5 shrink-0" style={{ backgroundColor: info.station.color }} />
      <div className="px-2.5 py-2">
        <div className="text-xs text-zinc-500">{info.station.name}</div>
        <div className="text-lg font-semibold leading-tight">{info.name}</div>
      </div>
    </div>
  );
}
