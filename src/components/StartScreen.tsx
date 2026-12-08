import { useState } from 'react';
import { newOperationId, useStore } from '../state/store';

export function StartScreen() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const valid = name.trim().length > 0;
  const start = () => valid && dispatch({ type: 'startOperation', siteName: name, at: Date.now(), id: newOperationId() });

  return (
    <div className="flex h-full items-center justify-center bg-slate-900 p-8">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-2xl">
        <div className="text-base font-bold text-red-700">부산소방재난본부</div>
        <h1 className="mt-1 text-4xl font-black text-slate-900">디지털 소방 현장 지휘 시스템</h1>
        <p className="mt-2 text-lg text-slate-600">재난 현장명을 입력하고 작전을 시작하세요.</p>
        <label className="mt-6 block text-lg font-bold text-slate-700" htmlFor="site">재난 현장명</label>
        <input
          id="site"
          value={name}
          autoFocus
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && start()}
          placeholder="예: 동래구 온천동 상가 화재"
          className="mt-2 h-16 w-full rounded-xl border-4 border-slate-300 px-4 text-2xl font-bold outline-none focus:border-sky-600"
        />
        <button
          type="button"
          disabled={!valid}
          onClick={start}
          className="mt-6 h-20 w-full rounded-xl bg-red-600 text-3xl font-black text-white active:bg-red-800 disabled:bg-slate-300"
        >
          작전 시작
        </button>
        <p className="mt-4 text-sm text-slate-500">
          작전 중 상태는 이 태블릿에만 임시 저장되며, 앱이 종료되어도 다시 열면 복구됩니다. 인터넷 연결이 필요 없습니다.
        </p>
      </div>
    </div>
  );
}
