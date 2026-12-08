import { useEffect, useState } from 'react';

/**
 * 화면 갱신용 "현재 시각". 경과 시간은 항상 Date.now() − 시작 시각으로 계산하므로
 * 이 훅은 다시 그리는 시점만 정한다(누적 카운트 아님). 초 경계에 맞춰 갱신하고,
 * 앱이 백그라운드에서 돌아오면 즉시 갱신한다.
 */
export function useNow(enabled = true): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    let timer: number;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      timer = window.setTimeout(tick, 1000 - (t % 1000) + 5);
    };
    tick();
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        window.clearTimeout(timer);
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [enabled]);

  return now;
}
