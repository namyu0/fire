import { fileStamp } from './time';

/** 작전종료_현장명_날짜_시간.png (파일명에 쓸 수 없는 문자는 제거) */
export function reportFileName(siteName: string, endedAt: number): string {
  const safe =
    siteName
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 40) || '현장';
  const { date, time } = fileStamp(endedAt);
  return `작전종료_${safe}_${date}_${time}.png`;
}
