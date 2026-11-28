import { defineConfig, devices } from '@playwright/test'

// Used for local runs (`npm run test:local`). On Checkly, each file in checks/playwright/
// runs as its own Browser Check (see checks/playwright-checks.check.ts).
export default defineConfig({
  testDir: './checks/playwright',
  timeout: 60_000,
  retries: 0,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
  },
})
