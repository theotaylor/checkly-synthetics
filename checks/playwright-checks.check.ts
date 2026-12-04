import { AlertEscalationBuilder, CheckGroupV2, Frequency, RetryStrategyBuilder } from 'checkly/constructs'
import { emailChannel } from './alert-channels'

// Every *.spec.ts file in checks/playwright/ becomes its own check in this
// group on the next `npx checkly deploy`:
//   *.multistep.spec.ts  tests that only call APIs (`request`) -> Multistep Checks
//   any other *.spec.ts  tests that use a browser (`page`)     -> Browser Checks
export const playwrightGroup = new CheckGroupV2('playwright-checks-group', {
  name: 'Playwright checks',
  activated: true,
  frequency: Frequency.EVERY_10M,
  locations: ['eu-west-1', 'us-east-1'],
  tags: ['playwright'],
  alertChannels: [emailChannel],
  // Required for the group's alert channels to be used. Without a group
  // escalation policy, CheckGroupV2 falls back to each check's own alert
  // settings, and the checks have no channels of their own. Alert after
  // 1 failed run (a run only counts as failed after its retry also fails).
  alertEscalationPolicy: AlertEscalationBuilder.runBasedEscalation(1),
  // Retry once from another region before alerting, so a single network blip
  // doesn't wake anyone up.
  retryStrategy: RetryStrategyBuilder.fixedStrategy({
    baseBackoffSeconds: 30,
    maxRetries: 1,
    sameRegion: false,
  }),
  browserChecks: {
    testMatch: 'playwright/**/!(*.multistep).spec.ts',
  },
  multiStepChecks: {
    testMatch: 'playwright/**/*.multistep.spec.ts',
  },
})
