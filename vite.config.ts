import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { offlinePrecache } from './offline-plugin';

// 상대 경로(base: './')로 빌드하여 어떤 로컬 경로/정적 서버에서도 동작하도록 한다.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), offlinePrecache()],
});
