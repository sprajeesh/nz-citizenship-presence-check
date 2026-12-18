import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
// Set E2E_BASE_URL to run against an already running server (for example the Workers preview).
const EXTERNAL = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: EXTERNAL ?? `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    // The page-load entrance animation is skipped under reduced motion. Without this, axe samples
    // colours mid-fade and reports false contrast failures.
    reducedMotion: 'reduce',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: EXTERNAL
    ? undefined
    : {
        command: `npx next dev -p ${PORT}`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
