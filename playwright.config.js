import { defineConfig } from '@playwright/test';

// `offline` blocks every address but this site, so its result never depends on Stellar, a publisher or a map server.
// `live` sends real testnet transactions. CHANNEL=chrome uses the Chrome already installed.
const chromium = { channel: process.env.CHANNEL, launchOptions: { args: ['--enable-unsafe-swiftshader'] } };
export default defineConfig({
  testDir: 'e2e', fullyParallel: true, timeout: 60000, workers: process.env.CI ? 2 : 4, reporter: 'list', outputDir: 'tmp/e2e',
  use: { actionTimeout: 60000, baseURL: 'http://localhost:4189' },
  webServer: { command: 'npx vite preview --port 4189 --strictPort --bypass-lock', port: 4189, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'offline', testMatch: /offline/, use: chromium }, { name: 'live', testMatch: /live/, timeout: 240000, use: chromium },
    // Not part of the usual run: npx playwright install firefox webkit, then --project=firefox --project=webkit
    { name: 'firefox', testMatch: /offline/, use: { browserName: 'firefox' } }, { name: 'webkit', testMatch: /offline/, use: { browserName: 'webkit' } },
  ],
});
