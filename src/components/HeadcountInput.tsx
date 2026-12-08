import { useEffect, useState } from 'react';
import { noDrag } from '../lib/noDrag';

interface Props {
  value: number | null;
  onChange: (v: number | null) => void;
  disabled?: boolean;
  /** 미확인 상태 강조 (Hot Zone 방금 투입 등) */
  emphasize?: boolean;
  label: string;
}

const MAX = 99;

/**
 * 인원수 입력: 숫자만 허용. 빈 칸 = 미확인(null), "0" = 0명 (구분 유지).
 * 장갑을 낀 손으로도 조작할 수 있도록 큰 −/+ 버튼을 함께 제공한다.
 * 비차단 방식: 팝업 없이 카드 안에서 바로 입력하며, 입력 중에도 타이머는 계속 진행된다.
 */
export function HeadcountInput({ value, onChange, disabled, emphasize, label }: Props) {
  const [draft, setDraft] = useState(value === null ? '' : String(value));
  useEffect(() => setDraft(value === null ? '' : String(value)), [value]);

  const commit = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, 2);
    setDraft(digits);
    onChange(digits === '' ? null : Math.min(MAX, parseInt(digits, 10)));
  };

  const step = (d: number) => {
    if (value === null) onChange(d > 0 ? 1 : 0);
    else onChange(Math.max(0, Math.min(MAX, value + d)));
  };

  const unconfirmed = value === null;
  const btn =
    'h-11 w-10 shrink-0 rounded-lg border-2 border-slate-300 bg-white text-2xl font-bold leading-none text-slate-700 active:bg-slate-200 disabled:opacity-40';

  return (
    <div className="@container" {...noDrag}>
    <div className="flex items-center justify-end gap-1">
      <span className="mr-auto hidden whitespace-nowrap text-sm font-bold text-slate-500 @[12.5rem]:inline">인원</span>
      <button type="button" className={btn} onClick={() => step(-1)} disabled={disabled || value === 0}
        aria-label={`${label} 인원 감소`}>
        −
      </button>
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          enterKeyHint="done"
          value={draft}
          disabled={disabled}
          placeholder="미확인"
          aria-label={`${label} 인원수`}
          onChange={(e) => commit(e.target.value)}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          className={`tabular h-11 w-14 rounded-lg border-2 text-center text-2xl font-extrabold outline-none placeholder:text-base placeholder:font-bold focus:border-sky-600 focus:ring-2 focus:ring-sky-300 ${
            unconfirmed
              ? `${emphasize ? 'border-amber-500 bg-amber-100' : 'border-amber-400 bg-amber-50'} placeholder:text-amber-700`
              : 'border-slate-400 bg-white text-slate-900'
          }`}
        />
      </div>
      <button type="button" className={btn} onClick={() => step(1)} disabled={disabled || value === MAX}
        aria-label={`${label} 인원 증가`}>
        +
      </button>
      <span className="ml-0.5 text-base font-bold text-slate-600">명</span>
    </div>
    </div>
  );
}
