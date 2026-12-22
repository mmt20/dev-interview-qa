import { defineConfig, devices } from '@playwright/test';

const externalBaseUrl = process.env.BASE_URL;
const baseURL = externalBaseUrl ?? 'http://127.0.0.1:3100';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  ...(externalBaseUrl
    ? {}
    : {
        webServer: {
          command: 'corepack pnpm exec next start -p 3100',
          url: 'http://127.0.0.1:3100/api/version',
          reuseExistingServer: !process.env.CI,
          timeout: 60_000,
        },
      }),
});
