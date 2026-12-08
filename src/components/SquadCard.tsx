import { useDraggable } from '@dnd-kit/core';
import type { CSSProperties, ReactNode } from 'react';
import { SQUAD_INFO } from '../config/stations';
import { noDrag } from '../lib/noDrag';
import { formatClock, formatDuration } from '../lib/time';
import { currentSortieMs, latestSortieMs, sortieCount, totalOperationMs } from '../state/operation';
import type { SquadRuntime, Zone } from '../state/types';
import { HeadcountInput } from './HeadcountInput';

export interface SquadCardActions {
  onMove: (squadId: string, to: Zone) => void;
  onHeadcount: (squadId: string, v: number | null) => void;
  onCancelPlacement: (squadId: string) => void;
}

interface DraggableProps {
  squad: SquadRuntime;
  now: number;
  locked: boolean;
  actions: SquadCardActions;
}

/** 드래그 가능한 분대 카드. 카드 전체가 드래그 손잡이이며, 내부 버튼/입력란은 제외된다. */
export function DraggableSquadCard({ squad, now, locked, actions }: DraggableProps) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({
    id: squad.id,
    data: { from: squad.zone },
    disabled: locked,
  });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      role="group"
      tabIndex={-1}
      data-squad={squad.id}
      data-zone={squad.zone}
      className={`outline-none ${locked ? '' : 'cursor-grab touch-manipulation'} ${isDragging ? 'opacity-30' : ''}`}
    >
      <SquadCardView squad={squad} now={now} locked={locked} actions={actions} />
    </div>
  );
}

function Shell({ color, children, className = '', style }: { color: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative flex overflow-hidden rounded-xl border-2 border-slate-300 bg-white shadow-sm ${className}`} style={style}>
      {/* 소방서 고유 색상 띠 */}
      <div className="w-3.5 shrink-0" style={{ backgroundColor: color }} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function GripIcon() {
  return (
    <svg width="10" height="22" viewBox="0 0 14 22" className="shrink-0 fill-slate-400" aria-hidden>
      {[3, 11, 19].map((y) => (
        <g key={y}>
          <circle cx="3.5" cy={y} r="2" />
          <circle cx="10.5" cy={y} r="2" />
        </g>
      ))}
    </svg>
  );
}

function Title({ squadId, size = 'lg' }: { squadId: string; size?: 'md' | 'lg' }) {
  const info = SQUAD_INFO[squadId];
  return (
    <div className="min-w-0">
      <div className="truncate text-sm font-bold" style={{ color: info.station.color }}>
        {info.station.name}
      </div>
      <div className={`truncate font-extrabold leading-tight text-slate-900 ${size === 'lg' ? 'text-2xl' : 'text-xl'}`}>
        {info.name}
      </div>
    </div>
  );
}

interface ViewProps {
  squad: SquadRuntime;
  now: number;
  locked: boolean;
  actions: SquadCardActions;
}

export function SquadCardView({ squad, now, locked, actions }: ViewProps) {
  if (squad.zone === 'hot') return <HotCard squad={squad} now={now} locked={locked} actions={actions} />;
  if (squad.zone === 'safety') return <SafetyCard squad={squad} now={now} locked={locked} actions={actions} />;
  return <RosterCard squad={squad} now={now} locked={locked} actions={actions} />;
}

/* ───────────── 우측 목록 (미배치) ───────────── */

function RosterCard({ squad, locked, actions }: ViewProps) {
  const info = SQUAD_INFO[squad.id];
  return (
    <Shell color={info.station.color}>
      <div className="flex items-center gap-1.5 py-1 pl-1.5 pr-1">
        <GripIcon />
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-bold" style={{ color: info.station.color }}>{info.station.name}</div>
          <div className="truncate text-lg font-extrabold leading-tight">{info.name}</div>
        </div>
        {!locked && (
          <div className="flex shrink-0 gap-1" {...noDrag}>
            <button type="button" onClick={() => actions.onMove(squad.id, 'hot')}
              className="h-12 w-12 rounded-lg bg-red-600 text-base font-extrabold text-white active:bg-red-800"
              aria-label={`${info.station.name} ${info.name} Hot Zone 투입`}>
              투입
            </button>
            <button type="button" onClick={() => actions.onMove(squad.id, 'safety')}
              className="h-12 w-12 rounded-lg bg-emerald-700 text-base font-extrabold text-white active:bg-emerald-900"
              aria-label={`${info.station.name} ${info.name} Safety Zone 대기`}>
              대기
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}

/* ───────────── HOT ZONE ───────────── */

function HotCard({ squad, now, locked, actions }: ViewProps) {
  const info = SQUAD_INFO[squad.id];
  const cur = currentSortieMs(squad, now);
  const total = totalOperationMs(squad, now);
  const label = `${info.station.name} ${info.name}`;
  return (
    <Shell color={info.station.color} className="border-red-300">
      <div className="space-y-1.5 p-2.5">
        <div className="flex items-start justify-between gap-1.5">
          <Title squadId={squad.id} size="md" />
          <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-red-600 px-2 py-0.5 text-sm font-extrabold text-white">
            <span className="h-2 w-2 rounded-full bg-white" aria-hidden />
            {locked ? '투입 중 종료' : '작전 중'}
          </span>
        </div>

        <HeadcountInput value={squad.headcount} disabled={locked} emphasize label={label}
          onChange={(v) => actions.onHeadcount(squad.id, v)} />

        <div className="overflow-hidden rounded-lg ring-1 ring-red-200">
          <div className="flex items-center justify-between bg-red-50 px-2 py-0.5">
            <span className="text-xs font-bold text-red-700">현재 {sortieCount(squad)}회차</span>
            <span className="tabular font-mono text-[1.7rem] font-extrabold leading-tight text-red-700" data-testid="sortie-timer">
              {formatDuration(cur ?? latestSortieMs(squad, now) ?? 0)}
            </span>
          </div>
          <div className="flex items-center justify-between bg-slate-100 px-2 py-0.5">
            <span className="text-xs font-bold text-slate-600">누적 작전</span>
            <span className="tabular font-mono text-xl font-extrabold text-slate-800" data-testid="total-timer">
              {formatDuration(total)}
            </span>
          </div>
        </div>

        <div className="text-sm font-semibold text-slate-600">
          최초 투입 <span className="tabular font-bold text-slate-900">{squad.firstDeployedAt ? formatClock(squad.firstDeployedAt) : '-'}</span>
        </div>
        {!locked && (
          <div className="flex gap-1.5" {...noDrag}>
            <button type="button" onClick={() => actions.onCancelPlacement(squad.id)}
              className="h-12 shrink-0 rounded-lg border-2 border-slate-300 px-2 text-sm font-bold text-slate-500 active:bg-slate-100">
              배치 취소
            </button>
            <button type="button" onClick={() => actions.onMove(squad.id, 'safety')}
              className="h-12 flex-1 whitespace-nowrap rounded-lg bg-emerald-700 px-2 text-base font-extrabold text-white active:bg-emerald-900"
              aria-label={`${label} Safety Zone 복귀`}>
              대기로 →
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}

/* ───────────── SAFETY ZONE ───────────── */

function SafetyCard({ squad, now, locked, actions }: ViewProps) {
  const info = SQUAD_INFO[squad.id];
  const total = totalOperationMs(squad, now);
  const count = sortieCount(squad);
  const last = latestSortieMs(squad, now);
  const label = `${info.station.name} ${info.name}`;
  return (
    <Shell color={info.station.color} className="border-emerald-300">
      <div className="space-y-1.5 p-2.5">
        <div className="flex items-start justify-between gap-1.5">
          <Title squadId={squad.id} size="md" />
          <span className="shrink-0 whitespace-nowrap rounded-full bg-emerald-700 px-2 py-0.5 text-sm font-extrabold text-white">대기</span>
        </div>

        <HeadcountInput value={squad.headcount} disabled={locked} label={label}
          onChange={(v) => actions.onHeadcount(squad.id, v)} />

        <div className="rounded-lg bg-slate-100 px-2 py-0.5 ring-1 ring-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600">누적 작전{count > 0 ? ` · ${count}회 투입` : ''}</span>
            <span className="tabular font-mono text-xl font-extrabold text-slate-800" data-testid="total-timer">{formatDuration(total)}</span>
          </div>
          {last !== null && (
            <div className="flex justify-between text-xs font-semibold text-slate-500">
              <span>직전 회차</span>
              <span className="tabular">{formatDuration(last)}</span>
            </div>
          )}
        </div>

        {!locked && (
          <div className="flex gap-1.5" {...noDrag}>
            <button type="button" onClick={() => actions.onCancelPlacement(squad.id)}
              className="h-12 shrink-0 rounded-lg border-2 border-slate-300 px-2 text-sm font-bold text-slate-500 active:bg-slate-100">
              배치 취소
            </button>
            <button type="button" onClick={() => actions.onMove(squad.id, 'hot')}
              className="h-12 flex-1 whitespace-nowrap rounded-lg bg-red-600 px-2 text-base font-extrabold text-white active:bg-red-800"
              aria-label={`${label} Hot Zone ${count > 0 ? '재투입' : '투입'}`}>
              ← HOT {count > 0 ? '재투입' : '투입'}
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}

/* ───────────── 드래그 중 손가락을 따라다니는 미리보기 ───────────── */

export function DragPreview({ squadId }: { squadId: string }) {
  const info = SQUAD_INFO[squadId];
  return (
    <Shell color={info.station.color} className="w-64 rotate-1 border-slate-800 shadow-2xl">
      <div className="flex items-center gap-2 px-3 py-2">
        <GripIcon />
        <Title squadId={squadId} size="md" />
      </div>
    </Shell>
  );
}
