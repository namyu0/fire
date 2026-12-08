import { toCanvas } from 'html-to-image';

/**
 * 보고서 DOM → PNG Blob.
 * 태블릿 브라우저의 캔버스 크기 제한(특히 iPad Safari ≈ 1,670만 픽셀)을 넘지 않도록
 * 분대 수가 많아 이미지가 길어질수록 해상도 배율을 자동으로 낮춘다.
 */
const MAX_AREA = 16_000_000;
const MAX_SIDE = 16_000;

export async function renderPng(node: HTMLElement): Promise<Blob> {
  const width = node.scrollWidth;
  const height = node.scrollHeight;
  const ratio = Math.min(2, Math.sqrt(MAX_AREA / (width * height)), MAX_SIDE / height, MAX_SIDE / width);
  const canvas = await toCanvas(node, {
    width,
    height,
    pixelRatio: ratio,
    backgroundColor: '#ffffff',
    skipFonts: true, // 웹폰트 미사용(시스템 폰트) → 외부 리소스 요청 없음
  });
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b && b.size > 0 ? resolve(b) : reject(new Error('PNG 변환에 실패했습니다.'))), 'image/png'),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export type ShareResult = 'shared' | 'downloaded' | 'cancelled';

/** 태블릿 공유 메뉴 호출. 공유(파일 공유) 미지원 시 파일 다운로드로 대체 */
export async function shareOrDownload(blob: Blob, filename: string): Promise<ShareResult> {
  const file = new File([blob], filename, { type: 'image/png' });
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled';
      // 그 밖의 공유 실패는 다운로드로 대체
    }
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}

export function canShareFiles(): boolean {
  try {
    const f = new File([new Blob(['x'])], 'x.png', { type: 'image/png' });
    return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [f] });
  } catch {
    return false;
  }
}
