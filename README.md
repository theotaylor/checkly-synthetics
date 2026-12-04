# Checkly Synthetics

This repo holds all of our synthetic monitoring, managed as code with the [Checkly CLI](https://www.checklyhq.com/docs/cli/).
Everything in Checkly (checks, groups and alerts) is defined here, and `npx checkly deploy` syncs it to the account.

## What it sets up

| Group | Checks | Runs every |
|---|---|---|
| **Playwright checks** | `shop-checkout.spec.ts` (Browser check), `pokemon-type.multistep.spec.ts` (Multistep check) | 10 min |
| **User API checks** | One API check per user in `checks/data/users.json` | 5 min |

All checks run from **eu-west-1** (Ireland) and **us-east-1** (N. Virginia). A failed run is retried once from the other location before it counts as failed.

Each user API check calls the user's `profile_url` with `Authorization: Bearer <API_TOKEN>`. It then asserts that:
- the status code is **200**
- the response's **`id`** and **`name`** match the values in `users.json`

## Alerts

When a check fails, an email goes to **raccoon@checklyhq.com**. A second email follows when it recovers. Both groups use the same email channel, so every check in them, including new ones, alerts the same way.

**Change the email address:** edit `address` in `checks/alert-channels.ts` and deploy.

```ts
export const emailChannel = new EmailAlertChannel('raccoon-email-alerts', {
  address: 'raccoon@checklyhq.com', // ← change this
  ...
})
```

To email more than one address, create another `EmailAlertChannel` in the same file and add it to `alertChannels` in both group files (`checks/playwright-checks.check.ts` and `checks/api-checks.check.ts`).

Each group also sets `alertEscalationPolicy`. Leave it in place: without it, Checkly ignores the group's alert channels and no emails are sent.

## Project layout

```
checkly.config.ts                  project-wide settings (runtime, default locations, which files to load)
playwright.config.ts               only used to run the tests on your own machine
checks/
├── playwright/                    ← all Playwright tests live here
│   ├── shop-checkout.spec.ts             uses a browser (`page`)       → Browser check
│   └── pokemon-type.multistep.spec.ts    only calls APIs (`request`)   → Multistep check
├── playwright-checks.check.ts     "Playwright checks" group: turns each test above into a check
├── data/users.json                ← the users to monitor
├── api-checks.check.ts            "User API checks" group: one check per user in users.json
├── utils/create-user-api-check.ts reusable function that builds a user API check
└── alert-channels.ts              the email alert channel
```

## First-time setup

You need Node.js 22.13 or newer (required by the Checkly CLI).

```bash
git clone https://github.com/theotaylor/checkly-synthetics.git
cd checkly-synthetics
npm install
npx playwright install chromium   # only needed to run the tests on your machine
npx checkly login                 # opens a browser to log in to your Checkly account
```

Then store the API token in Checkly as a **secret** environment variable. Its value is hidden in the Checkly UI and in check results, and it never goes in this repo:

```bash
npx checkly env add API_TOKEN --secret      # asks for the value in a hidden prompt
```

Paste only the token, without the word `Bearer`. Leaving the value off the command line keeps it out of your shell history. To replace the token later (for example after rotating it), run `npx checkly env update API_TOKEN --secret`.

## Everyday use

| I want to… | Run |
|---|---|
| Run the Playwright tests on my machine | `npm run test:local` |
| Run **all** checks once in Checkly, without changing anything live | `npx checkly test` |
| See what a deploy would change | `npx checkly deploy --preview` |
| Deploy to Checkly | `npx checkly deploy` |

Run `npx checkly test` before you deploy. It runs the same checks in the Checkly cloud, so you find problems before they turn into alerts.

### Add a new Playwright test
1. Add a file to `checks/playwright/` and name it `*.spec.ts`. If the test only calls APIs (the `request` fixture, no `page`), name it `*.multistep.spec.ts` instead. It then runs as a Multistep check, which does not start a browser. (A `page` test with this suffix fails on Checkly, so keep the suffix for `request`-only tests.)
2. Run it with `npm run test:local`, then `npx checkly test`.
3. Run `npx checkly deploy`. The new check appears in the **Playwright checks** group with alerts already configured.

The check is named after the file, and that name appears in alert emails, so use a descriptive filename.

### Add, change or remove a monitored user
Edit `checks/data/users.json` and deploy. Each entry needs an `id`, a `name` and a `profile_url`. Adding an entry creates a check, changing one updates its check, and removing one deletes its check. Checks are tied to the user's `id`, so reordering the file changes nothing.

> **Note:** `npx checkly deploy` makes your Checkly account match this repo. Anything you remove here is removed in Checkly too, and changes made in the Checkly UI to these checks are overwritten on the next deploy.
