import { defineConfig } from '@playwright/test'

/**
 * Visual smoke config — headless Chromium against a production build of the
 * site (`bun run build && bun run start`), started by webServer below.
 * Run with: bunx playwright test --config=tests/visual/playwright.config.ts
 */
export default defineConfig({
    testDir: '.',
    testMatch: 'visual-smoke.pw.ts',
    timeout: 30_000,
    fullyParallel: false,
    workers: 1,
    retries: 0,
    use: {
        baseURL: process.env.SMOKE_BASE_URL ?? 'http://localhost:3111',
        viewport: { width: 1440, height: 900 },
        headless: true,
    },
    webServer: process.env.SMOKE_BASE_URL
        ? undefined
        : {
              command: 'bun run start --port 3111 --hostname 127.0.0.1',
              url: 'http://127.0.0.1:3111',
              reuseExistingServer: true,
              timeout: 120_000,
          },
    reporter: [['list'], ['html', { open: 'never' }]],
})
