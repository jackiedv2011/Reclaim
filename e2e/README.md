# Browser journeys

Headless Chrome drives the real app through the Chrome DevTools Protocol, against a disposable local stack. No Playwright or other test dependency is needed: the runner uses Node 24's built-in `WebSocket` and `fetch`.

## Run

```sh
npm ci                      # once, from a clean checkout
npm run test:browser        # every default journey (about 4 minutes)
node e2e/browser/run.mjs guest team        # only these journeys
node e2e/browser/run.mjs network           # QA Q12 outside-request inventory (not in the default run)
```

Chrome or Chromium must be installed. The runner looks in the usual Windows, macOS and Linux locations; set `CHROME_PATH` to point at another executable.

`E2E_STACK=prod` runs the journeys against the production build instead of the dev server: run `npm run build` first. `e2e/browser/prodServer.ts` serves `dist/` with `NODE_ENV=production` (the real CSP, cookies and routing). Mail is captured in the run's database and never sent, and any outbound request to another host is refused and listed at the end of the run. `E2E_VIEWPORT=390x844` sets the default viewport (a mobile viewport with touch; not a device test). Each run writes `run.json` saying which stack, browser and viewport it used.

The exit code is 0 only if every check passed and no journey threw.

## Playwright specs (`e2e/playwright/`)

`*.pw.ts` specs run on the same disposable stack (`e2e/playwright/global-setup.mjs` calls `stack.mjs`). Playwright is not a project dependency; use a global install (1.63):

```sh
NODE_PATH="$(npm root -g)" playwright test -c e2e/playwright --trace off
```

| Spec | Checks |
|---|---|
| `demo-ledger-delete.pw.ts` | As a guest and signed in (Free): the demo ledger ("Try the demo ledger") and the sample can be deleted from Settings → Your data; the page updates at once, a reload doesn't bring it back, no project, active-audit, upload-registry or sample-session key is left in storage (nor the audit on the server), and the demo or sample can be started again without being refused as a repeat upload. |

## What each journey does

| Journey | Checks |
|---|---|
| `guest` | Opens the sample as a guest (`/audit?sample=1`) and opens a finding as a page, showing the proof table, "Reclaim checked" and a Confirm action. It then imports its own synthetic ledger, which replaces the sample, confirms a duplicate, and checks that the next step is offered. |
| `partialReturn` | Guest: confirms a recovery, records a $500.00 partial return on a $1,250.00 case, and checks the outstanding amount and the "All time" label, before and after a reload. |
| `team` | Owner signs up and invites a bookkeeper. Sign-up from the invite link fills in the invited address and names the workspace and role (Q24); once used, the link says so on sign-up and on the invite page. The bookkeeper prepares a request and the owner approves it. The request is then edited, and the stale approval is refused (409). The confirmed company name appears on the request. The approved request previews the vendor address and amount, is marked sent by hand, and nothing reaches the vendor's mailbox. The bookkeeper is told only the owner or an admin records money received, sees no form and sends nothing; the owner records $500.00 back, and Home shows Returned $500.00 and Outstanding $500.00 under All time, also after a reload (Run 3 §4). The bookkeeper is demoted to Viewer and presses the decide shortcut: the shortcut is refused with a message, and the case is unchanged after a reload. |
| `precision` | QA Q16 and Q8, as a user sees them, on `precision-ledger.csv`. A KWD duplicate is listed as KWD 1.234, not rounded to 1.23. The control: the USD duplicate is $100.25. The home headline holds only USD, with KWD listed beside it. A two-seat subscription billed together raises no finding. The KWD request gate is covered by unit tests, not here. |
| `limits` | QA Q6, Q8 and Q31 (Run 3 §2) on `limits-ledger.csv`: USD, blank-currency and EUR duplicates plus unreferenced same-day pairs. The import dialog says recovery is USD-only and counts the EUR and blank rows, and it names the 10 unreferenced payments as a limit. Home and the Findings strip keep the EUR and blank amounts beside, not inside, the USD figure. The blank-currency finding prints no "$". The EUR finding and case say no request can be prepared, and the USD finding says nothing. The routine pairs raise no finding. |
| `fonts` | Run 3 §3. On 6 marketing pages, log-in, sign-up, the sample Home, Findings, a finding page and the import dialog, at desktop 1366×900 and mobile 390×844: every font family that visible text asks for first is loaded from Reclaim or is a system font. Nothing comes from another host, except the pinned gsap, ScrollTrigger and lenis scripts on marketing pages. |
| `routes` | Loads each public and signed-in route and records which ones rendered and which redirected. It opens the first sample finding as a page and follows its vendor link, and checks that both open. The sample has no recovery, so the recovery page is recorded as skipped; `partialReturn` opens one. |
| `network` | QA Q12. Records the outside domains contacted, listed separately for the public pages, the signed-in app and the guest sample. Each request is recorded with its cause and with whether it carried a body. It fails if the signed-in app contacts any outside host. The marketing landing page `/` is only listed, since its CDN scripts and fonts are deliberate. Run 3 adds checkout: with billing off on the server, `/checkout` must request nothing from Stripe or any other host, and must say paid plans are off instead of showing a card form. |

Every journey uses its own fresh browser profile in a temp folder; profiles are deleted when the run ends.

## What it touches

- **Stack:**
  - `e2e/browser/stack.mjs` starts the API on a new SQLite file in a temp folder, plus a Vite dev server on free ports. Both are stopped and the folder is deleted at the end.
  - Every provider variable is removed from both processes' environment: email, Google, Stripe, QuickBooks, AI, database and origin.
  - The API does not read `.env`.
  - Mail goes to the dev mailbox, which the journeys read through the API.
  - Nothing is sent, charged or synced, and no AI model is called.
- **Data:**
  - The ledgers in `e2e/browser/fixtures/` are synthetic.
  - Accounts use `@example.test` addresses.
  - Passwords are generated per run, never printed, and scrubbed from everything written.
- **Artifacts:**
  - Results go to `e2e/.artifacts/<timestamp>/`, which is git-ignored: `results.json`, screenshots, and the console and request log for each browser.
  - They contain only the synthetic data above.

## Caveats

- **Vite still reads `.env` from disk.** A `VITE_*` value in your local `.env` (for example `VITE_STRIPE_PUBLISHABLE_KEY`) is still bundled into the app the journeys load. With a real publishable key, the `/checkout` route in `routes` would load Stripe.js with that key. No card is typed in any journey, so nothing is charged. Run from a checkout without `.env`, or without `VITE_*` values in it, if you want no real key involved.
- **The dev server rebuilds `landing-site/**/index.html` on start** (`scripts/landingSitePlugin.ts`). From a clean checkout, the rebuilt pages are identical to the committed ones (QA Q9). If `git status` shows them changed after a run, their sources were edited and not rebuilt.
- **An open teammate tab updates only on focus or reload.** A headless tab never gets focus, so the `team` journey reloads the owner's tab before reading approvals. That is how a person sees the change too.
