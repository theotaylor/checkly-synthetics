import { EmailAlertChannel } from 'checkly/constructs'

// Emails when a check fails, and again when it recovers.
export const emailChannel = new EmailAlertChannel('raccoon-email-alerts', {
  address: 'raccoon@checklyhq.com',
  sendFailure: true,
  sendRecovery: true,
  sendDegraded: false,
})
