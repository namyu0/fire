import type { Plugin } from 'vite';

/**
 * 빌드 결과물 전체를 미리 캐시하는 서비스 워커(sw.js)를 생성한다.
 * 최초 1회 접속(설치) 후에는 인터넷 없이 앱이 열린다. 외부 라이브러리 불필요.
 */
export function offlinePrecache(): Plugin {
  return {
    name: 'offline-precache',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = ['./', ...Object.keys(bundle).map((f) => `./${f}`), './manifest.webmanifest', './icon.svg'];
      const version = Date.now().toString(36);
      const sw = `// 자동 생성 파일 — 수정하지 마세요
const CACHE = 'fgc-${version}';
const FILES = ${JSON.stringify([...new Set(files)])};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 캐시 우선: 네트워크가 없어도 즉시 응답
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit ||
      fetch(e.request).catch(() => (e.request.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sw });
    },
  };
}
