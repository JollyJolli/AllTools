import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    browserName: (process.env.BROWSER_NAME as 'chromium' | 'firefox' | 'webkit') || 'chromium',
    channel:
      process.env.CI ||
      process.env.BROWSER_NAME === 'firefox' ||
      process.env.BROWSER_NAME === 'webkit'
        ? undefined
        : process.env.BROWSER_CHANNEL || 'chrome',
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
  },
  reporter: 'list',
});
