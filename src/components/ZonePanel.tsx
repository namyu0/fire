import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';
import type { ZoneStats } from '../state/operation';
import type { PlacedZone } from '../state/types';

interface Props {
  zone: PlacedZone;
  stats: ZoneStats;
  locked: boolean;
  children: ReactNode;
  empty: boolean;
}

const THEME = {
  hot: {
    title: 'HOT ZONE',
    sub: '현장 투입',
    head: 'bg-red-700',
    body: 'bg-red-50 border-red-600',
    over: 'bg-red-200 border-red-800 ring-4 ring-red-500/60',
    hint: '분대를 끌어 놓으면 투입되고 타이머가 즉시 시작됩니다',
  },
  safety: {
    title: 'SAFETY ZONE',
    sub: '대기 · 복귀 분대',
    head: 'bg-emerald-700',
    body: 'bg-emerald-50 border-emerald-600',
    over: 'bg-emerald-200 border-emerald-800 ring-4 ring-emerald-500/60',
    hint: '분대를 끌어 놓으면 대기 상태가 됩니다 (작전 시간 정지)',
  },
} as const;

export function ZonePanel({ zone, stats, locked, children, empty }: Props) {
  const t = THEME[zone];
  const { setNodeRef, isOver } = useDroppable({ id: zone, disabled: locked });
  return (
    <section className="flex min-h-0 flex-col" aria-label={t.title} data-dropzone={zone}>
      <div className={`flex items-center justify-between gap-2 rounded-t-xl px-3 py-1.5 text-white ${t.head}`}>
        <div className="min-w-0">
          <h2 className="whitespace-nowrap text-2xl font-black leading-tight tracking-wide">{t.title}</h2>
          <div className="whitespace-nowrap text-sm font-bold opacity-90">{t.sub}</div>
        </div>
        <div className="tabular text-right">
          <div className="whitespace-nowrap text-xl font-extrabold leading-tight">
            {stats.squads}개 분대 · {stats.personnel}명
          </div>
          <div className="h-5 whitespace-nowrap text-sm font-bold">
            {stats.unconfirmedSquads > 0 && (
              <span className="rounded bg-amber-300 px-1.5 text-amber-950">인원 미확인 {stats.unconfirmedSquads}개 분대</span>
            )}
          </div>
        </div>
      </div>
      <div
        ref={setNodeRef}
        className={`min-h-0 flex-1 overflow-y-auto rounded-b-xl border-4 border-t-0 p-2.5 ${isOver ? t.over : t.body}`}
      >
        {empty ? (
          <div className="flex h-full min-h-40 items-center justify-center rounded-lg border-4 border-dashed border-current/30 p-6 text-center text-lg font-bold text-slate-500">
            {locked ? '배치된 분대 없음' : t.hint}
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(13.75rem,1fr))] content-start gap-2.5">{children}</div>
        )}
      </div>
    </section>
  );
}
