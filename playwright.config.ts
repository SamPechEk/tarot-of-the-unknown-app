import { defineConfig } from '@playwright/test'
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4173'
export default defineConfig({
  testDir: './src/tests/e2e',
  testIgnore: '**/mobile.spec.ts',
  outputDir: 'test-results/regression',
  timeout: 60000,
  expect: { timeout: 10000 },
  workers: 2,
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    headless: true,
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    },
    trace: 'retain-on-failure',
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'PORT=4173 npm start',
        url: 'http://localhost:4173/api/health',
        reuseExistingServer: !process.env.CI,
        timeout: 30000,
      },
})
