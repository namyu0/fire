import { forwardRef } from 'react';
import { formatClock, formatDateTime, formatDuration, formatDurationKo } from '../lib/time';
import { computeStats, latestSortieMs, squadsByStation, totalOperationMs } from '../state/operation';
import type { OperationState, SquadRuntime } from '../state/types';

/**
 * 보고용 PNG 전용 레이아웃. 화면 캡처가 아니라 모든 분대를 빠짐없이 펼쳐 그리는 별도 문서이며,
 * 높이는 내용에 따라 자동으로 늘어난다(스크롤 없음). 종료된 작전만 그린다.
 */
export const REPORT_WIDTH = 1280;

const zoneLabel = (sq: SquadRuntime) =>
  sq.zone === 'hot' ? 'HOT 투입 중' : sq.zone === 'safety' ? 'SAFETY 대기' : '미배치';

function Headcount({ v }: { v: number | null }) {
  return v === null ? (
    <span style={{ background: '#fde68a', color: '#78350f' }} className="rounded px-2 py-0.5 font-extrabold">미확인</span>
  ) : (
    <span className="font-extrabold">{v}명</span>
  );
}

function StatBox({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="flex-1 rounded-xl border-2 px-4 py-3" style={{ borderColor: color }}>
      <div className="text-base font-bold" style={{ color }}>{label}</div>
      <div className="text-4xl font-black text-slate-900">{value}</div>
      <div className="h-5 text-sm font-bold" style={{ color: '#b45309' }}>{sub ?? ''}</div>
    </div>
  );
}

export const Report = forwardRef<HTMLDivElement, { op: OperationState }>(function Report({ op }, ref) {
  const end = op.endedAt ?? Date.now();
  const stats = computeStats(op);
  const groups = squadsByStation(op);
  const unconf = (n: number) => (n > 0 ? `+ 인원 미확인 ${n}개 분대` : undefined);

  return (
    <div ref={ref} style={{ width: REPORT_WIDTH, background: '#ffffff', color: '#0f172a' }} className="font-sans">
      {/* 머리글 */}
      <div style={{ background: '#0f172a' }} className="px-10 py-7 text-white">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-lg font-bold" style={{ color: '#fca5a5' }}>부산소방재난본부 · 현장 작전 종료 보고</div>
            <div className="mt-1 text-5xl font-black">{op.siteName}</div>
          </div>
          <div className="rounded-lg px-4 py-2 text-2xl font-black" style={{ background: '#dc2626' }}>작전 종료</div>
        </div>
      </div>

      <div className="space-y-6 px-10 py-7">
        {/* 작전 개요 */}
        <table className="w-full border-collapse text-xl">
          <tbody>
            <tr>
              <th className="w-48 whitespace-nowrap border-2 border-slate-300 bg-slate-100 px-4 py-2 text-left">작전 시작</th>
              <td className="border-2 border-slate-300 px-4 py-2 font-bold">{formatDateTime(op.startedAt)}</td>
              <th className="w-48 whitespace-nowrap border-2 border-slate-300 bg-slate-100 px-4 py-2 text-left">작전 종료</th>
              <td className="border-2 border-slate-300 px-4 py-2 font-bold">{formatDateTime(end)}</td>
            </tr>
            <tr>
              <th className="whitespace-nowrap border-2 border-slate-300 bg-slate-100 px-4 py-2 text-left">총 작전 시간</th>
              <td className="border-2 border-slate-300 px-4 py-2 font-bold">{formatDurationKo(end - op.startedAt)}</td>
              <th className="whitespace-nowrap border-2 border-slate-300 bg-slate-100 px-4 py-2 text-left">최종 작전 상태</th>
              <td className="border-2 border-slate-300 px-4 py-2 font-bold">
                작전 종료 (HOT 투입 중 {stats.hot.squads}개 · SAFETY 대기 {stats.safety.squads}개 분대)
              </td>
            </tr>
          </tbody>
        </table>

        {/* 인원 집계 */}
        <div className="flex gap-3">
          <StatBox label="총 출동 인원" value={`${stats.total.personnel}명`} sub={unconf(stats.total.unconfirmedSquads)} color="#0f172a" />
          <StatBox label="HOT ZONE 투입 인원" value={`${stats.hot.personnel}명`} sub={unconf(stats.hot.unconfirmedSquads)} color="#b91c1c" />
          <StatBox label="SAFETY ZONE 대기 인원" value={`${stats.safety.personnel}명`} sub={unconf(stats.safety.unconfirmedSquads)} color="#047857" />
          <StatBox label="출동 분대" value={`${stats.total.squads}개`} sub={`HOT ${stats.hot.squads} · SAFETY ${stats.safety.squads}`} color="#334155" />
        </div>
        {stats.total.unconfirmedSquads > 0 && (
          <div className="rounded-lg px-4 py-2 text-lg font-bold" style={{ background: '#fef3c7', color: '#78350f' }}>
            ※ 인원 미확인 분대 {stats.total.unconfirmedSquads}개는 인원 합계에 포함되지 않았습니다.
          </div>
        )}

        {/* 구역별 최종 배치 */}
        <div className="grid grid-cols-2 gap-4">
          {(['hot', 'safety'] as const).map((z) => (
            <div key={z} className="rounded-xl border-2" style={{ borderColor: z === 'hot' ? '#b91c1c' : '#047857' }}>
              <div className="px-4 py-2 text-xl font-black text-white" style={{ background: z === 'hot' ? '#b91c1c' : '#047857' }}>
                {z === 'hot' ? 'HOT ZONE 최종 배치' : 'SAFETY ZONE 최종 배치'} · {stats[z].squads}개 분대 · {stats[z].personnel}명
              </div>
              <div className="flex flex-wrap gap-2 p-3">
                {op.order[z].length === 0 && <span className="text-lg text-slate-500">없음</span>}
                {op.order[z].map((id) => {
                  const g = groups.find((gg) => gg.squads.some((s) => s.info.id === id))!;
                  const s = g.squads.find((ss) => ss.info.id === id)!;
                  return (
                    <span key={id} className="flex items-center gap-2 rounded-lg border-2 py-1 pl-0 pr-3 text-lg font-bold"
                      style={{ borderColor: g.station.color }}>
                      <span className="h-8 w-2.5 rounded-l" style={{ background: g.station.color }} />
                      {g.station.name} {s.info.name} · {s.rt.headcount === null ? '미확인' : `${s.rt.headcount}명`}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* 소방서별 분대 현황 */}
        <div className="space-y-4">
          <div className="text-2xl font-black">소방서별 분대 현황</div>
          {groups.map(({ station, squads }) => {
            const placed = squads.filter((s) => s.rt.zone !== 'roster');
            const persons = placed.reduce((a, s) => a + (s.rt.headcount ?? 0), 0);
            const un = placed.filter((s) => s.rt.headcount === null).length;
            return (
              <div key={station.id} className="overflow-hidden rounded-xl border-2" style={{ borderColor: station.color }}>
                <div className="flex items-center justify-between px-4 py-2 text-white" style={{ background: station.color }}>
                  <span className="text-2xl font-black">{station.name}</span>
                  <span className="text-lg font-bold">
                    출동 {placed.length}/{squads.length}개 분대 · {persons}명{un > 0 ? ` (+미확인 ${un}개 분대)` : ''}
                  </span>
                </div>
                <table className="w-full table-fixed border-collapse text-lg">
                  <colgroup>
                    <col style={{ width: 150 }} />
                    <col style={{ width: 150 }} />
                    <col style={{ width: 100 }} />
                    <col style={{ width: 120 }} />
                    <col style={{ width: 220 }} />
                    <col style={{ width: 150 }} />
                    <col />
                  </colgroup>
                  <thead>
                    <tr className="bg-slate-100 text-left text-base">
                      <th className="border-b-2 border-slate-300 px-3 py-2">분대</th>
                      <th className="border-b-2 border-slate-300 px-3 py-2">최종 위치</th>
                      <th className="border-b-2 border-slate-300 px-3 py-2">인원</th>
                      <th className="border-b-2 border-slate-300 px-3 py-2">최초 투입</th>
                      <th className="border-b-2 border-slate-300 px-3 py-2">현재(최종) 회차</th>
                      <th className="border-b-2 border-slate-300 px-3 py-2">누적 작전 시간</th>
                      <th className="border-b-2 border-slate-300 px-3 py-2">회차별 작전 시간</th>
                    </tr>
                  </thead>
                  <tbody>
                    {squads.map(({ info, rt }) => {
                      const placedRow = rt.zone !== 'roster';
                      const last = latestSortieMs(rt, end);
                      return (
                        <tr key={info.id} className={placedRow ? '' : 'text-slate-400'}>
                          <td className="border-b border-slate-200 px-3 py-2 font-extrabold">
                            <span className="mr-2 inline-block h-4 w-4 rounded-sm align-[-2px]" style={{ background: station.color }} />
                            {info.name}
                          </td>
                          <td className="border-b border-slate-200 px-3 py-2 font-bold"
                            style={{ color: rt.zone === 'hot' ? '#b91c1c' : rt.zone === 'safety' ? '#047857' : undefined }}>
                            {zoneLabel(rt)}
                          </td>
                          <td className="border-b border-slate-200 px-3 py-2">{placedRow ? <Headcount v={rt.headcount} /> : '-'}</td>
                          <td className="border-b border-slate-200 px-3 py-2">{rt.firstDeployedAt ? formatClock(rt.firstDeployedAt) : '-'}</td>
                          <td className="border-b border-slate-200 px-3 py-2 font-bold">
                            {last === null ? '-' : rt.zone === 'hot' ? formatDuration(last) : `대기 중 (직전 ${formatDuration(last)})`}
                          </td>
                          <td className="border-b border-slate-200 px-3 py-2 font-extrabold">
                            {rt.firstDeployedAt ? formatDuration(totalOperationMs(rt, end)) : '-'}
                          </td>
                          <td className="border-b border-slate-200 px-3 py-2 text-base">
                            {rt.completedSorties.length
                              ? rt.completedSorties.map((ms, i) => `${i + 1}차 ${formatDuration(ms)}`).join(' · ')
                              : '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        <div className="border-t-2 border-slate-200 pt-3 text-base text-slate-500">
          시간 표기: 분:초 (1시간 이상은 시:분:초) · 작전 시간은 Hot Zone 투입 시간만 집계하며 Safety Zone 대기 시간은 제외 ·
          보고서 생성 {formatDateTime(Date.now())} · 디지털 소방 현장 지휘 시스템
        </div>
      </div>
    </div>
  );
});
