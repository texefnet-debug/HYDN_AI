import { defineConfig } from '@playwright/test';

export default defineConfig({
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:8080',
    headless: true,
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
  video: 'on-first-retry',
  },
  webServer: {
    command: 'npm run -s build && node tools/patch_vendor_misc.cjs && node node_modules/vite/bin/vite.js preview --port 8080 --strictPort',
    url: 'http://127.0.0.1:8080',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
  outputDir: 'playwright-report',
});
