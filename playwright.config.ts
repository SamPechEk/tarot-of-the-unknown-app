import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './src/tests/e2e',
  timeout: 60000,
  expect: { timeout: 10000 },
  workers: 2,
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    headless: true,
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
      args: ['--no-sandbox'],
    },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'PORT=4173 npm start',
    url: 'http://localhost:4173/api/health',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
})
