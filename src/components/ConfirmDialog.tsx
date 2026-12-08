import type { ReactNode } from 'react';

interface Props {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, children, confirmLabel, danger, onConfirm, onCancel }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-full max-w-md rounded bg-white p-5">
        <div className="text-lg font-bold">{title}</div>
        {children && <div className="mt-2 text-base text-zinc-700">{children}</div>}
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onCancel} className="h-12 flex-1 rounded border border-zinc-300 text-base font-semibold active:bg-zinc-100">
            취소
          </button>
          <button type="button" onClick={onConfirm}
            className={`h-12 flex-1 rounded text-base font-semibold text-white ${danger ? 'bg-red-600 active:bg-red-800' : 'bg-zinc-900 active:bg-zinc-700'}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
