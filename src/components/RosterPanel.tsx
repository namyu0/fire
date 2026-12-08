import { useDroppable } from '@dnd-kit/core';
import { useState } from 'react';
import { STATIONS } from '../config/stations';
import type { OperationState } from '../state/types';
import { SquadCard } from './SquadCard';

interface Props {
  op: OperationState;
  now: number;
  locked: boolean;
  selected: string | null;
  armed: boolean;
  onTap: () => void;
  onSelect: (id: string) => void;
  onHeadcount: (id: string, v: number | null) => void;
}

/** 관할 소방서별 분대 목록. 배치된 분대는 사라지고, 이곳으로 되돌리면 배치가 취소된다. */
export function RosterPanel({ op, now, locked, selected, armed, onTap, onSelect, onHeadcount }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const { setNodeRef, isOver } = useDroppable({ id: 'roster', disabled: locked });

  return (
    <section
      ref={setNodeRef}
      onClick={onTap}
      data-dropzone="roster"
      className={`flex min-h-0 flex-col border-t-4 border-zinc-400 bg-white ${isOver ? 'bg-zinc-100' : ''}`}
    >
      <div className="border-b border-zinc-200 px-3 py-2">
        <h2 className="text-xl font-bold text-zinc-700">부산소방재난본부</h2>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {STATIONS.map((station) => {
          const remaining = station.squads.filter((q) => op.squads[q.id].zone === 'roster');
          const isOpen = !!open[station.id];
          return (
            <div key={station.id} className="border-b border-zinc-200">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen((o) => ({ ...o, [station.id]: !o[station.id] }));
                }}
                className="flex h-14 w-full items-center gap-2.5 px-3 text-left active:bg-zinc-100"
              >
                <span className="h-3.5 w-3.5 shrink-0 rounded-sm" style={{ backgroundColor: station.color }} aria-hidden />
                <span className="flex-1 truncate text-base font-semibold">{station.name}</span>
                <span className="tabular text-sm text-zinc-500">
                  {remaining.length}/{station.squads.length}
                </span>
                <span className={`text-zinc-500 ${isOpen ? 'rotate-180' : ''}`} aria-hidden>▾</span>
              </button>
              {isOpen && remaining.length > 0 && (
                <div className="space-y-1.5 px-2 pb-2">
                  {remaining.map((q) => (
                    <SquadCard
                      key={q.id}
                      squad={op.squads[q.id]}
                      now={now}
                      locked={locked}
                      selected={selected === q.id}
                      onSelect={onSelect}
                      onHeadcount={onHeadcount}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {armed && <div className="m-2 rounded border border-dashed border-zinc-400 py-3 text-center text-sm text-zinc-500">목록으로 되돌리기</div>}
      </div>
    </section>
  );
}
