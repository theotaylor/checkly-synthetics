import { defineConfig } from 'checkly'
import { Frequency } from 'checkly/constructs'

export default defineConfig({
  projectName: 'Checkly Synthetics',
  logicalId: 'checkly-synthetics',
  repoUrl: 'https://github.com/theotaylor/checkly-synthetics',
  checks: {
    // Defaults for every check. Groups can override these.
    frequency: Frequency.EVERY_10M,
    locations: ['eu-west-1', 'us-east-1'],
    tags: ['synthetics'],
    runtimeId: '2026.04',
    // The CLI loads every *.check.ts file under checks/ to find checks and groups.
    checkMatch: 'checks/**/*.check.ts',
    ignoreDirectoriesMatch: [],
  },
  cli: {
    runLocation: 'eu-west-1',
  },
})
