import { AlertEscalationBuilder, CheckGroupV2, Frequency, RetryStrategyBuilder } from 'checkly/constructs'
import { emailChannel } from './alert-channels'
import { createUserApiCheck, type User } from './utils/create-user-api-check'
import usersFile from './data/users.json'

export const apiGroup = new CheckGroupV2('user-api-checks-group', {
  name: 'User API checks',
  activated: true,
  frequency: Frequency.EVERY_5M,
  locations: ['eu-west-1', 'us-east-1'],
  tags: ['api'],
  alertChannels: [emailChannel],
  // Required for the group's alert channels to be used. Without a group
  // escalation policy, CheckGroupV2 falls back to each check's own alert
  // settings, and the checks have no channels of their own. Alert after
  // 1 failed run (a run only counts as failed after its retry also fails).
  alertEscalationPolicy: AlertEscalationBuilder.runBasedEscalation(1),
  retryStrategy: RetryStrategyBuilder.fixedStrategy({
    baseBackoffSeconds: 30,
    maxRetries: 1,
    sameRegion: false,
  }),
})

// One API check per user in data/users.json. Add, edit or remove an entry and
// the next deploy creates, updates or deletes the matching check.
const users: User[] = usersFile.users
for (const user of users) {
  createUserApiCheck(user, apiGroup)
}
