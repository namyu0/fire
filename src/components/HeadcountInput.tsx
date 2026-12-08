import { useEffect, useState } from 'react';
import { noDrag } from '../lib/noDrag';

interface Props {
  value: number | null;
  onChange: (v: number | null) => void;
  disabled?: boolean;
  label: string;
}

/**
 * 인원수 입력. 누르면 태블릿 숫자 키패드가 뜬다(inputMode="numeric").
 * 빈 칸 = 미입력(null), "0" = 0명.
 */
export function HeadcountInput({ value, onChange, disabled, label }: Props) {
  const [draft, setDraft] = useState(value === null ? '' : String(value));
  useEffect(() => setDraft(value === null ? '' : String(value)), [value]);

  return (
    <label className="flex items-center gap-1.5" {...noDrag}>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={2}
        enterKeyHint="done"
        autoComplete="off"
        value={draft}
        disabled={disabled}
        aria-label={`${label} 인원수`}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 2);
          setDraft(digits);
          onChange(digits === '' ? null : parseInt(digits, 10));
        }}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        className={`tabular h-11 w-14 rounded border text-center text-xl font-semibold outline-none focus:border-zinc-900 disabled:bg-transparent ${
          value === null ? 'border-zinc-400 bg-zinc-50' : 'border-zinc-300 bg-white'
        }`}
      />
      <span className="text-sm text-zinc-500">명</span>
    </label>
  );
}
