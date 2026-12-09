import { newOperationId, useStore } from '../state/store';

export function StartScreen() {
  const { dispatch } = useStore();
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold">화재 지휘 시스템</h1>
        <p className="mt-1 text-sm text-zinc-400">데모 버전 · 소방서·분대는 예시 데이터</p>
        <button
          type="button"
          onClick={() => dispatch({ type: 'startOperation', siteName: '', at: Date.now(), id: newOperationId() })}
          className="mt-6 h-14 w-full rounded bg-zinc-900 text-lg font-semibold text-white active:bg-zinc-700"
        >
          시작
        </button>
      </div>
    </div>
  );
}
