import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 1,
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 1280, height: 720 },
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'pnpm --filter @recall/api dev',
      port: 3001,
      reuseExistingServer: true,
    },
    {
      command: 'pnpm --filter @recall/web dev',
      port: 5173,
      reuseExistingServer: true,
    },
  ],
});
