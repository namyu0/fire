import { formatClock } from '../lib/time';
import type { OperationStats } from '../state/operation';
import type { OperationState } from '../state/types';

interface Props {
  op: OperationState;
  stats: OperationStats;
  onEnd: () => void;
  onNew: () => void;
}

function Item({ label, value, className = '' }: { label: string; value: string; className?: string }) {
  return (
    <div className="border-l border-zinc-200 px-4" data-stat={label}>
      <div className="text-xs text-zinc-500">{label}</div>
      <div className={`tabular text-2xl font-semibold leading-tight ${className}`}>{value}</div>
    </div>
  );
}

export function TopBar({ op, stats, onEnd, onNew }: Props) {
  const active = op.status === 'active';
  return (
    <header className="flex items-center border-b border-zinc-300 bg-white px-4 py-2">
      <div className="min-w-0 flex-1 pr-4">
        <div className="truncate text-xl font-bold">
          화재 지휘 시스템 <span className="ml-1 align-middle text-xs font-normal text-zinc-400">데모</span>
        </div>
        <div className="tabular text-sm text-zinc-500">
          {formatClock(op.startedAt)} 시작{!active && op.endedAt ? ` · ${formatClock(op.endedAt)} 종료` : ''}
          {stats.total.unconfirmedSquads > 0 && (
            <span className="ml-2 text-amber-700">인원 미입력 {stats.total.unconfirmedSquads}개 분대</span>
          )}
        </div>
      </div>

      <Item label="총 인원" value={`${stats.total.personnel}명`} />
      <Item label="Hot Zone" value={`${stats.hot.personnel}명 / ${stats.hot.squads}개`} className="text-red-700" />
      <Item label="Safety Zone" value={`${stats.safety.personnel}명 / ${stats.safety.squads}개`} />

      <div className="ml-4">
        {active ? (
          <button type="button" onClick={onEnd} className="h-12 rounded bg-red-600 px-5 text-lg font-semibold text-white active:bg-red-800">
            작전 종료
          </button>
        ) : (
          <button type="button" onClick={onNew} className="h-12 rounded bg-zinc-900 px-5 text-lg font-semibold text-white active:bg-zinc-700">
            새 작전
          </button>
        )}
      </div>
    </header>
  );
}
