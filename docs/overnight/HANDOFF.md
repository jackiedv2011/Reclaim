> **Run 3 in progress (checkpoint, 2026-12-05).** This file is still the Run 2 handoff; Run 3 rewrites it at the end. So far:
> - baseline reproduced: browser 34/34, network 3/3, tsc and lint clean
> - Q24 fixed: invite sign-up fills in the invited address and explains dead invites; team journey 19/19
> - §2 done: blank currency stays "currency not known" in sentences, the Q31 missing-reference limit is explained, USD-only recovery is said before import and on non-USD findings; limits journey 12/12
> - §3 done: brand fonts self-hosted from pinned @fontsource packages (fonts 48/48 on the production build, desktop and mobile); marketing pages off Google Fonts; checkout loads no Stripe.js while server billing is off (network 5/5)
> - §4 done: invitation links fixed on the production build; bookkeepers no longer offered money forms the server refuses; the full pilot journey passes in Chrome and Edge, desktop and 390×844 (team 30/30 each)
> - §5 done: integrations inventoried; no provider credentials on this machine, so nothing was sandbox-verified this run
>
> Progress and decision records: `QA.md`, section "Run 3".

# Pilot run 2 handoff: precision, recurring charges, browser suite, outside requests

Status: **run 2 complete. Not pilot-ready.** The evidence below supports the fixes made in this run. It does not support calling the product ready for a pilot: the blockers and founder decisions are at the end. Nothing was pushed or deployed.

| | |
|---|---|
| Repository | `jackiedv2011/AP-Leak-Finder` |
| Branch | `sid/reclaim-pilot` (worktree `D:/Reclaim/reclaim-pilot`), never `main` |
| Start commit | `a538122` (run 1's final handoff). The working tree was clean at start |
| End commit | The commit that adds this file. See `git log a538122..sid/reclaim-pilot` |
| Time | Started 2026-12-05 11:39 EST. Finished 13:10 EST, inside the 6 h budget |
| Runtime | Node v24.14.1, Windows 11, and Chrome for the browser suite. No package was installed or upgraded |
| Data | Synthetic ledgers only (`e2e/browser/fixtures/` and inline test fixtures). Accounts use `@example.test` |
| Live activity | None: no push, deploy, production access, real mail, billing, provider or external AI call. Mail went only to the dev mailbox of a disposable local API |

These reports were kept up to date in this run: [QA.md](QA.md) (every issue, now Q1–Q33) and [RULES.md](RULES.md) (detection rules, with the Q8 and Q16 entries updated). [AI_EVALUATION.md](AI_EVALUATION.md) is unchanged. The run 1 handoff is in git history at `a538122`.

## Authorisation and the protected-file rule

The brief authorised a narrow edit to `src/lib/detection.ts` for Q16 and Q8. The repository's own rule does not forbid that edit. It requires a regression test:

- Root `HANDOFF.md`: "change a rule only with a test that states the new expectation".
- RULES.md: "change only with a regression test".

Both changes come with regression tests, so there was **no conflict** to report. Run 1 had deferred both because it lacked this authorisation.

## Commits

| Commit | What |
|---|---|
| `0ed8cdd` | **Q16**: same-day charges that each carry their own invoice number form recurring series. Logs Q31 |
| `ba00675` | **Q8**: three- and four-decimal amounts keep their places from import to export |
| `4240d87` | **Q32**: a discarded StrictMode auth start-up can no longer sign the guest out. Found by the browser suite |
| `6a4d174` | **Q33**: V4 toasts stay open for `--toast-time`, so Undo can be reached. Found by the browser suite |
| `a60ad4d` | **Q9**: rebuilding the landing pages no longer dirties 16 tracked files on Windows |
| `b82d930` | Repeatable browser journeys (`e2e/`), run with `npm run test:browser` |
| `7aeea5d` | **Q12**: the signed-in app loads no font from another domain |
| `701eb30` | The routes sweep opens real detail pages, and RULES.md is brought up to date for Q8 and Q16 |
| this one | This handoff |

## Files changed and why (against `a538122`)

| Area | Files | Why |
|---|---|---|
| Detection (Q16, Q8) | `src/lib/detection.ts` | **Q16:** `recurringRuns` tests same-day lanes (`sameDayLanes`) when every row has a strong invoice number and the whole set is not one schedule. **Q8:** amounts are held in ten-thousandths (`toUnits`) and rounded to each row's currency places, never fewer than 2, so USD and JPY are unchanged. Thresholds scale to the currency's minor unit |
| Money totals and export (Q8) | `src/lib/claims.ts` (`sumMoney` now takes the currency), `src/workspace/findingsExport.ts`, `src/workspace/money.ts`, `src/workspace/selectors.ts` | Per-currency sums and the findings CSV keep the currency's decimal places instead of `toFixed(2)` |
| Import notes (Q8) | `src/lib/currencyCheck.ts` | The "worked out to 2 decimal places" note is removed, because it is no longer true |
| Server ledger | `server/ledger.ts`, `server/ledger.test.ts` | `LEDGER_ALGORITHM_VERSION` goes from 1.0.0 to 1.1.0 (Q16) and then 1.2.0 (Q8), so a stored result shows which rules produced it |
| Auth start-up (Q32) | `src/lib/auth/AuthContext.tsx` | Each StrictMode run of the start-up effect has its own `live` flag |
| Toast (Q33) | `src/v4/components/Toast.tsx` | Reads `--toast-time` from `.v4`, where it is declared, and falls back to 7000 ms |
| Landing build (Q9) | `landing-site/build.cjs` | The tag-removal pattern now matches `\r?\n?`, so a CRLF source leaves no blank line |
| Outside requests (Q12) | `index.html`, `src/v4/styles/system.css`, `public/fonts/OFL-Geist.txt` (new) | Removes the Google Fonts link and preconnects. Geist and Geist Mono were already self-hosted, and their OFL licence is now copied beside them |
| Tests (new) | `src/lib/detection.sameDaySeries.test.ts`, `src/v4/data/currencyPrecision.test.ts`, `src/lib/auth/authStartup.test.tsx`, `src/v4/components/Toast.test.tsx` | Regression and control tests for Q16, Q8, Q32 and Q33 |
| Tests (changed) | `src/lib/falsePositiveGolden.test.ts` (Q16 `it.fails` becomes `it`), `src/v4/data/currencyGolden.test.ts` (KWD expects 1.234, not 1.23) | Expected values changed only where the defect was fixed. See "Changed expectations" |
| Browser suite (new) | `e2e/README.md`, `e2e/browser/{cdp,stack,flows,journeys,network,run}.mjs`, `e2e/browser/fixtures/{owner,precision}-ledger.csv`, `.gitignore` (`e2e/.artifacts/`), `package.json` (`test:browser`) | Repeatable journeys from a clean checkout, with no new dependency |
| Docs | `docs/overnight/QA.md`, `RULES.md`, this file | Q8, Q9, Q12 and Q16 updated; Q31–Q33 added |

### Changed expectations

Two existing expectations changed. In each case the old value pinned the defect this run fixed:

- **`falsePositiveGolden.test.ts`:** the two-seat case was marked `it.fails`, pinning Q16 as a known false positive. It is now a normal `it` and expects no finding.
- **`currencyGolden.test.ts`:** "documents the hundredths limit" expected a KWD 1.234 duplicate to come out as 1.23. It now expects 1.234.

No other expected value changed. The controls added with each fix (below) pin what must stay the same.

## Before and after

### Q16: two seats billed on the same day each month

Tested in `src/lib/detection.sameDaySeries.test.ts` (8 tests) and `falsePositiveGolden.test.ts`:

| Ledger (USD, 6 months) | Before | After |
|---|---|---|
| Two $50 seats on the same day, each with its own invoice number | 11 findings, $550 flagged | 0 findings, $0 (two series, 31-day cadence) |
| Control: plus a third same-day $50 charge | 12 findings, $600 | 1 finding, $50 (the third charge is still flagged) |
| Control: one seat reuses another seat's invoice number | 11 findings, $550 | 1 exact duplicate, $50 |
| Control: one stream with no invoice numbers | 11 findings, $550 | Unchanged: review, low severity; never cleared or "confirmed" |
| Control: only two months of history | 3 findings, $150 | Unchanged |

Different invoice numbers alone still never clear a payment.

In the browser, the `precision` journey check "Q16: the two-seat subscription raises no finding" passes on `precision-ledger.csv`.

**New and not fixed: Q31.**
- The same pattern with no reference at all stays quiet, because of the routine-price guard (meant for fuel and card washes).
- A real double charge in such a ledger would also stay quiet.
- It is pinned by a characterisation test and needs a product decision.

### Q8: KWD, BHD, CLF and other three- and four-decimal currencies

Tested in `src/v4/data/currencyPrecision.test.ts`. Of its 17 tests, 9 failed on the old code; all pass now.

| Case | Before | After |
|---|---|---|
| Two KWD 1.234 payments | Finding KWD 1.230; CSV "1.23" | KWD 1.234; CSV "1.234" |
| Two CLF 1.2345 payments | 1.23 | 1.2345 |
| KWD 10.000 invoice paid 10.002 | No finding | Overpayment 0.002 (2 fils, the same threshold as 2 cents in USD) |
| 2% of KWD 10.125 | 0.20 | 0.203 |
| Controls: USD (including 10.005 rounded to the cent), JPY, mixed-currency totals, blank currency read as Unknown | — | Unchanged |

What did **not** change, as the brief required:

- **The request path stays gated.** Recovery is still USD-only (`RECOVERY_CURRENCIES`). No KWD request, approval or settlement path is open.
- **This is not a display-only fix.** The change is in how detection computes, sums and exports amounts.
- **No file-level currency override was added, and no saved data was rewritten.**
  - A finding already decided keeps the amount it was decided at.
  - An undecided finding takes the new amount the next time a different file reruns detection. Re-importing the same file changes nothing.
  - The ledger algorithm version (1.2.0) marks results produced by the new rules.

In the browser, the `precision` journey checks four things:
- The KWD duplicate is listed as KWD 1.234.
- It never appears as 1.23.
- The USD control shows $100.25.
- The Home headline holds only USD and lists KWD beside it.

Two things still work in hundredths; both are documented in QA Q8:
- the 0.01 "paid in full" tolerance (`EPSILON`)
- the intelligence envelope, used only by AI, which is off by default

### Q12: outside requests

Measured with `node e2e/browser/run.mjs network` on the synthetic `owner-ledger.csv`.

- Every outside request recorded, before and after, was a GET with no body.
- Each carried only what any browser request carries: IP address, user agent and referrer origin. None carried ledger data.
- An outside request is not by itself a data leak, and no leak was found.

**Signed-in app (dashboard):**

| Step | Before | After |
|---|---|---|
| Page load | 6 requests. The cause is the Google Fonts stylesheet linked from `index.html`; it then pulls Barlow Condensed, Geist, Geist Mono, Inter and Schibsted Grotesk from fonts.gstatic.com | 0 |
| Import a ledger | 2 requests: Barlow Condensed and JetBrains Mono, used in the import dialog | 0 |
| Open a finding | 0 | 0 |
| Home, reports, settings | 0 | 0 |
| Guest sample and its import | 7 requests (Google Fonts) | 0 |
| Hosts contacted | fonts.googleapis.com, fonts.gstatic.com | **None** |
| Journey result | 2 of 3 checks, exit 1 ("the signed-in app contacts no outside host" failed) | 3 of 3 checks, exit 0 |

**Public site:**
- **Before:** `/login`, `/signup`, `/privacy` and `/terms` each made 7 Google Fonts requests: 1 stylesheet and 6 font files.
- **After:** of the pages the journey visits, only the marketing landing page `/` contacts outside hosts, with 9 requests:
  - Google Fonts
  - gsap 3.13.0 and ScrollTrigger from cdnjs.cloudflare.com
  - lenis 1.3.4 from cdn.jsdelivr.net
- **Wider than `/`:** the journey visits only `/` among the marketing pages. A scan of the production build (`dist/**/*.html`) finds the same outside URLs in all 19 marketing pages built from `landing-site`: `/`, `/pricing`, `/about`, `/security`, `/how-it-works`, `/what-it-checks`, `/guides/*`, `/research/*`, `/film`, `/launch` and `/together`.
- **None in the app pages:** the same scan finds no outside URL in `/audit`, `/login`, `/signup`, `/privacy`, `/terms`, `/checkout`, the password and email pages, or `/scanner`.
- The marketing-site URLs were left on purpose; see the founder decisions.

**Deliberate integration, left in place: Stripe.js.**
- `src/billing/stripe.ts` imports `@stripe/stripe-js`, which adds `js.stripe.com` when the lazy checkout chunk loads.
- It did not load on any signed-in page in the network journey.
- Importing `@stripe/stripe-js/pure` instead would delay it until a card field opens. That is a follow-up and was not done here.

**Fonts:**
- **Self-hosted already:** Geist and Geist Mono are in `public/fonts` under the OFL. The woff2 files match `design-lab` byte for byte, and the licence is now copied beside them.
- **Not bundled:** Schibsted Grotesk, Inter, Barlow Condensed and JetBrains Mono are also OFL and could be self-hosted. That needs the `npm i @fontsource…` packages, and installing packages was outside this run's permission. Their font stacks now fall back to Geist or the system font.
- **Visual check:** screenshots of login, sign-up and the import dialog show no broken layout.
- **Visible change:** the large headings ("LOG IN", "SIGN UP") render in a wider system bold instead of Barlow Condensed.

**Not changed; flag for review:**
- The CSP in `server/http.ts` still allows fonts.googleapis.com, fonts.gstatic.com, cdnjs, jsdelivr and js.stripe.com, because the landing page and checkout need them.
- The privacy page (`src/pages/PrivacyPage.tsx`) still says Reclaim loads web fonts from Google Fonts. That is now true only for the marketing pages.

### Q32, Q33 and Q9 (found or fixed while building the browser suite)

| Issue | Before | After |
|---|---|---|
| Q32: in development, `/audit?sample=1` sometimes stuck on "Loading Reclaim…" (a StrictMode race) | `authStartup.test.tsx`: 2 of 3 failed ("ready:nobody"). About 1 in 4 cold browser runs got stuck | 3 of 3 pass. No run has got stuck since |
| Q33: every V4 toast closed at 0 ms, so Undo and the Viewer refusal could not be read | `Toast.test.tsx`: 2 of 2 failed | 2 of 2 pass. The `team` journey sees the refusal toast, and the guest screenshot shows Undo |
| Q9: `npm run build` and every dev-server start dirtied 16 `landing-site` pages | 16 files changed after a build | 0 files changed (see the build check below) |

## Commands and results

Run between 12:44 and 13:02 EST on 2026-12-05. The working tree then matched commit `701eb30` exactly. This handoff commit changes only this file.

Every command ran from the repository root on Windows 11 with Node 24.14.1. Logs are in the session scratchpad, not the repository.

| Command | Result |
|---|---|
| `npx tsc -b` | Exit 0, no errors |
| `npx oxlint` | Exit 0. 0 errors, 254 warnings, the same count as before this run. The `only-export-components` warnings in `AuthContext.tsx` were already there |
| `npx vitest run` | Exit 0. 171 test files and 2,392 tests passed, 0 failed, no `it.fails` left. 599 s, slow because `tsc` and `oxlint` ran at the same time. Run 1 ended at 167 files and 2,361 tests plus 1 `it.fails` |
| `git status --porcelain`, then `npm run build`, then `git status --porcelain` again | Build exit 0. The status was the same before and after, listing only the files edited in this run, so the build generated no `landing-site` diffs (Q9). The only warnings were Vite's chunk-size notice and its `configLoader` notice about `__dirname` in `vite.config.ts` |
| Scan of `dist/**/*.html` for `http(s)://` URLs that load scripts, styles or fonts | All 19 marketing pages load from outside hosts (16 pages with 8 URLs, `/launch` and `/film` with 6, `/together` with 5). App pages (`/audit`, `/login`, `/signup`, `/privacy`, `/terms`, `/checkout`, the password and email pages, `/scanner`): 0 |
| `git diff --check` | Clean. Git printed only its LF/CRLF notices |
| `npm run test:browser` (`node e2e/browser/run.mjs`) | Exit 0. 34 of 34 checks: `guest` 5/5 (24 s), `partialReturn` 5/5 (44 s), `team` 15/15 (111 s), `precision` 5/5 (16 s), `routes` 4/4 (57 s). In `routes`, 28 pages rendered with 0 page exceptions, 0 console errors and 0 failed requests. The finding page (`#/findings/same_amount-rec_30-rec_31`) and a vendor page opened. **Skipped:** the recovery page, because the sample has no recovery (`partialReturn` covers one) |
| `node e2e/browser/run.mjs network` | Exit 0, 3 of 3 checks. Signed-in app and guest sample: no outside host. Public pages (the journey visits only `/`): `cdn.jsdelivr.net`, `cdnjs.cloudflare.com`, `fonts.googleapis.com` and `fonts.gstatic.com` |

**Expected noise, not failures:**
- Git's "LF will be replaced by CRLF" notices.
- Vite's chunk-size and `configLoader` warnings.
- In the Vitest log: "Not implemented: HTMLMediaElement play()/pause()" from jsdom, Node's SQLite `ExperimentalWarning`, and Vitest's notice that `vitest/environments` is deprecated.

**Earlier failed browser runs (artifacts in `e2e/.artifacts/`, which is git-ignored):**
- `17-15` and `17-18` (UTC): `team` was 14/15 while the suite was still being written. The failing check was "the shortcut is refused with a message": the refusal toast closed at 0 ms, which is how Q33 was found.
- `17-33`: `network` was 2/3 because the signed-in app still loaded fonts from another domain. This was the Q12 "before", fixed in `7aeea5d`.
- `17-26`: in the first full run, `guest` was 4/5. The check "a sample finding opens as a page" failed on `#/findings/same_amount-rec_30-rec_31`, yet that run's screenshot shows the page fully rendered, with the proof table, "Reclaim checked" and Confirm. The cause was not confirmed. The likeliest explanation is that the check read the page before it finished rendering. The same check passed in all three later `guest` runs (`17-30`, `17-35` and `17-56`). **Treat it as a possible flake to watch, not a fixed bug.**

The final runs in the table above passed on the first attempt, with no retries.

## Browser suite: how a teammate reproduces it

Full instructions are in [`e2e/README.md`](../../e2e/README.md). In short, from a clean checkout:

```sh
npm ci
npm run test:browser                    # guest, partialReturn, team, precision, routes (about 4 minutes)
node e2e/browser/run.mjs network        # Q12 outside-request inventory, run separately
node e2e/browser/run.mjs guest team     # any subset
```

- **Requirements:** Chrome or Chromium. Set `CHROME_PATH` if it is in an unusual location. No Playwright or other dependency is needed.
- **Disposable stack:** `e2e/browser/stack.mjs` starts the API on a new SQLite file in a temp folder, plus a Vite dev server on free ports.
  - Every provider variable is removed: email, Google, Stripe, QuickBooks, AI, database and origin.
  - Each journey gets a fresh browser profile in a temp folder.
  - Everything is deleted at the end.
- **Passwords** are generated per run, never printed, and scrubbed from everything written.
- **Results** go to `e2e/.artifacts/<timestamp>/`, which is git-ignored: `results.json`, screenshots, and console and request logs.
- **Exit code** is 0 only if every check passed.
- **Caveat:** Vite still reads `VITE_*` values from a local `.env`. With a real Stripe publishable key there, `/checkout` would load Stripe.js with it, though no card is ever typed. Run without `.env` to avoid that.

What each journey proves:

| Journey | Proves |
|---|---|
| `guest` | The sample opens as a guest. A finding opens as a page with its proof and a Confirm action. An imported synthetic ledger replaces the sample, and confirming offers the next step |
| `partialReturn` | A $500.00 partial return on a $1,250.00 case shows Returned $500.00 and Outstanding $750.00, labelled "All time", and the same after a reload |
| `team` | Owner and invited bookkeeper with second-person approval. Editing a request makes the old approval stale (409), and the approver is told. The confirmed company name is shown. Demoted to Viewer, the bookkeeper sees a read-only view, the decide shortcut is refused with a message, nothing is sent to the server, and the case is unchanged after a reload |
| `precision` | Q8 and Q16 as a user sees them (above) |
| `routes` | Every public path and V4 route renders without a page exception, and a finding and its vendor open as pages through their links. The sample has no recovery, so that detail page is recorded as skipped here; `partialReturn` opens one |
| `network` | Q12: outside hosts by area, with each request's cause and whether it sent a body. Fails if the signed-in app contacts any outside host |

## What still blocks the pilot

1. **The founder decisions below are unmade.** Q6 changes how existing imports read, and Q31 is a known case where a real double charge stays quiet.
2. **Recovery is USD-only.** Non-USD findings, now correctly sized, cannot become requests. Either pilots are limited to customers who recover in USD, or non-USD recovery must be built and tested.
3. **Q12 is only half done for a privacy review.** The signed-in app is clean, but the 19 marketing pages still contact three outside hosts. The privacy page and the CSP still describe that state.
4. **Not tested in this run:**
   - real providers: Gmail sending, Google sign-in, QuickBooks and Stripe billing
   - a production build served by the real server behind its CSP (the browser suite runs against the Vite dev server)
   - browsers other than Chrome, and mobile layouts
   - any country-specific logic
5. **Open defects:**
   - Q24: the invite sign-up does not pre-fill the invited email, and it asks for a company name.
   - Q23: expected 401s appear in the console on the case page. No user impact.
   - Q31: see blocker 1.
6. **AI:** still off by default, and no new AI feature was added. If AI is to be offered, the external-AI decision and the provider terms (pilot checklist item 3) are still open.

## Needs a founder decision

| Decision | Options | Notes |
|---|---|---|
| Q6: a blank currency cell in a file that has a currency column is read as Unknown, not USD (run 1) | Keep it (correct, but existing pilots see lower USD figures) or revert it | Changes only how imports are read and displayed. No stored data changed |
| Q31: same-day, same-price charges with no reference at all are never paired | Accept it as a documented trade-off, or narrow the routine-price guard | Narrowing the guard brings back false alarms on fuel and card washes |
| Fonts: Schibsted Grotesk, Inter, Barlow Condensed and JetBrains Mono | Self-host them (approve installing the `@fontsource` packages), or accept the Geist or system fallback | The fallback is live now, and headings look different |
| Marketing-site outside scripts and fonts (19 pages) | Vendor gsap, lenis and the fonts into `landing-site`, or keep the CDNs and say so | If kept, the privacy page wording stays accurate. If removed, update that wording and tighten the CSP |
| Stripe.js loading | Keep `@stripe/stripe-js`, or switch to `@stripe/stripe-js/pure` so Stripe loads only when a card field opens | Billing was not exercised in this run |
| Non-USD recovery | Build and test it, or restrict pilots to USD | See blocker 2 |

## Starting it locally

```sh
cd D:/Reclaim/reclaim-pilot
npm ci
npx tsc -b && npx vitest run && npx oxlint && npm run build && git diff --check
npm run test:browser && node e2e/browser/run.mjs network
```

`npm run build` no longer changes tracked files (Q9), so the old `git checkout -- landing-site` step is no longer needed. Do not run a blanket checkout; check `git status` instead.

## How to undo

- **All of run 2:** `git -C D:/Reclaim/reclaim-pilot revert --no-edit a538122..HEAD`, or `git reset --hard a538122` if nothing else is on the branch. Nothing was pushed.
- **One fix:** `git revert <sha>` with a commit from the table above.
  - Q16 and Q8 both touch `detection.ts` and `server/ledger.ts`. Revert Q8 (`ba00675`) before Q16 (`0ed8cdd`), or resolve the version line by hand.
  - Run the checks above after any partial revert.
- **Stored data:** no stored data, migration or schema changed, so nothing needs restoring.
