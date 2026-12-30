import { createHash } from 'node:crypto';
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
      return html.replace(/<!--part:(\w+)-->/g, (_, name) => fs.readFileSync(page(`parts/${name}.html`), 'utf8'))
        // The menu names the page it is on. The first page is "How it works".
        .replace(`<a href="~${path.replace('index.html', '')}"`, (link) => `${link} aria-current="page"`)
        .replace(...(up ? ['', ''] : ['<a href="~/#rules"', '<a href="~/#rules" aria-current="page"']))
        .replaceAll('~/', up || './');
    },
  },
};

/** Writes sw.js with the files the chest page needs to open without a connection. */
const offlinePage = {
  name: 'offline-page', enforce: 'post',
  generateBundle(_, bundle) {
    const files = new Set(['chest/']);
    const take = (name) => {
      if (files.has(name) || !bundle[name]) return;
      files.add(name);
      bundle[name].imports?.forEach(take);
      bundle[name].viteMetadata?.importedCss.forEach(take);
    };
    const all = Object.values(bundle);
    take(all.find((f) => f.type === 'chunk' && f.isEntry && f.name === 'chest').fileName);
    // The pictures that stand in for the live model, and the Latin letters.
    const page = String(bundle['chest/index.html']?.source ?? '');
    for (const f of all) if (/(calm|paid|grain)-[\w-]+\.webp$|sans-latin-wdth[\w-]+\.woff2$/.test(f.fileName) || page.includes(f.fileName)) take(f.fileName);
    const name = createHash('sha256').update(page + [...files].sort().join()).digest('hex').slice(0, 12);
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: fs.readFileSync(new URL('web/sw.js', import.meta.url), 'utf8').replace('/* files */ []', JSON.stringify([...files])).replace('/* name */', name) });
  },
};

export default defineConfig({
  root: 'web', worker: { format: 'es' }, base: './', define: { global: 'globalThis' }, plugins: [parts, offlinePage],
  build: {
    outDir: '../dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1500, assetsInlineLimit: 0,
    rollupOptions: { input: { index: page('index.html'), judge: page('judge/index.html'), chest: page('chest/index.html'), evidence: page('evidence/index.html'), give: page('give/index.html'), check: page('check/index.html') } },
  },
  server: { fs: { allow: ['..'] } },
});
