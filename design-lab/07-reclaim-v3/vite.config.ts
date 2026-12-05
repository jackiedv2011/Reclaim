import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Standalone V3 preview: root is this folder; empty postcss keeps the repo's Tailwind out.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  server: { port: 5540 },
  css: { postcss: {} },
});
