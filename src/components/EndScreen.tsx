import { useCallback, useEffect, useRef, useState } from 'react';
import { canShareFiles, downloadBlob, renderPng, shareOrDownload } from '../lib/exportImage';
import { reportFileName } from '../lib/filename';
import { formatDateTime, formatDurationKo } from '../lib/time';
import { computeStats } from '../state/operation';
import { useStore } from '../state/store';
import type { OperationState } from '../state/types';
import { ConfirmDialog } from './ConfirmDialog';
import { Report } from './Report';

type Phase = { kind: 'generating' } | { kind: 'ready'; blob: Blob; url: string } | { kind: 'error'; message: string };

interface Props {
  op: OperationState;
  onShowBoard: () => void;
}

export function EndScreen({ op, onShowBoard }: Props) {
  const { dispatch } = useStore();
  const reportRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>({ kind: 'generating' });
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmNew, setConfirmNew] = useState(false);
  const filename = reportFileName(op.siteName, op.endedAt!);
  const stats = computeStats(op);
  const shareSupported = canShareFiles();
  const runId = useRef(0);

  const generate = useCallback(async () => {
    const id = ++runId.current;
    setPhase({ kind: 'generating' });
    // 보고서 DOM이 그려진 다음 프레임에 캡처
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      if (!reportRef.current) throw new Error('보고서 화면을 찾을 수 없습니다.');
      const blob = await renderPng(reportRef.current);
      if (id !== runId.current) return;
      setPhase((prev) => {
        if (prev.kind === 'ready') URL.revokeObjectURL(prev.url);
        return { kind: 'ready', blob, url: URL.createObjectURL(blob) };
      });
      dispatch({ type: 'imageGenerated', at: Date.now() });
    } catch (e) {
      if (id !== runId.current) return;
      setPhase({ kind: 'error', message: (e as Error)?.message || '알 수 없는 오류' });
    }
  }, [dispatch]);

  useEffect(() => {
    void generate();
  }, [generate]);

  const save = () => {
    if (phase.kind !== 'ready') return;
    downloadBlob(phase.blob, filename);
    dispatch({ type: 'imageSaved', at: Date.now() });
    setNotice('PNG 파일 저장을 요청했습니다. 태블릿의 다운로드(내 파일) 폴더를 확인하세요.');
  };

  const share = async () => {
    if (phase.kind !== 'ready') return;
    const r = await shareOrDownload(phase.blob, filename);
    if (r === 'cancelled') return setNotice('공유를 취소했습니다.');
    dispatch({ type: 'imageSaved', at: Date.now() });
    setNotice(r === 'shared' ? '공유 메뉴로 전달했습니다.' : '이 기기는 공유를 지원하지 않아 파일로 저장했습니다.');
  };

  const btn = 'h-16 w-full rounded-xl text-xl font-extrabold disabled:opacity-40';

  return (
    <div className="flex h-full flex-col bg-slate-200">
      <header className="flex items-center justify-between bg-slate-900 px-5 py-3 text-white">
        <div>
          <div className="text-sm font-bold text-red-300">작전 종료</div>
          <div className="text-3xl font-black">{op.siteName}</div>
        </div>
        <div className="tabular text-right text-lg font-semibold text-slate-200">
          <div>시작 {formatDateTime(op.startedAt)}</div>
          <div>종료 {formatDateTime(op.endedAt!)} · 총 {formatDurationKo(op.endedAt! - op.startedAt)}</div>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_22rem] gap-3 p-3">
        {/* 미리보기 */}
        <div className="min-h-0 overflow-auto rounded-xl border-4 border-slate-700 bg-slate-500 p-3" aria-label="보고 이미지 미리보기">
          {phase.kind === 'generating' && (
            <div className="flex h-full items-center justify-center text-2xl font-bold text-white">보고용 이미지를 생성하는 중…</div>
          )}
          {phase.kind === 'error' && (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-white">
              <div className="text-2xl font-black">이미지 생성에 실패했습니다</div>
              <div className="text-lg">{phase.message}</div>
              <div className="text-base">작전 기록은 그대로 보존되어 있습니다. 다시 시도하세요.</div>
              <button type="button" onClick={generate} className="h-16 w-64 rounded-xl bg-white text-xl font-extrabold text-slate-900">
                다시 생성
              </button>
            </div>
          )}
          {phase.kind === 'ready' && (
            <img src={phase.url} alt="작전 종료 보고 이미지" className="mx-auto w-full max-w-[1280px] bg-white shadow-xl" data-testid="report-preview" />
          )}
        </div>

        {/* 작업 */}
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto">
          <div className="rounded-xl bg-white p-4">
            <div className="text-base font-bold text-slate-500">최종 집계</div>
            <div className="mt-1 text-xl font-extrabold">총 출동 {stats.total.personnel}명 · {stats.total.squads}개 분대</div>
            <div className="text-lg font-bold text-red-700">HOT {stats.hot.personnel}명 · {stats.hot.squads}개 분대</div>
            <div className="text-lg font-bold text-emerald-700">SAFETY {stats.safety.personnel}명 · {stats.safety.squads}개 분대</div>
            {stats.total.unconfirmedSquads > 0 && (
              <div className="mt-1 rounded bg-amber-100 px-2 py-1 font-bold text-amber-900">인원 미확인 {stats.total.unconfirmedSquads}개 분대</div>
            )}
            <div className="mt-2 break-all text-sm text-slate-500">{filename}</div>
          </div>

          <button type="button" onClick={save} disabled={phase.kind !== 'ready'} className={`${btn} bg-sky-700 text-white active:bg-sky-900`}>
            PNG 저장
          </button>
          <button type="button" onClick={share} disabled={phase.kind !== 'ready'} className={`${btn} bg-slate-800 text-white active:bg-slate-950`}>
            {shareSupported ? '공유하기' : '공유 (미지원 → 파일 저장)'}
          </button>
          <button type="button" onClick={generate} disabled={phase.kind === 'generating'}
            className={`${btn} border-2 border-slate-400 bg-white text-slate-700 active:bg-slate-100`}>
            이미지 다시 생성
          </button>
          {notice && <div className="rounded-lg bg-sky-100 px-3 py-2 text-base font-bold text-sky-900" role="status">{notice}</div>}

          <div className="mt-auto space-y-3 pt-2">
            <button type="button" onClick={onShowBoard} className={`${btn} border-2 border-slate-400 bg-white text-slate-700 active:bg-slate-100`}>
              지휘 화면 보기 (읽기 전용)
            </button>
            <button type="button" onClick={() => setConfirmNew(true)} disabled={!op.imageGeneratedAt}
              className={`${btn} bg-red-600 text-white active:bg-red-800`}>
              새 작전 시작
            </button>
            {!op.imageGeneratedAt && <div className="text-center text-sm text-slate-600">이미지 생성이 완료되어야 새 작전을 시작할 수 있습니다.</div>}
          </div>
        </div>
      </div>

      {/* 캡처 전용 보고서: 화면 밖에 전체 높이로 그린다 (스크롤 없음 → 누락 없음) */}
      <div aria-hidden style={{ position: 'fixed', left: -20000, top: 0, pointerEvents: 'none' }}>
        <Report ref={reportRef} op={op} />
      </div>

      <ConfirmDialog
        open={confirmNew}
        title="새 작전 시작"
        tone="danger"
        confirmLabel="현재 기록 지우고 새 작전"
        onCancel={() => setConfirmNew(false)}
        onConfirm={() => dispatch({ type: 'discardOperation' })}
      >
        {op.imageSavedAt ? (
          <p>종료된 작전 「{op.siteName}」의 기록을 태블릿에서 지우고 새 작전을 시작합니다.</p>
        ) : (
          <>
            <p className="font-extrabold text-red-700">아직 보고 이미지를 저장하거나 공유하지 않았습니다.</p>
            <p className="mt-2">계속하면 「{op.siteName}」 작전 기록이 삭제되어 이미지를 다시 만들 수 없습니다. 먼저 [PNG 저장] 또는 [공유하기]를 권장합니다.</p>
          </>
        )}
      </ConfirmDialog>
    </div>
  );
}
