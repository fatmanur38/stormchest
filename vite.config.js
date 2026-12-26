import fs from 'node:fs';
import { defineConfig } from 'vite';

const page = (path) => new URL(`web/${path}`, import.meta.url).pathname;
/** The menu and the footer are written once, in web/parts. `~/` is the way back to the first page. */
const parts = {
  name: 'parts',
  transformIndexHtml: {
    order: 'pre',
    handler: (html, { path }) => {
      const up = '../'.repeat(path.split('/').length - 2);
      return html.replace(/<!--part:(\w+)-->/g, (_, name) => fs.readFileSync(page(`parts/${name}.html`), 'utf8')).replaceAll('~/', up || './');
    },
  },
};

export default defineConfig({
  root: 'web', worker: { format: 'es' }, base: './', define: { global: 'globalThis' }, plugins: [parts],
  build: {
    outDir: '../dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1500, assetsInlineLimit: 0,
    rollupOptions: { input: { index: page('index.html'), judge: page('judge/index.html'), chest: page('chest/index.html'), evidence: page('evidence/index.html') } },
  },
  server: { fs: { allow: ['..'] } },
});
