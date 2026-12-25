import { defineConfig } from 'vite';

export default defineConfig({
  root: 'web', worker: { format: 'es' }, base: './', define: { global: 'globalThis' },
  build: { outDir: '../dist', emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1500 },
  server: { fs: { allow: ['..'] } },
});
