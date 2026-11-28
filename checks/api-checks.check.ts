import { CheckGroupV2, Frequency, RetryStrategyBuilder } from 'checkly/constructs'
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
