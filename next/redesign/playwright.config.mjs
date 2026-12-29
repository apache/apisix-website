import { defineConfig } from '@playwright/test';

const port = 4398;
const baseURL = 'http://127.0.0.1:' + port;
export default defineConfig({
  testDir: './tests',
  reporter: 'line',
  timeout: 60000,
  workers: 1,
  use: {
    baseURL,
    permissions: ['clipboard-read', 'clipboard-write'],
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node scripts/preview.mjs',
    env: { PORT: String(port) },
    url: baseURL + '/docs/',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 920 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
