import { useState } from 'react';
import { STATIONS } from '../config/stations';
import type { OperationState } from '../state/types';
import { DraggableSquadCard, type SquadCardActions } from './SquadCard';

interface Props {
  op: OperationState;
  now: number;
  locked: boolean;
  actions: SquadCardActions;
}

/** 우측: 관할 소방서별 분대 목록 (아코디언). 배치된 분대는 목록에서 사라진다. */
export function RosterPanel({ op, now, locked, actions }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const allOpen = STATIONS.every((s) => open[s.id]);

  return (
    <section className="flex min-h-0 flex-col" aria-label="관할 소방서 분대 목록">
      <div className="flex items-center justify-between rounded-t-xl bg-slate-700 px-3 py-2 text-white">
        <h2 className="text-xl font-black">관할 소방서</h2>
        <button
          type="button"
          onClick={() => setOpen(Object.fromEntries(STATIONS.map((s) => [s.id, !allOpen])))}
          className="h-10 rounded-lg bg-slate-600 px-3 text-sm font-bold active:bg-slate-800"
        >
          {allOpen ? '모두 접기' : '모두 펼치기'}
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto rounded-b-xl border-4 border-t-0 border-slate-700 bg-slate-100 p-1.5">
        {STATIONS.map((station) => {
          const remaining = station.squads.filter((q) => op.squads[q.id].zone === 'roster');
          const isOpen = !!open[station.id];
          return (
            <div key={station.id} className="overflow-hidden rounded-xl border-2 bg-white" style={{ borderColor: station.color }}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen((o) => ({ ...o, [station.id]: !o[station.id] }))}
                className="flex h-14 w-full items-center gap-2 px-3 text-left active:bg-slate-100"
              >
                <span className="h-6 w-6 shrink-0 rounded" style={{ backgroundColor: station.color }} aria-hidden />
                <span className="flex-1 truncate text-lg font-extrabold">{station.name}</span>
                <span className="tabular rounded-full bg-slate-200 px-2 py-0.5 text-sm font-bold text-slate-700" title="미배치 / 전체">
                  {remaining.length}/{station.squads.length}
                </span>
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-xl font-black text-white"
                  style={{ backgroundColor: station.color }}
                  aria-hidden
                >
                  {isOpen ? '▲' : '▼'}
                </span>
              </button>
              {isOpen && (
                <div className="space-y-1 border-t-2 border-slate-200 bg-slate-50 p-1">
                  {remaining.length === 0 ? (
                    <div className="py-2 text-center text-sm font-bold text-slate-400">모든 분대 배치됨</div>
                  ) : (
                    remaining.map((q) => (
                      <DraggableSquadCard key={q.id} squad={op.squads[q.id]} now={now} locked={locked} actions={actions} />
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
