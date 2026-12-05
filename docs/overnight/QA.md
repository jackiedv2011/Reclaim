# Overnight QA log

Severity: S1 = financially wrong, or lost/mis-scoped state; S2 = blocked journey; S3 = misleading evidence or action; S4 = usability/accessibility; S5 = cosmetic.
Status: open / fixed (commit) / deferred (reason).

## Issues

| ID | Sev | Page / route / role | Steps | Expected | Actual | Evidence | Code path | Status |
|---|---|---|---|---|---|---|---|---|
| Q1 | S1 | Ask (`#/ask`), any | Import a CSV where one supplier is paid USD 100 and CAD 100, plus JPY, EUR and KWD rows. Ask "Which vendors did we pay the most this year?" | Amounts per currency, with no common-currency ranking | "Kyoto Parts was paid the most in 2025: $24,000.00, 96% of the $25,102.47 paid to 6 vendors". JPY 24,000 is shown as dollars and added to USD, CAD, EUR, KWD and XYZ | `src/v4/data/__probe__/probe.test.ts` (run-1 output) | `askEngine.ts` topVendors; `live.ts` vendor `monthly` | fixed (checkpoint 1): ranks within USD; other currencies listed apart, "not ranked against dollars". Test `askCurrency.test.ts` |
| Q2 | S1 | Vendors, vendor page, Ask, Home | Same file. Open Northwind Supply | USD 600 and CAD 100 shown separately | "$700.00", one unqualified figure | probe | `live.ts:196-201` sums every record's cents | fixed (checkpoint 1): one vendor row per currency, "Northwind Supply (USD)" / "(CAD)"; supplier counted once. Golden `currencyGolden.test.ts` |
| Q3 | S1 | Ask "Have we paid anything twice?" | Same file | Per-currency flagged totals | "3 duplicate payments, $12,350.00 flagged" (JPY 12,000 + USD 250 + EUR 100) | probe | `askEngine.ts` paidTwice/openByType | fixed (checkpoint 1): "$250.00 + ¥12,000 + €100.00 (separate currencies, not added together)" |
| Q4 | S1 | Every V4 amount | KWD 1.234 | KWD 1.234 | Shown as $1.23 (third decimal lost; cents rounding) | probe | `live.ts` `cents()`; `format.ts` `money()` always prints "$" | fixed (checkpoint 1) for payments and vendor totals: ISO exponent per currency (`lib/currency.ts`). Findings stay at hundredths, see Q8 |
| Q5 | S3 | Import | Currency cell "XYZ" | Kept, marked "not a currency code" | Accepted as currency "XYZ" with no warning | probe | `src/lib/format.ts` `canonicalCurrency` uppercases anything | fixed (checkpoint 1) without changing the parser: kept as written, shown "100.00 XYZ (not a currency code)", listed in Home's currency notes (`lib/currencyCheck.ts`) |
| Q6 | S1 | Home headline, Findings figures, every USD total | CSV with a currency column; one supplier's rows leave it blank; two equal payments | Not counted as USD (nobody wrote USD) | Counted in "Flagged for review" as $100.00 | golden "a blank cell in a currency column is not USD" | `workspace/money.ts` `exposureCurrencyOf` read blank as USD | fixed (checkpoint 1): blank cell in a currency column → Unknown, outside USD figures; Home notes say so. Files with no currency column are still USD, and now say so. Before/after in HANDOFF. Run 3 §2: the finding's own sentence and the Findings strip no longer imply USD |
| Q7 | S3 | Home | Any file with XYZ, DEM, XAU, blank, excess decimals, or no currency column | Told what Reclaim cannot vouch for | Nothing said | golden "says what it could not vouch for" | none | fixed (checkpoint 1): "Currency notes" list under Home's data line |
| Q8 | S3 | Findings in KWD/BHD/OMR/JOD/TND/LYD/IQD/CLF/UYW | Two KWD 1.234 payments | Finding 1.234 KWD | 1.230 KWD: detection works in hundredths for every currency | `src/v4/data/currencyPrecision.test.ts` (17 tests: 9 fail on the old code, all pass now); golden `currencyGolden.test.ts` now expects 1234 | `lib/detection.ts` `buildFacts` `toCents` was the first loss; then `workspace/findingsExport.ts` `toFixed(2)` and `lib/claims.ts` `sumMoney` (per-currency totals) | **Fixed (run 2).** Detection works in ten-thousandths, rounding each row to its own currency's places (never fewer than 2, so USD, JPY, blank and unknown codes round exactly as before). A blank row is priced in its supplier's one known currency. Thresholds scale to the currency's minor unit (an overpayment needs 2 fils in KWD as it needs 2 cents in USD). The per-currency sums and the CSV export keep the currency's places. Before/after: KWD dup 1.230 → 1.234 (export "1.23" → "1.234"); CLF dup 1.23 → 1.2345; KWD 10.000 paid 10.002 no finding → overpayment 0.002; 2% of KWD 10.125 0.20 → 0.203. USD (incl. 10.005 rounded to the cent), JPY, mixed-currency totals and blank-as-Unknown unchanged. A finding already decided keeps the amount it was decided at; an undecided one takes the new amount the next time a different file reruns detection (re-importing the same file changes nothing). The Home 'worked out to 2 decimal places' note is removed because it is no longer true. Server ledger `server-ledger/1.2.0`. Limits kept: recovery stays USD-only (`RECOVERY_CURRENCIES`), so no KWD request or settlement path is enabled; the intelligence envelope (`src/intelligence/envelope.ts` `toMinor`, AI off by default) still works in hundredths; the 0.01 "paid in full" tolerance (`EPSILON`) is unchanged; `overviewSummary`/scan-receipt totals add across currencies but only their counts are shown |
| Q9 | S4 | Tooling | `npm run build` | Tracked files unchanged | Adds a blank line to 16 tracked `landing-site/**/index.html` files | `git status` after baseline build | build pipeline (landing pages) | **Fixed (run 2).** Cause: `landing-site/build.cjs` removed a `data-only-with` tag but left the `\r` of a CRLF source line, which became a blank line once line endings were normalised. The regex now takes `\r?\n?`. A rebuild on this Windows checkout leaves all 16 pages identical to HEAD (`git diff` empty after `node build.cjs`). The dev server rebuilds these pages on start too, so this also stops dev runs from dirtying the tree. |


## Phase 3: browser audit

Everything ran locally:

- Vite on `localhost:5174`.
- The API on `localhost:8787` with `APP_ORIGIN=http://localhost:5174`, using a disposable SQLite database and backup folder in the session scratch folder.
- Third-party keys unset: AI, Stripe, QuickBooks and the inbound webhook. Mail went only to the dev mailbox (`GET /api/dev/mailbox`).

The browser was headless Chrome driven over the DevTools protocol, with a fresh profile per persona: guest, owner, bookkeeper/approver and viewer. Accounts and the ledger are synthetic: 3 invented vendors in USD and CAD. No passwords or ledger rows are written here.

### Route matrix (signed out, plus the guest sample session)

Each route was checked for console errors, uncaught exceptions, failed requests, the h1, duplicate ids, unlabelled controls and horizontal overflow.

| Route | Result |
|---|---|
| `/`, `/login`, `/signup`, `/forgot-password`, `/privacy`, `/terms` | Render; no console errors, exceptions or failed requests |
| `/checkout`, `/audit` (signed out) | Redirect to `/login` (`next=` kept for checkout) |
| `/invite` (no token), `/does-not-exist` | "Invitation not available", "Page not found" |
| `/audit?sample=1`, then `#/home` `#/findings` `#/recoveries` `#/approvals` `#/payments` `#/vendors` `#/insights` `#/system` | Render; no errors |
| `#/ask` | Duplicate id `brand-r` (Q13) |
| `#/nonsense` | "Not found / Being built." (Q11) |
| `#/approve/<id>` | No `<main>` landmark (Q27) |
| `#/approve`, `#/findings`, `#/vendors`, `#/recoveries` with an unknown id | Short not-found text; no exceptions |

Checker false positives, verified and not defects:

- The 8 "unlabelled inputs" on `#/findings` are the decorative row checkboxes. They are `disabled`, `aria-hidden` and `tabIndex=-1`.
- The "unlabelled" controls on `/` have visible text that is clipped mid-animation when the checker reads `innerText`.

### Journeys

**A. A new owner tries the sample, then imports their own file: passes.**

Steps covered: marketing page → sample → Home → a finding (drawer and full page) → exports → Audits → Start a new audit → upload of the synthetic USD+CAD ledger → Home on their own data.

Payments and Vendors CSV exports carry a Currency column and guard against spreadsheet formulas.

**B. A bookkeeper goes from case to draft to partial return: passes.**

Steps covered:
1. Confirm a USD duplicate.
2. Add evidence on the full case (`#/case/<id>`).
3. Draft the request.
4. Approve it and mark it sent. Fake mail only.
5. Record a simulated partial return of $500.

Before the Q20 fix, step 2 could only be reached by typing the URL.

**C. An approver handles stale and edited requests, and roles: passes.**

- The two-person rule holds. The preparer has no Approve control on the list, the detail view or `#/approve/<id>`.
- An edit after sending for approval makes the old approval stale. It is refused with 409 `approval_request_changed`, and the view refreshes to the new amount. The owner then approves the new version.
- An edit after approval disables "Mark request sent", with "changed after approval".
- A Viewer's write is refused with 403, and the UI rolls back with a message. No data changes.

### Issues

| ID | Sev | Page / role | Actual | Code path | Status |
|---|---|---|---|---|---|
| Q18 | S1 | Reports, owner | "Paid each month" added CAD rows into the USD bars: March 2025 showed $2,700 when it was USD 2,500 + CAD 200. The vendor sparkline had the same fault, and the vendor-share chart treated a blank currency cell as USD. | `AuditCharts.tsx` monthlyPayments ("shortcut"), VendorSpark; `ReportVisuals.tsx` vendorConcentration | **Fixed.** USD-only bars with "US dollars only. Not included: N payments in CAD". The sparkline uses the vendor's main currency. Blank cells follow `exposureCurrencyOf`'s rule (`recordExposureCurrency`). Tests: `AuditCharts.test.ts`, `ReportVisuals.test.ts`. |
| Q20 | S2 | Finding page and drawer, bookkeeper | After Confirm ("Investigating"), there was no way to reach the evidence form, so no recovery could start from V4. | `LiveWork.tsx:74`, `RecoveryPage.tsx:125` linked `#/case` only from an existing recovery | **Fixed.** A "Next step" link: "Add evidence to start a recovery" (`CaseNextStep.tsx`). Re-driven in the browser. |
| Q10 | S3 | Home and Ask, guest | The sample was described as "your uploaded files". | `live.ts` source name | **Fixed.** "Reclaim's sample ledger"; proof rows say "Sample data". |
| Q19 | S3 | Finding proof | "Paid from: Operating account" was invented when the file has no account column, and a stray ", " contact appeared. | `FindingPage.tsx:127` | **Fixed.** "Account not in the file"; the contact shows only when present. |
| Q21 | S3 | Home | "Last 3 months $0.00" sat under "Returned $500.00": the bars were anchored on the newest payment month. | `Home.tsx:23-25` | **Fixed.** The returned bars are anchored on the newest USD return. Test: `AuditApp.test.tsx` partial recovery (fails with the old anchor). |
| Q25 | S3 | Home and Approvals, owner as only approver | The owner was told the request was "waiting on your approver". | `Home.tsx` waiting; `Approvals.tsx` Next column | **Fixed.** "Needs your approval" when `decisionFor().canApprove`. |
| Q16 | S3 | Findings | Two same-day $50 monthly seats with distinct invoices produce 11 same-vendor-same-amount findings ($550 flagged). | `lib/detection.ts` `recurringRuns` | **Fixed (run 2).** When every same-price row carries its own strong invoice number and the whole set is not one schedule, the rows are split into same-day lanes (`sameDayLanes`) and each lane is tested for a schedule. Before → after: two seats × 6 months 11 findings / $550 → 0 / $0 (two series, cadence 31 days); + a third same-day charge 12 / $600 → 1 / $50; a seat reusing another's invoice number 11 / $550 → 1 exact duplicate / $50; one stream without invoice numbers 11 / $550 → unchanged (review, low; never cleared, never "confirmed"); two months only 3 / $150 → unchanged. Different invoice numbers alone still never clear a payment. Tests: `detection.sameDaySeries.test.ts` (8), `falsePositiveGolden.test.ts` (no longer `it.fails`). Server ledger algorithm `server-ledger/1.1.0`. |
| Q17 | S4 | Home | "To review N" counted only USD-flagged findings, while the card showed "Also CA$100.00". | `Home.tsx:188` | **Fixed.** Counts findings flagged in any currency (`flaggedAnyCurrency`). |
| Q22 | S4 | Home | "On vendors 0" showed while a request was with the vendor ($750 outstanding). | `Home.tsx:52-60` | **Fixed.** Recoveries whose turn is the vendor's are counted. Test: `AuditApp.test.tsx` partial recovery (fails without the vendor rows). |
| Q26 | S4 | Approve, approver | The stale-approval message told the approver to do the preparer's step. | `server/caseCommands.ts:203` | **Fixed.** The wording changed; the 409 code is unchanged. |
| Q28 | S4 | Approval details | "Entity" showed the import file name. | `ApprovalSummary.tsx` | **Fixed.** Shows the entity attested on the case evidence, or "Not confirmed on the case". |
| Q29 | S4 | Findings, viewer | A Viewer was offered Confirm, Needs info and Dismiss. The server refused with 403. | V4 never read the role | **Fixed.** `host.canWrite`: Viewers see a read-only line, and the shortcut keys are refused with a message. The server check is unchanged. Run 2: the browser `team` journey demotes the bookkeeper, presses `i`, sees the refusal message and finds the finding unchanged after a reload. Making that message checkable needed Q33. |
| Q14 | S4 | Home and Findings, guest | "Import payments" was disabled with no reason given. | `AuditApp.tsx:1049` | **Fixed.** In the sample it opens the new-audit import, which replaces the sample. That is the same path as Audits > Start a new audit. |
| Q12 | S4/privacy | All pages | The app loads Google Fonts, and marketing pages load GSAP and Lenis from public CDNs. Each request sends the visitor's IP address to a third party. An outside request is not by itself a data leak: every one recorded was a GET with no body. | `index.html`, `src/v4/styles/system.css`, `landing-site` | **Signed-in app fixed (run 2); landing page deferred.** Measured with `node e2e/browser/run.mjs network` on a synthetic ledger. **Before:** the signed-in app reached fonts.googleapis.com and fonts.gstatic.com: 6 requests on page load (the Google Fonts stylesheet linked from `index.html`, then Barlow Condensed, Geist, Geist Mono, Inter and Schibsted Grotesk), 2 on import (Barlow Condensed and JetBrains Mono, used by the dialog), 0 on opening a finding. All were GET, no body, carrying the IP address, user agent and referrer origin only. **Fix:** removed the Google Fonts link and preconnects from `index.html`. Geist and Geist Mono were already self-hosted in `public/fonts` (OFL licence now copied beside them). Schibsted Grotesk, Inter, Barlow Condensed and JetBrains Mono are not bundled, so their stacks fall back to Geist or the system font; headings such as "LOG IN" now render in a wider system bold. **After:** the signed-in app contacts no outside host (3/3 checks), and guest 5/5 and routes 3/3 still pass. **Still outside:** the marketing site built from `landing-site` (Google Fonts, gsap and ScrollTrigger from cdnjs, lenis from jsdelivr). The network journey visits only `/`, but the production build shows the same outside URLs in all 19 marketing pages (`/`, `/pricing`, `/about`, `/security`, `/how-it-works`, `/what-it-checks`, `/guides/*`, `/research/*`, `/film`, `/launch`, `/together`) and in none of the app pages (`/audit`, `/login`, `/signup`, `/privacy`, `/terms`, `/checkout`, the password and email pages, `/scanner`). Also outside: Stripe.js, which `@stripe/stripe-js` injects when the lazy checkout chunk loads. Both were left deliberately. The CSP in `server/http.ts` still allows these hosts for the marketing pages, and the privacy page still says Google Fonts is used, which stays true for the marketing pages. **Follow-ups:** self-host the four missing fonts (needs `@fontsource` packages, not installed in this run), vendor gsap and lenis, and consider `@stripe/stripe-js/pure` so Stripe loads only when a card field opens. **Run 3:** the four missing fonts are now self-hosted from pinned `@fontsource` packages (app and marketing), the marketing pages no longer use Google Fonts (except `/film`, `/launch`, `/together`), gsap and lenis stay on their CDNs (founder decision), and Stripe.js loads only on checkout and only when the server has billing on. See Run 3, section 3. |
| Q24 | S4 | Invite sign-up | Does not pre-fill the invited email, and asks for a company name. | sign-up form | **Fixed (run 3).** Sign-up opened from an invite fills in the invited address from the server's preview of the token, says which workspace and role it joins, and explains the company field. A used, expired or cancelled invite says so on sign-up, with a next step. See "Run 3" below. Company stays required (founder decision). |
| Q11 | S5 | Unknown hash route | "Not found / Being built." | `screens/Stub.tsx` | **Fixed.** Explains and links Home. |
| Q13 | S5 | `#/ask` | Duplicate id `brand-r`. | `primitives.tsx` BrandMark | **Fixed.** Mask id from `useId()`. |
| Q15 | S5 | Home currency notes | "1 row leave the currency blank". | `lib/currencyCheck.ts` | **Fixed.** Singular verbs. Test: `currencyCheck.test.ts`. |
| Q23 | S5 | Case page, guest | 8 expected 401s (documents, inbound, Gmail attempts) clutter the console. | case page fetches | **Open.** No user impact. |
| Q27 | S5 | `#/approve/<id>` | No `<main>` landmark. | `App.tsx` shell-less routes | **Fixed.** |
| Q30 | S3 | Home, "Money coming back" | The heading showed the ledger's newest payment year ("2025") between two disabled year arrows, but the figures under it are all-time: a $500 return recorded in Dec 2026 read as 2025 money. Found in the fresh-context rerun. | `Home.tsx` `year` in `.h-period` | **Fixed.** The heading says "All time"; no stepper until the figures can be filtered by year. Test: `AuditApp.test.tsx` partial recovery. |
| Q31 | S3 | Findings | Two same-day charges of one price with no reference at all, every month (4+ payments of one price): quiet, because the routine-price guard (fuel, card washes) never pairs unreferenced routine payments. A real double charge in such a ledger would also be quiet. | `lib/detection.ts` `ROUTINE_PRICE_*` | **Kept conservative (run 3, per the brief).** Rule unchanged and still pinned by `detection.sameDaySeries.test.ts`. The coverage limit is now stated in the import dialog and on Home (`missingReferenceNote`), see Run 3 §2. |
| Q32 | S2 (development only) | `/audit?sample=1`, guest | The sample sometimes stayed on "Loading Reclaim…" in the browser journeys (1 of 4 cold runs). Cause: in development, React StrictMode runs AuthProvider's start-up effect twice, and both runs share one `mounted` flag. If the discarded first run's `getSession` answered last, it set the user back to nobody after the sample had already started a guest session. Production builds run the effect once, so this is a dev and test-harness fault, but it made the browser suite flaky. | `src/lib/auth/AuthContext.tsx` start-up effect | **Fixed (run 2).** Each run has its own `live` flag as well as the shared one. Test: `src/lib/auth/authStartup.test.tsx` controls which answer arrives first. Baseline: 2 of 3 failed ("ready:nobody"); fixed: 3 of 3 pass. |
| Q33 | S3 | Every V4 toast (Undo after a decision, the Viewer refusal) | Toasts closed as soon as they opened, so Undo could not be reached and the Viewer refusal message was never readable. Cause: `Toast.tsx` read `--toast-time` from `<html>`, but the token is declared on `.v4` (`tokens.css`). The read returned "", which became 0 ms. Found when the `team` journey could not see the Viewer refusal toast. | `src/v4/components/Toast.tsx` | **Fixed (run 2).** The time is read from `.v4`, and there is a 7000 ms fallback if the token is missing. Test: `src/v4/components/Toast.test.tsx`. Baseline: 2 of 2 failed (closed at 0 ms); fixed: 2 of 2 pass. `src/v4/system/StyleGuide.tsx:38` reads tokens from the root the same way; it is the style guide page only and was left alone. |

### Rerun in fresh browser contexts

Every run below used a new Chrome profile (deleted afterwards), the disposable database `scratchpad/db2`, the dev mailbox and the synthetic `owner-ledger.csv` (USD, CAD, EUR and blank-currency rows; `example.test` addresses).

| Run | What it drove | Result |
|---|---|---|
| Guest (`rerun-guest.mjs`) | Sample → own file → confirm → next step | 12/12 checks passed: Q10, Q11, Q13, Q14 (two checks), Q15, Q17, Q18, Q19, Q20 (two checks), Q27. No console errors, page exceptions or failed requests. |
| Guest, recovery (`rerun-B.mjs`) | Evidence → approve → mark sent → partial $500 return | Q22: "On vendors 1". Q21: bars "Oct $0.00, Nov $0.00, Dec $500.00". No console errors, page exceptions or failed requests. Found Q30. |
| Team: owner and bookkeeper (Journey C replay, c1–c31) | Sign up, invite, join, policy, request, edit while waiting, approve, edit after approval, demote to Viewer | Q25: owner Home "Request waiting on your approval". Q26: the stale approve returned 409 with "The request changed after it was sent for approval. Review the current version before approving it." Q28: Entity shows the attested entity, not the file name. Edit after approval sends it back: "The request changed after approval. Review and approve this version." Q29: as a Viewer, the finding page and drawer show "You can view this finding. Only an owner or bookkeeper can decide it." with no decision buttons. The `i` key shows "You can view this workspace but not change findings. Ask an owner or bookkeeper." No case-command requests were sent, and Import payments is disabled. Expected failures only: the 401s on `/api/auth/me` while signed out, the 409 on `/api/team/policy` before anyone joined, and the 409s from the stale approve. |

## Run 3: verifying the USD pilot (2026-12-05, branch `sid/reclaim-pilot`)

### Baseline (13:39 EST, HEAD `2e94900`, clean tree)

- Remote `origin` (GitHub), branch `sid/reclaim-pilot`, nothing ahead of what Run 2 left.
- Runtime: Node 24.14.1, npm 11.11.0, Windows 11. Browsers: Chrome; Microsoft Edge 158 (second browser).
- All the Run 2 fixes (Q8, Q9, Q12, Q16, Q32, Q33) are present at HEAD.
- Reran before any change:
  - browser suite: 34/34 checks (guest 5, partialReturn 5, team 15, precision 5, routes 4)
  - network: 3/3 checks; the signed-in app reaches no outside host; public site reaches cdn.jsdelivr.net, cdnjs.cloudflare.com, fonts.googleapis.com, fonts.gstatic.com
  - `tsc -b`: clean. `oxlint`: 0 errors (warnings only)
  - full unit suite: Run 2's 2,392 is historical; the Run 3 count is in the final checks below

### Decision records

#### Q24: sign-up from an invitation

- **Observation.** The invite page sends a signed-out person to `/signup?next=/invite?token=…`. The sign-up page never read the token. Work email was empty, the page did not say what was being joined, and a used, expired or cancelled invitation was only reported after sign-up and email confirmation. Captured before the change in the `team` journey (`e2e/.artifacts/2026-12-05T18-46-13-775Z`), 16/19:
  - FAIL "sign-up from the invite fills in the invited address" (field empty)
  - FAIL "sign-up says which workspace and role it joins"
  - FAIL "a used invite says so on sign-up and fills nothing in"
  - PASS (control) "the used invite link says so and offers Log in, not Join": the invite page itself was already right.

  The unit tests `src/pages/inviteSignup.test.tsx` failed 5 of 7 on the old page; both ordinary sign-up controls passed.
- **Expected behaviour.**
  - A valid invite opens sign-up with the invited address filled in.
  - The address comes from the server's validated preview, never from the URL.
  - The person lands in the inviting workspace with the invited role.
  - Ordinary sign-up is unchanged.
  - A dead invite says why, gives a next step, and claims no success.
- **Options.**
  1. Put the email in the invite link. Rejected: an address in a URL, and it would be trusted without the server.
  2. Read the token from `next` and ask the existing preview endpoint. Chosen.
  3. Also drop the company field for invitees. Not done: the company is an account rule (`server/auth.ts`, `localAuthService.ts`). It names the invitee's own personal workspace (`tenancy.ts`). Dropping it changes account creation. Left as a founder decision.
- **Decision.**
  - `SignupPage` reads a token only from a same-origin `next` whose path is `/invite` (`safeNextPath`), then calls `previewInvite`.
  - On success:
    - The address is filled in only if nothing has been typed.
    - The lede says who invited which address to which workspace and role.
    - The company field explains that it names the person's own workspace.
    - Typing a different address shows that joining needs the invited one. This only informs: the server still refuses a different account (`invite_wrong_account`).
  - On failure:
    - An alert shows the server's own message ("already used", "expired", "no longer valid"), then "You can still create an account; to join a team, ask whoever invited you for a new invitation", with Log in.
    - Nothing is filled in and no workspace is named.
  - Unchanged: the invite token handling, the server rules, `rememberInvite`, the join step, and the company requirement. `ROLE_PHRASE` moved to `lib/workspace.ts` so both pages word the role the same way.
- **Verification.**
  - `src/pages/inviteSignup.test.tsx`, 8 tests:
    - prefill and context
    - company hint, still required
    - another address
    - 410, 409 and 404 refusals
    - ordinary sign-up makes no invite request
    - a non-invite `next` is ignored
  - `server/team.test.ts` new test: expired (410 `invite_expired`) and cancelled (404 `invite_invalid`) invitations are refused on preview and on accept, without naming the workspace; signing up anyway leaves the person in their own workspace.
  - `team` journey after the change: 19/19 (`e2e/.artifacts/2026-12-05T18-50-08-488Z`). The owner's ordinary sign-up, the bookkeeper's prefilled sign-up and join, and the used-link checks on both pages all pass. The rest of the journey still passes: approval, the stale-approval 409, and the Viewer refusal.

#### §2: what the pilot says about its limits (Q6 blank currency, Q31 missing references, USD-only recovery)

Synthetic fixture `e2e/browser/fixtures/limits-ledger.csv`, 16 payments:
- a USD duplicate ($250.00)
- a duplicate whose currency cells are blank (100.00)
- an EUR duplicate (€300.00)
- the Q31 shape: two same-day $45.00 charges with no reference, five months running

The probe ran through the real import dialog, Home, Findings, each finding and the EUR case (dev stack, Chrome).

- **Observation (before).**
  - Q6, Home was already right: "Flagged for review $250.00 / Also €300.00 + 100.00 (currency not known)", and the footer counted the 2 blank rows over the same 16 payments.
  - Q6, two gaps remained:
    - The Findings strip showed only "$250.00", with no "Also" line, while its list had the € and unknown rows.
    - The blank-currency finding's own explanation said "paid 2 times at $100.00", a silent USD, under an amount shown as "100.00 (currency not known)".
  - Q31: the import dialog said "Duplicate-invoice detection will be less precise for 10 records missing a usable invoice reference". That does not say why or what could be missed. After import, nothing said it at all.
  - USD-only: nothing before import said recovery is USD-only.
    - The EUR finding page said "Track Recoverable" with no note.
    - The EUR case page headed "Ready to file". The reason no request could be made was item 5 of 21 under "Still needed".
  - The new `limits` journey on the old code: **3/12**. The passes were the two controls and the Home headline. Artifacts: `e2e/.artifacts/2026-12-05T19-06-53-317Z`.
- **Expected behaviour.**
  - A blank currency stays Unknown everywhere it is written, sentences included. The count and the total it sits beside cover the same import or view.
  - Q31 stays conservative: the limit is explained, the rows are not called duplicates and are not counted as recovery.
  - Recovery's USD-only limit is said before import and wherever a non-USD request is unavailable. The message must agree with the gate (`recovery/eligibility.ts`), which refuses any obligation or payment currency other than USD.
- **Options.**
  1. Let users mark blank rows as USD. Rejected by the brief: no override, no silent USD.
  2. Pair unreferenced routine payments (Q31). Rejected by the brief. It would also bring back the fuel and card-wash false positives the guard exists for.
  3. Say the limits in words beside the figures they qualify, with no rule changes. Chosen.
- **Decision.**
  - **Q6.**
    - `detection.ts` `money()`: when no row of a finding names a currency and the file has a currency column, the amount is written as "100.00 (currency not known)", the same `formatMinor(…, null)` the amount uses.
    - A file with no currency column is still read as USD, as before.
    - The rule, class and amount of the finding are unchanged; only its sentence differs.
    - Findings strip: it now lists the other-currency totals beside the USD figure, through the same `OtherCurrencies` component Home uses (moved to `v4/components/`), plus the same currency notes as Home.
    - Saved records are not reinterpreted. A finding already decided keeps the text it was decided with.
  - **Q31.** One sentence, `missingReferenceNote(n)` in `audit/dataReadiness.ts`, is used both in the import dialog ("Some checks will be weaker") and on Home after import:
    > "10 payments have no usable invoice reference. They are compared on vendor, amount and date only, and repeat payments of one routine price are not paired, so a double charge among them may not be flagged."

    The rule (`ROUTINE_PRICE_*`) is unchanged.
  - **USD-only, before import.** `recoveryCurrencyNotice()` (`lib/currencyCheck.ts`) appears in a new "Currencies in this file" block in the import dialog, beside the existing blank and assumed-USD notes. It counts the file's non-USD rows by code and its blank rows. Example:
    > "Recovery requests work in US dollars only for now. 2 rows in EUR can be reviewed but not requested. 2 rows with a blank currency can be requested only after you confirm, in their evidence, that they were paid in US dollars."
  - **USD-only, where a request is unavailable.** `recoveryCurrencyNote(code)` (`lib/currency.ts`) appears on a Recoverable finding's page and under "Why it was flagged" on the case page. For EUR it reads: "…This finding is in EUR, so Reclaim can’t prepare a request for it. You can still review and confirm it."

    A blank currency gets the evidence-confirmation wording, because the gate takes the currency the reviewer attests in evidence. USD shows nothing.
  - Not changed:
    - the eligibility gate
    - `RECOVERY_CURRENCIES`
    - the case page's "Ready to file" heading and its "Still needed" list (left as they were; the new note sits above them)
- **Verification.**
  - `src/lib/pilotLimits.test.ts`, 17 tests, all through `parseCsv → mergeImport → detectFindings` where detection is involved:
    - Q6: the blank-currency explanation has "(currency not known)" and no "$".
    - Controls:
      - a USD row and a file with no currency column keep "$250.00"
      - a blank row beside a supplier's one EUR row is priced in €
      - blank and USD give the same rule, class and amount
    - Q8: for USD, EUR, GBP, KWD, JPY, XYZ and blank, the note shows exactly when `evaluateEligibility` refuses for currency (USD is eligible). It also checks the exact wording, and that the before-import notice is counted over the file and absent for all-USD files and files with no currency column.
    - Q31: the shape gives no finding and $0 flagged. The note's wording avoids "duplicate", "recover", "owed" and "refund", and the dialog uses the same sentence.
  - The affected suites (`src/v4`, `components/audit`, `workspace/views`, `audit`, `lib`, `recovery`, `ledger`) pass: 85 files, 1,109 tests. That includes the Q16 controls in `detection.sameDaySeries.test.ts`, because `detection.ts` was touched.
  - Browser `limits` journey, 12 checks, after the change: **12/12** (`e2e/.artifacts/2026-12-05T19-07-42-449Z`). `precision` (Q8 KWD, Q16): 5/5 (`…19-05-04-200Z`).
  - `tsc`: clean. oxlint: no new warnings. `git diff --check`: clean.

#### §3: fonts served by Reclaim, outside requests split three ways, Stripe off for the pilot (Q12 follow-ups)

New `fonts` journey (`e2e/browser/fonts.mjs`, in the default run). On each page it lists every font family that visible text asks for first. Each must be a face the page loaded from Reclaim or a font the operating system provides. Nothing may come from another host, except the three named marketing scripts below. Pages: 6 marketing pages, `/login`, `/signup`, the sample Home, Findings, a finding page and the import dialog. Viewports: desktop 1366×900 and mobile 390×844 (a viewport, not a device). Screenshots in each run's `shots/`.

- **Observation (before).**
  - Signed-in app (dev stack, `e2e/.artifacts/2026-12-05T19-11-10-937Z`): **8/16**. Inter, Barlow Condensed and Schibsted Grotesk were asked for with no face loaded, so they silently fell back. Run 2 removed Google Fonts without bundling them.
  - Marketing (production build, `…19-22-20-890Z`): **36/48**. All 12 "fonts come from Reclaim" checks failed: the Google Fonts stylesheet from fonts.googleapis.com, then Geist, Geist Mono, JetBrains Mono and Schibsted Grotesk from fonts.gstatic.com. The only other outside requests were gsap and ScrollTrigger (cdnjs) and lenis (jsdelivr).
  - Billing (production build, no Stripe key, `…19-29-54-932Z`): a pilot user who opened `/checkout?plan=growth` from Plans or the upgrade dialog loaded Stripe.js from js.stripe.com (6 requests) under Stripe's public demo key. They saw a working-looking card form that said "Test mode… test card 4242". The server would then have refused with 503 `billing_unavailable`. The new network checks: **3/5**.
- **Expected behaviour.**
  - Every brand font is served by Reclaim under its licence, on desktop and mobile, with no font request to another host.
  - Marketing: scripts that are not needed are removed, fonts are self-hosted, what still goes outside is named, and the privacy page says the same.
  - Signed-in app: no outside host on page load, import or finding detail.
  - Billing: Stripe.js loads only inside checkout, and not at all while the server has billing off. A request to another host is recorded as an inventory, not as proof of a leak.
- **Options.**
  1. Copy font files from Google's CDN. Rejected: it is a download, not a pinned dependency.
  2. Pinned `@fontsource` packages from the npm registry. Chosen: covered by the brief's font approval, and the licence (OFL 1.1) allows web embedding.
  3. For gsap and lenis: vendor them through npm, or download the CDN files. Not done: neither was approved. `landing-site/main.js` needs both for every scroll animation, so they are not unnecessary. Kept, pinned to exact versions in the URLs, and listed below.
  4. For checkout: switch to `@stripe/stripe-js/pure` only, or also ask the server first. Both were chosen. `/pure` stops the import from loading Stripe.js. The server check stops checkout from offering a card form that cannot be used.
- **Decision.**
  - **Fonts.**
    - Four packages, pinned exactly: `@fontsource-variable/inter@5.3.0`, `@fontsource-variable/schibsted-grotesk@5.3.0`, `@fontsource-variable/jetbrains-mono@5.3.0` and `@fontsource/barlow-condensed@5.3.0` (400/500/700).
    - Lockfile review: 4 entries added, all from registry.npmjs.org with sha512 integrity, OFL-1.1, no install scripts.
    - `src/index.css` imports them, and the app's font stacks name the variable families first.
    - The OFL texts are in `public/fonts/OFL-*.txt` and are copied into `dist/fonts`.
  - **Marketing.**
    - The Google Fonts preconnects and stylesheet are removed from `landing-site/src/layout.html`. The 17 generated pages lose exactly those 3 lines each.
    - `landing-site/styles.css` declares `@font-face` for Geist, Geist Mono, Schibsted Grotesk (normal and italic, latin and latin-ext) and JetBrains Mono. The files are served from `/fonts`, copied unchanged from the pinned packages.
    - Still outside on marketing pages:
      - gsap 3.13.0 and ScrollTrigger from cdnjs.cloudflare.com
      - lenis 1.3.4 from cdn.jsdelivr.net
      - the swiper tags only on pages that ask for them
      - Google Fonts on the three standalone, unlinked pages `/film`, `/launch` and `/together`, which were not touched
  - **Privacy page.** Section 9 now says:
    - Reclaim serves its own fonts.
    - cdnjs and jsDelivr get the usual request details (IP address, browser, page), on marketing pages only, and the signed-in app loads nothing from them.
    - Google Fonts is still used by `/film`, `/launch` and `/together`.

    The CSP in `server/http.ts` is unchanged; only its comment says which pages still need which host.
  - **Billing.**
    - `src/billing/stripe.ts` imports `loadStripe` from `@stripe/stripe-js/pure`, so Stripe.js is fetched only when `getStripe()` is first called.
    - `CheckoutPage` first asks `GET /api/billing`, which already returned `configured`.
    - It calls `getStripe()` only when `configured` is true. If billing is off, it says "Paid plans aren't switched on yet. Nothing was charged and no card is needed", with no card form, no test-mode banner and no "Due today" summary.
    - If the check cannot reach the server, it says so and still shows no card form.
    - Signed-out visitors no longer load Stripe.js either.
    - Unchanged: the server, the 503, the plans, and the flow when billing is configured.
- **Verification.**
  - Fonts:
    - dev stack after the change: 24/24 (`…19-14-28-741Z`)
    - production build: 24/24 (`…19-19-41-793Z`). All four families were emitted to `dist/assets` and served 200, and the production server's outbound guard refused nothing.
    - marketing after the change: 48/48 (`…19-25-44-518Z`). `/` loads Schibsted Grotesk, Geist, Geist Mono and JetBrains Mono from `/fonts`, all 200.
  - `src/pages/checkoutBillingOff.test.tsx`, 5 tests:
    - Billing off, for growth, flat and card update: the off message shows, `getStripe` is never called, and there is no card field, Subscribe or Save button, test-mode banner or "Due today".
    - The server can't be reached: an error and no card form.
    - Billing configured: the card form loads with exactly one `getStripe` call.
  - Existing checkout tests still pass, 21 tests (`CheckoutPage`, `updateCard`, `planSwitch` with the fake Stripe server). Two test setups changed and no assertion changed:
    - `updateCard` now answers `/api/billing` with `configured: true`.
    - `planSwitch` waits for the card form to appear (`findBy` instead of `getBy`), because the form now appears after the server answers.
  - Production build, `network` plus `fonts` (`…19-38-57-356Z`): network **5/5**. The signed-in app reaches no outside host on page load, import, finding detail, Home, Reports or Settings. Checkout with billing off requests nothing from Stripe or any other host. Fonts: **48/48**. Public site outside hosts: cdn.jsdelivr.net and cdnjs.cloudflare.com only.
  - `npm run build` changed no tracked file (Q9). `tsc -b` is clean. oxlint shows 0 errors on the changed files.
- **Not verified here.** Whether Stripe.js and the card form work with Reclaim's own keys: that needs a Stripe sandbox, which this run does not have (see §5).

#### §4: the pilot journey on a production build

**How it was run.**
- `npm run build`, then `E2E_STACK=prod node e2e/browser/run.mjs …`, which starts the real Node server (`server/index` through `e2e/browser/prodServer.ts`) on the built `dist/`. That gives the production CSP and security headers from `server/http.ts`, the production static routing from `server/staticFiles.ts`, and the production cookie and session code.
- Each run gets a fresh SQLite file in a temp folder. Email goes to the harness's capture mailbox: nothing leaves the machine. Google sign-in, QuickBooks, Stripe and AI are not configured (see §5). Test users are created by the journey through the sign-up page.
- Reproduced here: routing, CSP, headers, sessions, invitations, roles, the server's refusals, imports, case commands, and what each page shows.
- Staging only, not reproduced here:
  - the real host and TLS
  - Vercel or Docker routing in front of the Node server (`vercel.json` is `{}`, and the Dockerfile runs this same server)
  - real email delivery and its links
  - a managed database
  - more than one server instance
  - real devices

**Replay** (`team` journey, extended this run; the `partialReturn`, `guest`, `routes` and `network` journeys alongside):
1. The owner signs up and imports a synthetic USD ledger. They invite a bookkeeper, and the invitation arrives in the capture mailbox. The bookkeeper signs up from the link with the address filled in, and lands in the owner's workspace seeing the same ledger.
2. With second-person approval on, the bookkeeper opens the duplicate finding, fills in the evidence and prepares the request.
3. The owner opens it at $1,250.00. The bookkeeper changes it to $1,000.00. The owner's stale approval is refused with 409 and says the request changed. The owner then approves the $1,000.00 version.
4. The approved request previews the vendor address and $1,000.00. The case says it must be sent by hand. Marking it sent is recorded, and nothing goes to the vendor's mailbox.
5. The bookkeeper is told only the owner or an admin records money, and sends nothing. The owner records $500.00 back (refund, checked against the bank, reference TEST-REFUND-001). Home then shows Returned $500.00 and Outstanding $500.00 of the $1,000.00 request under "All time", and that survives a reload.
6. The owner makes the bookkeeper a Viewer. The Viewer sees a read-only line and no decision buttons. The keyboard shortcut is refused with a message and sends nothing, and the finding is unchanged after a reload.

**Browsers and window sizes** (production build, journeys `team partialReturn guest routes network`, each in a fresh browser profile):

| Browser | Window | team | partialReturn | guest | routes | network | Artifacts |
|---|---|---|---|---|---|---|---|
| Chrome (default install) | desktop, harness default | 30/30 | 5/5 | 5/5 | 4/4 | 5/5 | `e2e/.artifacts/2026-12-05T20-02-02-880Z` |
| Chrome | 390×844 | 30/30 | 5/5 | 5/5 | 4/4 | 5/5 | `…/2026-12-05T20-07-29-950Z` |
| Microsoft Edge 158 | desktop, harness default | 30/30 | 5/5 | 5/5 | 4/4 | 5/5 | `…/2026-12-05T20-12-49-245Z` |
| Microsoft Edge 158 | 390×844 | 30/30 | 5/5 | 5/5 | 4/4 | 5/5 | `…/2026-12-05T20-18-12-038Z` |

- No failures and no retries. The finding page did not flake in any of the four runs, so there was no first failure to preserve. In every run, `run.json` `outboundRefused` is empty: the server tried to reach no outside host.
- Skips, and what this does not cover:
  - Firefox and Safari were not run. The harness drives Chromium-family browsers over CDP, and both browsers here are Chromium-based.
  - 390×844 is a phone-sized window in a desktop browser, with no touch input, mobile browser engine or real network. It is not a device test.
  - `precision`, `limits` and `fonts` ran on the production build in Chrome only (§2, §3, and the final checks below).
- These four runs used a build made before the last one-line change (the earlier-request return form). No journey reaches that form; its unit test covers it, and the final checks rebuild and rerun the full suite.
- Screenshots: `shots/team-bookkeeper-team-approved-preview.png` (preview to the vendor, $1,000.00), `team-bookkeeper-team-bookkeeper-money-tab.png`, `team-owner-team-partial-return-home.png`, `team-owner-stale-approval.png`, `team-bookkeeper-viewer-finding.png`.

##### Invitation links opened the marketing home page in production

- **Observation.**
  - The first production-build run of `team` failed at "click: nothing matches ^Create an account$" (`e2e/.artifacts/2026-12-05T19-45-17-839Z`).
  - Screenshot `team-bookkeeper-error.png` shows the marketing home page at `/invite?token=…`.
  - The dev stack passed the same journey, because Vite serves the React app at every address.
- **Expected behaviour.** An invitation link opens the invite page in production exactly as in development.
- **Options.**
  1. Have the Node server fall back to the React page for unknown paths. Rejected: it changes what every other unknown address shows (the marketing site owns `/`), and it would not help a static host.
  2. Add `invite` to the list of app pages the build writes. Chosen. It is the smallest change, and it is the mechanism every other app route already uses.
- **Decision.**
  - `scripts/landingSitePlugin.ts` exports `APP_PAGES`, the app routes the build writes, now including `invite`.
  - New test `scripts/landingSitePlugin.test.ts` reads the routes from `src/App.tsx` and fails if any app route is missing from `APP_PAGES`, so the next new route cannot repeat this.
- **Verification.**
  - The new test failed before the change (`invite` missing) and passes after.
  - After the rebuild, `dist/invite/index.html` is the React page.
  - The `team` journey on the production build passes the invite steps (runs below).
  - `npm run build` changed no tracked file (Q9).

##### A bookkeeper was offered a money-back form the server refuses

- **Observation.**
  - The bookkeeper saw "Record money back" with a full form. Saving it was refused with 403 (`server/caseCommands.ts` `MONEY_COMMANDS`: only the owner or an admin records money received).
  - The client then undid the entry and reported it in the sync notice at the top of the page, out of view of the form (`…19-56-06-746Z/shots/team-bookkeeper-team-bookkeeper-money-refused.png`).
  - On the owner's Home: Returned $0.00, Outstanding $1,000.00. The refusal was correct; the pilot user would only see their entry disappear.
  - The same applied to the "Correct" and "Reverse" actions on a recorded return, and to "Record earlier return" on an earlier request.
- **Expected behaviour.** Someone who may not record money is told who can, before filling anything in. Nothing is sent that the server will refuse. The server rule stays as it is.
- **Options.**
  1. Let bookkeepers record returns. Rejected: it changes the role rule and is a founder decision.
  2. Keep the form and show the refusal next to it. Rejected: the person still does the work for nothing.
  3. Hide the money actions from a bookkeeper and say who records money. Chosen.
- **Decision.**
  - `RecoveryProgressPanel` takes `canRecordMoney`. When it is false, the money tab says "Only the owner or an admin can record money received", with what remains, and has no form. Recorded returns show without Correct or Reverse.
  - `CaseDetail` and the v4 `LiveWork` compute `canRecordMoney = !approval || approval.canApprove`. They pass `onReverse` only when it is true, and `CaseDetail` shows the earlier-request return form only when it is true.
  - Solo and guest workspaces have no `approval`, so nothing changes for them.
  - The server rule, the amounts, and the money model are unchanged.
- **Verification.**
  - `RecoveryJourney.test.tsx`, 2 new tests: the bookkeeper sees the message, no amount field, no save, no Correct action, the existing $300.00 return, and the other tabs; the owner, admin, solo or guest gets the form.
  - `coverage.test.tsx`, 1 new test: the earlier-request return form is absent for a bookkeeper and present for an owner and for a solo workspace. It failed before the change.
  - The `team` journey now checks that the bookkeeper is told who records money, sees no form, and sends no money change. It then has the owner record the $500.00.
- **Still open.** When the server refuses any other change, the notice still appears at the top of the page, not next to what was refused. It is not fixed here; it is the founder's call whether pilot users need it (see HANDOFF).

##### Two different "outstanding" figures on a case (observation, not changed)

- **Observation.** On the bookkeeper's case after the request, "Amount — Outstanding" reads $1,250.00 and "With the vendor" reads "Asked for $1,000.00 · $1,000.00 outstanding" (`…20-02-02-880Z/shots/team-bookkeeper-team-bookkeeper-money-tab.png`).
  - The first is the whole overpayment, less confirmed returns (`CaseDetail.tsx` `openAmount`).
  - The second is what is left of this request.
  - Both are right, but they share a word.
- **Expected behaviour.** A pilot user can tell "not yet returned of the overpayment" from "not yet returned of this request".
- **Options.** Rename one label (copy-only), or leave it for pilot feedback.
- **Decision.** Not changed this run (no new scope). It is recorded as a founder decision in HANDOFF, recommending renaming the first to "Not yet returned" with "of the overpayment" beneath.
- **Verification.** None needed; nothing changed.

#### §5: integrations inventory

**What this machine has.** No provider credentials are set:
- the `reclaim-pilot` worktree has no `.env` or `.env.local`
- the main checkout's `.env` sets none of `GOOGLE_*`, `GMAIL_*`, `RESEND_*`, `QBO_*`, `STRIPE_*` or `ANTHROPIC_*`
- nothing is set in the shell environment

`docs/launch-accounts.md` says the Intuit sandbox keys were in `.env.local`. That file is not on this machine now. Only names were checked; no values were read or printed. So no provider was called this run, and none could be sandbox-verified.

| Integration | Status this run | What the tests prove | What they do not prove | Needed before real use |
|---|---|---|---|---|
| Google sign-in | **Simulated.** Not configured, so the sign-in pages show no Google button and the pilot uses email and password. | `server/app.test.ts` "google sign-in" (fake Google at `accounts.google.test`): 5 tests: identity-only scopes and a state cookie; a first-time user gets a verified, password-less account; an existing email account is linked, not duplicated; cancelled, denied, tampered and unverified-email outcomes return to `/login` with no session; it reports itself unavailable when not configured. | Google's real consent screen, the real token exchange, the redirect URI on the staging host, and how a Google account joins an invited workspace. | An OAuth client with the staging redirect URI, the consent screen published (`docs/before-first-pilot.md` item 13), then one live sign-in on staging. |
| QuickBooks Online | **Sandbox-verified before this run, not now.** The live sandbox test passed on 2026-11-27 (`docs/intuit-app-assessment.md`: connect, import of 43 payments, checks, sync, reconnect, disconnect revoked at Intuit). Since then `c04a7d6` (2026-11-28) changed `server/quickbooks.ts` by +81/−9 lines, and that change has not been run against Intuit. | `server/quickbooks.test.ts`, 27 tests against a fake Intuit: sealed tokens; connect, callback and state; incremental reads; the Disconnect URL; the discovery document; read-only client surface. | The post-11-27 code against Intuit; a production Intuit app; real company data volumes. | Restore the sandbox keys and rerun the 11-27 sandbox steps on this branch. Production keys and Intuit's app assessment come before any real company connects. |
| Email (invitations, verification, password reset) | **Simulated.** The dev mailbox captured every message in the browser runs; the production startup check refuses to run without Resend or Gmail SMTP. | The `team` journey: the invitation reaches the capture mailbox and its link works on the production build. `server/mailer.test.ts` (Gmail SMTP, 3 tests) and `authFailures.test.ts` (a mail outage during sign-up or reset, 9 tests). | Real delivery, spam placement, the sending domain (SPF/DKIM/DMARC), links built from the staging `APP_ORIGIN`. Resend has no direct test of its HTTP call. | `RESEND_API_KEY` with a verified sending domain and `EMAIL_FROM`, then one invite and one reset to a mailbox we own on staging. |
| Gmail sending of recovery requests | **Simulated.** Not configured; the pilot sends requests by hand ("Mark request sent"), and the `team` journey proves nothing reaches the vendor's mailbox. | `server/gmail.test.ts`, 36 tests against a fake Google: send-only scope, a refused unticked permission, send once, follow-ups, crash recovery, sample projects blocked. | Google's real `gmail.send`, which needs Google verification of the scope. | Out of scope for the pilot: manual sending is the pilot path. Before turning it on: Google verification, then one live send to a mailbox we own. |
| Stripe (paid plans) | **Off, and never run against Stripe.** Billing is not configured. Checkout says paid plans aren't switched on and loads nothing from Stripe (§3, network 5/5). | `server/billing.test.ts`, 43 tests against `FakeStripe`: webhook signatures, plan transitions, no keys, one live subscription, card update, the REST client's encoding. Client tests `checkoutBillingOff`, `CheckoutPage`, `updateCard`, `planSwitch` (fake Stripe server). | Stripe's real API, Stripe.js and Elements with Reclaim's keys, real webhooks, 3-D Secure, the prices `npm run stripe:setup` creates. | The test below, in Stripe test mode, before any paid plan is offered. |
| AI | **Off.** `ANTHROPIC_API_KEY` is unset, and the signed-in app reached no outside host. | Run 2 and the network journey. | — | Stays off for the pilot (brief). |

**Smallest end-to-end test for paid checkout.** Not run: it needs a Stripe test-mode account.
1. On staging (or locally), with `STRIPE_SECRET_KEY=sk_test_…`, `STRIPE_WEBHOOK_SECRET` from `stripe listen --forward-to <origin>/api/billing/webhook`, and `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_…`, run `npm run stripe:setup` once.
2. A fresh test user opens `/checkout?plan=growth`. Expect the card form, from js.stripe.com only.
3. Pay with Stripe's published test card `4242 4242 4242 4242`. Expect the webhook to arrive and `/api/billing` to show Growth active with the same subscription id as the Stripe dashboard.
4. Repeat with `4000 0027 6000 3184` (3-D Secure). Expect the challenge, then active.
5. Repeat with `4000 0000 0000 0002` (declined). Expect a plain refusal, no plan change, and no second subscription.
6. Cancel from Settings. Expect the webhook to set the plan back to Free.

Pass when steps 3–6 match the dashboard and no step charges outside test mode. One run is about 15 minutes. The browser half can reuse `planSwitch` against the real test-mode Stripe.

**Smallest end-to-end test for non-USD recovery.** Not run, and not built: the brief keeps recovery USD-only. Today `src/recovery/eligibility.ts:77` `supportedCurrency` allows only USD. A EUR finding shows its figures in euros, says recovery is USD-only (§2), and offers no request.

Before EUR recovery could be offered, the smallest test is:
1. Import a synthetic EUR ledger with one duplicate of €1,000.00.
2. Open the finding. Expect every figure in € and none in $.
3. Prepare the request. Expect € in the draft, the preview and the evidence attachment.
4. Have a second person approve it.
5. Record €500.00 back.
6. Expect Home and Reports to show €500.00 returned and €500.00 outstanding, separate from any USD totals and never added to them, under "All time".
7. Reload and expect the same.
8. In a workspace holding both USD and EUR cases, expect no combined total.

It needs:
- the eligibility gate opened for EUR, behind a test that states the new expectation (`claims.ts` / `src/recovery/model.ts` rules)
- the `partialReturn` journey copied with a EUR fixture
- a founder decision on how mixed-currency totals read

### Final checks (§6, 15:24–15:38 EST, HEAD `945b94e`, Windows 11, Node 24.14.1)

Everything below ran on this machine against a local production build or in unit tests. None of it ran on a deployed host or against a provider.

| Check | Command | Result |
|---|---|---|
| Q9: working tree before and after the build | `git status --porcelain --untracked-files=all` before and after `npm run build` | 0 entries before, 0 after, identical. `dist/` and `e2e/.artifacts/` are ignored. No cleanup was needed, and no checkout was used |
| Production build | `npm run build` | Exit 0, 16 marketing pages. 2 warnings, both present before Run 3: `__dirname` in `vite.config.ts`, and chunks over 500 kB. `dist/invite/index.html` is the app page |
| Typecheck | `npx tsc -b` | Exit 0, no output |
| Lint | `npx oxlint` | Exit 0: 0 errors, 254 warnings, the same count as the Run 3 baseline |
| Targeted tests | `npx vitest run` on the 9 files this run added or changed (`inviteSignup`, `server/team`, `pilotLimits`, `checkoutBillingOff`, `planSwitch`, `updateCard`, `landingSitePlugin`, `RecoveryJourney`, `coverage`) | 9 files, 113 tests passed |
| Full unit suite | `npx vitest run` | 175 files, **2,465 tests passed**, 0 failed, 0 skipped, 325 s (Run 2 ended at 2,392). Output includes 41 Node "SQLite is an experimental feature" warnings, which are expected |
| Browser suite, production build | `E2E_STACK=prod node e2e/browser/run.mjs` (Chrome, desktop) | **109/109**: guest 5/5, partialReturn 5/5, team 30/30, precision 5/5, limits 12/12, fonts 48/48, routes 4/4 (`e2e/.artifacts/2026-12-05T20-30-43-273Z`) |
| Outside requests, production build | `E2E_STACK=prod node e2e/browser/run.mjs network` (Chrome) | **5/5**: the signed-in app, import and finding reach no outside host, and checkout with billing off loads nothing from Stripe (`…/2026-12-05T20-36-46-083Z`). In both runs the server's `outboundRefused` is empty |
| Second browser and phone-sized window | Chrome and Edge, desktop and 390×844 | 4 × (team 30/30, partialReturn 5/5, guest 5/5, routes 4/4, network 5/5); see §4 |
| Whitespace | `git diff --check 2e94900 HEAD` | Clean |

**Not run, so unverified:**
- anything on a deployed staging host
- real email delivery
- any provider sandbox (§5: no credentials on this machine)
- Firefox, Safari and real devices
- the dev stack's browser suite: Run 3 moved the journeys to the production build, and the dev stack last passed during Q24 and §2/§3
