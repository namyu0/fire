import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';
import type { ZoneStats } from '../state/operation';
import type { PlacedZone } from '../state/types';

interface Props {
  zone: PlacedZone;
  stats: ZoneStats;
  locked: boolean;
  /** 선택된 분대가 있을 때 이 구역을 누르면 이동 */
  armed: boolean;
  onTap: () => void;
  children: ReactNode;
}

const THEME = {
  hot: { title: 'Hot Zone', text: 'text-red-700', line: 'border-red-600', over: 'bg-red-50' },
  safety: { title: 'Safety Zone', text: 'text-green-700', line: 'border-green-600', over: 'bg-green-50' },
} as const;

export function ZonePanel({ zone, stats, locked, armed, onTap, children }: Props) {
  const t = THEME[zone];
  const { setNodeRef, isOver } = useDroppable({ id: zone, disabled: locked });
  return (
    <section
      ref={setNodeRef}
      onClick={onTap}
      data-dropzone={zone}
      className={`flex min-h-0 flex-col border-t-4 bg-white ${t.line} ${isOver ? t.over : ''} ${armed ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-baseline justify-between border-b border-zinc-200 px-3 py-2">
        <h2 className={`text-xl font-bold ${t.text}`}>{t.title}</h2>
        <div className="tabular text-base text-zinc-600">
          {stats.squads}개 분대 · {stats.personnel}명
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] content-start gap-2">{children}</div>
        {armed && <div className="mt-2 rounded border border-dashed border-zinc-400 py-3 text-center text-sm text-zinc-500">여기로 이동</div>}
      </div>
    </section>
  );
}
