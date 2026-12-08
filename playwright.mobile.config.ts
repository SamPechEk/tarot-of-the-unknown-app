import { defineConfig } from '@playwright/test'
import base from './playwright.config'

export default defineConfig({
  ...base,
  testMatch: 'mobile.spec.ts',
  testIgnore: [],
  outputDir: 'test-results/mobile',
  reporter: [['list'], ['json', { outputFile: 'test-results/mobile-results.json' }]],
  projects: ['chromium', 'webkit'].flatMap((browserName) =>
    [360, 390, 430].map((width) => ({
      name: `${browserName}-${width}`,
      use: {
        ...base.use,
        browserName: browserName as 'chromium' | 'webkit',
        viewport: { width, height: 900 },
        deviceScaleFactor: width === 360 ? 2 : 3,
        isMobile: true,
        hasTouch: true,
        launchOptions:
          browserName === 'webkit'
            ? { executablePath: undefined, args: [] }
            : base.use?.launchOptions,
      },
    })),
  ),
})
