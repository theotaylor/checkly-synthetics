import { defineConfig, devices } from '@playwright/test'

// Used for local runs (`npm run test:local`). On Checkly, each file in checks/playwright/
// runs as its own check (see checks/playwright-checks.check.ts).
export default defineConfig({
  testDir: './checks/playwright',
  // Same files that Checkly turns into checks, so local runs match Checkly.
  testMatch: '**/*.spec.ts',
  timeout: 60_000,
  retries: 0,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
  },
})
