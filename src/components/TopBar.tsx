import { formatClock } from '../lib/time';
import type { OperationStats } from '../state/operation';
import type { OperationState } from '../state/types';

interface Props {
  op: OperationState;
  stats: OperationStats;
  now: number;
  onEnd: () => void;
}

function Stat({ label, value, unit, sub, tone = 'default' }: { label: string; value: number; unit: string; sub?: string; tone?: 'default' | 'hot' | 'safe' }) {
  const color = tone === 'hot' ? 'text-red-300' : tone === 'safe' ? 'text-emerald-300' : 'text-white';
  return (
    <div className="flex min-w-0 flex-col justify-center rounded-lg bg-slate-800 px-3 py-1.5 ring-1 ring-slate-700" data-stat={label}>
      <div className="truncate text-[13px] font-bold text-slate-300">{label}</div>
      <div className={`tabular text-[1.75rem] font-extrabold leading-none ${color}`}>
        {value}
        <span className="ml-0.5 text-base font-bold text-slate-300">{unit}</span>
      </div>
      <div className={`h-4 truncate text-xs font-bold ${sub ? 'text-amber-300' : ''}`}>{sub ?? ''}</div>
    </div>
  );
}

const unconfirmed = (n: number) => (n > 0 ? `미확인 ${n}개 분대` : undefined);

export function TopBar({ op, stats, now, onEnd }: Props) {
  const active = op.status === 'active';
  return (
    <header className="flex items-stretch gap-3 bg-slate-900 px-3 py-2 text-white">
      <div className="flex w-[18rem] shrink-0 flex-col justify-center">
        <div className="flex items-center gap-2">
          <span className={`whitespace-nowrap rounded px-2 py-0.5 text-sm font-extrabold ${active ? 'bg-red-600 text-white' : 'bg-slate-500 text-white'}`} data-testid="op-status">
            {active ? '● 작전 중' : '작전 종료'}
          </span>
          <span className="text-xs font-bold text-slate-400">재난 현장</span>
        </div>
        <div className="line-clamp-2 text-xl font-extrabold leading-snug" title={op.siteName}>{op.siteName}</div>
        <div className="tabular whitespace-nowrap text-sm font-semibold text-slate-300">
          시작 {formatClock(op.startedAt)} · {active ? '현재' : '종료'} {formatClock(active ? now : op.endedAt!)}
        </div>
      </div>

      <div className="grid min-w-0 flex-1 grid-cols-5 gap-1.5">
        <Stat label="총 출동 인원" value={stats.total.personnel} unit="명" sub={unconfirmed(stats.total.unconfirmedSquads)} />
        <Stat label="HOT 투입 인원" value={stats.hot.personnel} unit="명" tone="hot" sub={unconfirmed(stats.hot.unconfirmedSquads)} />
        <Stat label="SAFETY 대기 인원" value={stats.safety.personnel} unit="명" tone="safe" sub={unconfirmed(stats.safety.unconfirmedSquads)} />
        <Stat label="HOT 투입 분대" value={stats.hot.squads} unit="개" tone="hot" />
        <Stat label="SAFETY 대기 분대" value={stats.safety.squads} unit="개" tone="safe" />
      </div>

      <button
        type="button"
        onClick={onEnd}
        className="w-32 shrink-0 rounded-xl border-4 border-white bg-red-600 text-2xl font-black tracking-tight text-white shadow-[0_0_0_3px_#dc2626] active:bg-red-800"
      >
        {active ? '작전 종료' : '종료 결과'}
      </button>
    </header>
  );
}
