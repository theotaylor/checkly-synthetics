# Checkly Synthetics

This repo holds all of our synthetic monitoring, managed as code with the [Checkly CLI](https://www.checklyhq.com/docs/cli/).
Everything in Checkly (checks, groups and alerts) is defined here, and `npx checkly deploy` syncs it to the account.

## What it sets up

| Group | Checks | Runs | Where the checks come from |
|---|---|---|---|
| **Playwright checks** | `shop-checkout.spec.ts`, `pokemon-type.spec.ts` | every 10 min | every `*.spec.ts` file in `checks/playwright/` |
| **User API checks** | one check per user (John Doe, Ruby Smith, Tina Johnson) | every 5 min | every entry in `checks/data/users.json` |

All checks run from **eu-west-1** (Ireland) and **us-east-1** (N. Virginia). A failed check is retried once from the other location before it counts as failed. That filters out one-off network blips.

If any check fails, an email goes to **raccoon@checklyhq.com**. A second email follows when it recovers.

Each user API check:
- calls the user's `profile_url` with `Authorization: Bearer <API_TOKEN>`
- asserts that the status code is **200**
- asserts that the response's **`id`** and **`name`** match the values in `users.json`

## Project layout

```
checkly.config.ts                  project-wide settings (runtime, default locations, which files to load)
playwright.config.ts               only used to run the tests on your own machine
checks/
├── playwright/                    ← all Playwright tests live here
│   ├── shop-checkout.spec.ts
│   └── pokemon-type.spec.ts
├── playwright-checks.check.ts     "Playwright checks" group: turns each file above into a check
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

### Store the API token as a secret (one time)

The token never goes in this repo. Store it in Checkly as a **secret** environment variable. Once saved, its value is hidden in the Checkly UI and in check results.

```bash
npx checkly env add API_TOKEN <your-token> --secret
```

Store only the token itself, without the word `Bearer` (the checks add that). The API checks read the token at run time as `{{API_TOKEN}}`. Without it, every user API check fails with a `401`.

To check that it's there: `npx checkly env ls`. Secrets show with a blank value.

## Everyday use

| I want to… | Run |
|---|---|
| Run the Playwright tests on my machine | `npm run test:local` |
| Run **all** checks once on Checkly's servers, without changing anything live | `npx checkly test` |
| See what a deploy would change | `npx checkly deploy --preview` |
| Deploy to Checkly | `npx checkly deploy` |

Always run `npx checkly test` before deploying. It runs the exact same checks in the Checkly cloud, so you find problems before they turn into alerts.

### Add a new Playwright test
1. Add a file to `checks/playwright/`, for example `checks/playwright/login.spec.ts`.
2. Run it with `npm run test:local`, then `npx checkly test`.
3. Run `npx checkly deploy`. The new check shows up in the **Playwright checks** group with alerting already set up.

The check is named after the file, so pick a descriptive filename. That name is what appears in alert emails.

### Add, change or remove a monitored user
Edit `checks/data/users.json` and deploy. Each entry needs an `id`, a `name` and a `profile_url`.

| Change in `users.json` | What the next deploy does |
|---|---|
| Add an entry | Creates a new check |
| Change an entry | Updates its check |
| Remove an entry | Deletes its check |

Each check is tied to the user's `id`, so reordering the file changes nothing.

> **Heads up:** `npx checkly deploy` makes your Checkly account match this repo. Anything you delete here is deleted in Checkly too. Changes made in the Checkly UI to resources managed here are overwritten on the next deploy, so make changes in code.

## What was wrong with the original tests

**`shop-checkout.spec.ts`** (automationexercise.com)

Running the original test failed in these places:

| Problem | Effect | Fix |
|---|---|---|
| `expect(x).toBeVisible` was missing `await` and `()` | The assertions never ran, so the test didn't wait for the Products page. It sometimes clicked "Add to cart" while still on the homepage, where that product appears twice, and failed with a strict mode violation. | `await expect(x).toBeVisible()` |
| "Continue Shopping" is a button, not a link | It was never found, so the test timed out | `getByRole('button', …)` |
| The checkout pop-up link is "Register / Login", not "Register / Signup" | It would never be found | Use the real text |

These changes make the test more reliable rather than fixing a failure we saw:

| Change | Why |
|---|---|
| Wait for the page to finish loading before clicking "Add to cart" | While I was fixing the test, a click made before the page's scripts loaded did nothing and the "Added!" pop-up didn't open |
| Dismiss the consent banner with `page.addLocatorHandler()` instead of a one-off `isVisible()` check | `isVisible()` doesn't wait, so it can miss a banner that appears a moment later. The handler dismisses it whenever it shows up. |
| Block ad domains during the test | The site loads a lot of Google ads, including full-screen ones that can cover the page |

**`pokemon-type.spec.ts`** (PokeAPI)

| Problem | Effect | Fix |
|---|---|---|
| `expect(response).toBeOK()` was missing `await` | Failed requests weren't caught where they happened | `await expect(response).toBeOK()` |
| `forms` is a list | `forms.url` was `undefined` | `forms[0].url` |
| `types[0].type` is an object `{ name, url }` | It never equals `'electric'` | `types[0].type.name` |

## Optional next steps
- **Deploy from CI**: have GitHub Actions run `npx checkly test` on every pull request and `npx checkly deploy` on merge, so nobody deploys by hand.
- **Playwright Check Suites**: if you'd rather Checkly run your whole Playwright project as one check (using your `playwright.config.ts`, projects and tags), see [Playwright Check Suites](https://www.checklyhq.com/docs/playwright-checks/).
