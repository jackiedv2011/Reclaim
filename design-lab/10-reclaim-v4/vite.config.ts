import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Standalone V4 (verbatim references) preview: root is this folder; empty postcss keeps the repo's Tailwind out.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  // Its own pre-bundle cache: sharing the app's node_modules/.vite would rebuild it under the running app (504 Outdated Optimize Dep).
  cacheDir: fileURLToPath(new URL('../../node_modules/.vite-reclaim-v4', import.meta.url)),
  plugins: [react()],
  server: { port: 5541 },
  css: { postcss: {} },
});
