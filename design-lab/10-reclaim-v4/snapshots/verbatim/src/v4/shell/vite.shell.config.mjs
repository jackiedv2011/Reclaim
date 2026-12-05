// Builder A's private dev config: same as 10-reclaim-v4/vite.config.ts, plus missing CSS imports (other builders' files
// not written yet) resolve to an empty stylesheet so the shell keeps loading.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
const root = 'C:/Users/g0dpl/Documents/Projects/AP-Leak-Finder/design-lab/10-reclaim-v4';
export default defineConfig({
  root,
  plugins: [react(), {
    name: 'missing-css',
    enforce: 'pre',
    resolveId(id, importer) {
      if (id.endsWith('.css') && importer && id.startsWith('.') && !existsSync(resolve(dirname(importer), id))) return '\0empty.css';
    },
    load(id) { if (id === '\0empty.css') return ''; },
  }],
  css: { postcss: {} },
});
