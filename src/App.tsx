import { useEffect, useState } from 'react';
import { CommandBoard } from './components/CommandBoard';
import { ConfirmDialog } from './components/ConfirmDialog';
import { EndScreen } from './components/EndScreen';
import { StartScreen } from './components/StartScreen';
import { formatClock } from './lib/time';
import { useNow } from './lib/useNow';
import { computeStats } from './state/operation';
import { useStore } from './state/store';

export default function App() {
  const { operation: op, restored, dispatch } = useStore();
  const now = useNow(op?.status === 'active');
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [view, setView] = useState<'result' | 'board'>('result');

  // 복원 안내는 8초 후 자동으로 닫는다
  useEffect(() => {
    if (!restored) return;
    const t = setTimeout(() => dispatch({ type: 'dismissRestored' }), 8000);
    return () => clearTimeout(t);
  }, [restored, dispatch]);

  if (!op) return <><StartScreen /><PortraitWarning /></>;

  if (op.status === 'ended' && view === 'result') {
    return <><EndScreen op={op} onShowBoard={() => setView('board')} /><PortraitWarning /></>;
  }

  const stats = computeStats(op);
  return (
    <>
      <CommandBoard
        op={op}
        now={now}
        onRequestEnd={() => (op.status === 'active' ? setConfirmEnd(true) : setView('result'))}
      />

      {restored && op.status === 'active' && (
        <button type="button" onClick={() => dispatch({ type: 'dismissRestored' })}
          className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-sky-800 px-6 py-3 text-lg font-bold text-white shadow-2xl">
          진행 중이던 작전을 복원했습니다 (시작 {formatClock(op.startedAt)}) · 타이머 계속 진행 ✕
        </button>
      )}

      <ConfirmDialog
        open={confirmEnd}
        title="작전을 종료하시겠습니까?"
        tone="danger"
        confirmLabel="작전 종료 확정"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          setView('result');
          dispatch({ type: 'end', at: Date.now() });
        }}
      >
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            종료 시각이 확정되고, HOT ZONE에서 작전 중인 <b>{stats.hot.squads}개 분대</b>의 타이머가 모두 정지됩니다.
          </li>
          <li>종료 후에는 분대 이동과 인원 수정을 할 수 없습니다.</li>
          <li>최종 보고용 PNG 이미지가 자동으로 생성됩니다.</li>
        </ul>
        {stats.total.unconfirmedSquads > 0 && (
          <div className="mt-3 rounded-lg bg-amber-100 px-3 py-2 font-bold text-amber-900">
            인원 미확인 분대가 {stats.total.unconfirmedSquads}개 있습니다. 보고서에 '미확인'으로 표시됩니다.
          </div>
        )}
      </ConfirmDialog>
      <PortraitWarning />
    </>
  );
}

function PortraitWarning() {
  return (
    <div className="portrait-warning fixed inset-0 z-[100] items-center justify-center bg-slate-900 p-8 text-center text-3xl font-black text-white">
      태블릿을 가로 방향으로 돌려 주세요
    </div>
  );
}
