import { CheckGroupV2, Frequency, RetryStrategyBuilder } from 'checkly/constructs'
import { emailChannel } from './alert-channels'

// Every *.spec.ts file in checks/playwright/ becomes its own Browser Check in
// this group. Drop a new test file in that folder and the next
// `npx checkly deploy` picks it up. No other code changes are needed.
export const playwrightGroup = new CheckGroupV2('playwright-checks-group', {
  name: 'Playwright checks',
  activated: true,
  frequency: Frequency.EVERY_10M,
  locations: ['eu-west-1', 'us-east-1'],
  tags: ['playwright'],
  alertChannels: [emailChannel],
  // Retry once from another region before alerting, so a single network blip
  // doesn't wake anyone up.
  retryStrategy: RetryStrategyBuilder.fixedStrategy({
    baseBackoffSeconds: 30,
    maxRetries: 1,
    sameRegion: false,
  }),
  browserChecks: {
    testMatch: 'playwright/**/*.spec.ts',
  },
})
