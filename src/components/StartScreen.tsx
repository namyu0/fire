import { useState } from 'react';
import { newOperationId, useStore } from '../state/store';

export function StartScreen() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const valid = name.trim().length > 0;
  const start = () => valid && dispatch({ type: 'startOperation', siteName: name, at: Date.now(), id: newOperationId() });

  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="w-full max-w-md">
        <label className="block text-base font-semibold" htmlFor="site">현장명</label>
        <input
          id="site"
          value={name}
          autoFocus
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && start()}
          className="mt-2 h-14 w-full rounded border border-zinc-300 bg-white px-3 text-xl outline-none focus:border-zinc-900"
        />
        <button type="button" disabled={!valid} onClick={start}
          className="mt-3 h-14 w-full rounded bg-zinc-900 text-lg font-semibold text-white active:bg-zinc-700 disabled:bg-zinc-300">
          시작
        </button>
      </div>
    </div>
  );
}
