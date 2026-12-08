import type { ReactNode } from 'react';

interface Props {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'neutral';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, children, confirmLabel, cancelLabel = '취소', tone = 'neutral', onConfirm, onCancel }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">
        <div className={`rounded-t-2xl px-6 py-4 text-2xl font-extrabold text-white ${tone === 'danger' ? 'bg-red-700' : 'bg-slate-800'}`}>
          {title}
        </div>
        <div className="px-6 py-5 text-lg text-slate-800">{children}</div>
        <div className="flex gap-3 px-6 pb-6">
          <button type="button" onClick={onCancel}
            className="h-16 flex-1 rounded-xl border-2 border-slate-300 bg-white text-xl font-bold text-slate-700 active:bg-slate-100">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm}
            className={`h-16 flex-1 rounded-xl text-xl font-extrabold text-white ${tone === 'danger' ? 'bg-red-600 active:bg-red-800' : 'bg-slate-800 active:bg-slate-950'}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
