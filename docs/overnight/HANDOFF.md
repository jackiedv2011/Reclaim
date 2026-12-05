# Overnight run handoff: pilot financial correctness

Status: **complete for this run. Not a ready product**: the pilot blockers are listed below. Nothing was pushed or deployed.

| | |
|---|---|
| Repository | `jackiedv2011/AP-Leak-Finder` (the brief calls it `jackiedv2011/Reclaim`) |
| Branch | `sid/reclaim-pilot` (worktree `D:/Reclaim/reclaim-pilot`), never `main` |
| Start SHA | `daa5a3d74fa111d167854283492dfaa20579357a`. Fast-forwarded from `a7f80a9`; the worktree was clean. This equals REVIEW_REFERENCE and `origin/main` at start |
| End SHA | The commit that adds this file. Its parent is `fa39337`; see `git log daa5a3d..sid/reclaim-pilot` |
| Time | Started 2026-12-05 00:25 EST and finished about 01:50 EST: roughly 1 h 25 min of the 6 h budget |
| Runtime | Node v24.14.1, `npm ci` from the unchanged lockfile |
| Ledger test pack | Not found on disk. Synthetic fixtures only |
| Live activity | None: no push, deploy, real mail, billing, provider or external AI calls. Mail went only to the dev mailbox |

Reports: [QA.md](QA.md) (every issue, Q1–Q30, with status and the browser reruns), [RULES.md](RULES.md) (detection rule inventory and gaps) and [AI_EVALUATION.md](AI_EVALUATION.md).

## Commits

| Commit | What |
|---|---|
| `4d2d093` | Currency-aware V4: ISO 4217 minor units, per-currency vendors and totals, currency notes (Q1–Q7) |
| `73e2906` | `.gitattributes` keeps the pinned ISO 4217 XML byte-exact so its sha256 pins hold |
| `6bf65ca` | Browser audit fixes Q10–Q29, plus RULES.md and the false-positive and idempotency goldens |
| `fa39337` | Fresh-context reruns, Q30 fix, Q21/Q22 regression assertions, AI evaluation |
| this one | Final handoff |

## Changed files and why (67 files, against `daa5a3d`)

| Area | Files | Why |
|---|---|---|
| Currency model | `src/lib/currency.ts`, `src/lib/iso4217.generated.ts`, `scripts/iso4217/*` (generator plus pinned SIX lists), `.gitattributes` | Each currency's own number of decimals, its name and whether it is withdrawn or not cash. Generated from pinned ISO 4217 files (Q4, Q5) |
| Import notes | `src/lib/currencyCheck.ts` | Says what Reclaim cannot vouch for (invalid, withdrawn or non-cash codes, blank cells, excess decimals, an assumed USD file) without changing any amount (Q5, Q7, Q15) |
| Blank currency | `src/workspace/money.ts` (`exposureCurrencyOf`, `recordExposureCurrency`) | A blank cell in a file that has a currency column is Unknown, not USD (Q6) |
| V4 data | `src/v4/data/live.ts`, `sample.ts`, `derive.ts`, `askEngine.ts`, `insights-extra.ts`, `vendors-extra.ts`, `recoveries-extra.ts`, `src/v4/format.ts` | Amounts carry their currency. One vendor row per currency. Ask ranks within a currency and never adds currencies. The sample is labelled as the sample (Q1–Q4, Q10, Q17) |
| V4 screens and components | `Home`, `Approvals`, `FindingPage`, `Findings`, `Insights`, `Payments`, `Recoveries`, `RecoveryPage`, `Stub`, `VendorPage`, `Vendors`, `live/Reports`; `ApprovalSummary`, `CaseNextStep` (new), `CommandPalette`, `DecisionBar`, `FindingDetail`, `FindingsTable`, `PaymentPanel`, `PaymentsTable`, `SpendChart`, `VendorPreview`, `primitives`, `HomeCharts`, `StyleGuide`, `store.ts`, `App.tsx`, `home.css` | Q11, Q13, Q17–Q22, Q25, Q27–Q30: see QA.md |
| Workspace reports | `src/workspace/views/AuditCharts.tsx`, `ReportVisuals.tsx`, `Reports.tsx`, `reclaim.css` | Monthly bars and vendor sparkline are USD only, with a note of what was left out. Vendor share follows the blank-currency rule (Q18) |
| Host | `src/AuditApp.tsx` | `canWrite` for Viewers (Q29). In the sample, Import opens the new-audit import (Q14) |
| Server | `server/caseCommands.ts` (one message) | Stale-approval wording for the approver. The 409 code is unchanged (Q26) |
| Tests | `currencyGolden`, `falsePositiveGolden`, `idempotencyGolden`, `askCurrency`, `currency`, `iso4217`, `currencyCheck`, `AuditCharts` (all new); `ReportVisuals`, `AuditApp`, `CommandPalette`, `insightsAsk`, `recoveries-extra` (extended or updated) | See coverage below |
| Docs | `docs/overnight/*` | This report, QA.md, RULES.md, AI_EVALUATION.md |

Protected files are unchanged: `src/lib/detection.ts`, `vendorResolution.ts`, `claims.ts`, `src/recovery/model.ts`, `server/plans.ts`, `server/uploads.ts` and `server/auth.ts`. No stored record, migration or schema changed.

## Behaviour before and after

| Situation | Before | After |
|---|---|---|
| Ask "who did we pay most" with JPY, USD, CAD, EUR and KWD | JPY 24,000 ranked as $24,000 and added to the other currencies | Ranked within USD; other currencies listed apart, "not ranked against dollars" |
| A supplier paid USD 600 and CAD 100 | "$700.00" | Two rows: "Northwind Supply (USD)" $600.00 and "(CAD)" CA$100.00 |
| KWD 1.234 payment | $1.23 | 1.234 KWD (payments and vendor totals). Findings stay at hundredths (Q8, disclosed on Home) |
| Currency cell "XYZ" | Accepted silently | Kept as written, shown "100.00 XYZ (not a currency code)" and listed in the currency notes |
| **Blank cell in a file with a currency column (Q6)** | Counted as USD in "Flagged for review" and every USD total | Unknown: outside every USD figure, and Home says so. **This reinterprets how existing imports are displayed.** No stored record changes; only the reading of a blank cell does. Files with no currency column are still read as USD, and Home now says so |
| Reports "Paid each month" with CAD rows | CAD added into USD bars ($2,700 for USD 2,500 + CAD 200) | USD only, with "Not included: N payments in CAD…" |
| Confirmed finding in V4 | No way to reach the evidence form | "Add evidence to start a recovery" |
| Viewer on a finding | Offered Confirm, Needs info and Dismiss (the server then answered 403) | Read-only line; shortcut keys refused with a message; the server check is unchanged |
| Home "Money coming back" | Headed with the ledger's year over all-time figures | "All time" |

## Commands and results (final, at `fa39337` plus this file)

| Check | Command | Result |
|---|---|---|
| Types | `npx tsc -b` | pass |
| Tests | `npx vitest run` | 167 files: 2,361 passed + 1 expected failure (`it.fails`, Q16). Baseline was 159 files, 2,290 tests |
| AI paths with keys unset | `npx vitest run server/aiGateway server/documents server/inbound server/intelligence.test.ts` | 9 files, 135 passed (mock provider only) |
| Lint | `npx oxlint` | 0 errors, 254 warnings (baseline 249). The 5 new ones: two `only-export-components` in `AuditCharts.tsx` and one in `CaseNextStep.tsx` (dev fast-refresh only), and two `jsx-key` on rows passed to `Fields`, which already keys each row (the same pattern as the existing rows) |
| Build | `npm run build` | pass. It re-adds blank lines to 16 `landing-site` files (Q9); restore them with `git checkout -- landing-site` |
| Whitespace | `git diff --check` | clean |
| Route smoke | Headless Chrome, fresh profile, 28 routes signed out and as guest | 0 page exceptions, 0 console errors, 0 failed requests other than 401s, no duplicate ids, no horizontal overflow. Two known checker false positives: the animated CTA text on `/` and the decorative checkboxes on findings |
| Browser reruns | Fresh profiles: guest, guest recovery, owner + bookkeeper team replay | All checks passed; details in QA.md "Rerun in fresh browser contexts" |

The browser driver is a small DevTools-protocol script kept in the session scratch folder. It is not committed; see next action 3.

## Coverage and fixtures

| Golden or test | Tests | What it pins |
|---|---|---|
| `src/v4/data/currencyGolden.test.ts` | 15 | Per-currency vendors and totals, never-added currencies, blank cells as Unknown, the hundredths limit for 3- and 4-decimal currencies |
| `src/lib/falsePositiveGolden.test.ts` | 19 (18 pass, 1 `it.fails` = Q16) | Legitimate patterns (rent, payroll-like runs, partial payments, true-ups…) produce no findings and zero totals |
| `src/ledger/idempotencyGolden.test.ts` | 12 | Re-imports with CRLF, BOM, reversed rows, reordered columns or overlapping pieces give the same records, finding ids and totals |
| `src/v4/data/askCurrency.test.ts` | 5 | Ask answers rank within a currency |
| `src/lib/currency.test.ts`, `iso4217.test.ts`, `currencyCheck.test.ts` | 9, 5, 2 | Minor units, pinned list integrity, import notes and grammar |
| `src/workspace/views/AuditCharts.test.ts`, `ReportVisuals.test.ts` | 4, 4 | USD-only charts and the left-out note |
| `src/AuditApp.test.tsx` (extended) | +3 assertions | Q21, Q22 and Q30 on Home after a partial recovery. Each fails against the old code |

Fixtures are all synthetic and inline in the tests: invented vendors, `example.test` addresses, and amounts in USD, CAD, EUR, JPY, KWD, the invalid code XYZ, withdrawn DEM, non-cash XAU, blank cells and excess decimals. The browser runs used a scratch `owner-ledger.csv` (8 rows: a USD duplicate, a CAD duplicate, EUR, a blank-currency row and USD rows). It is not committed.

## Remaining defects

| ID | Sev | What | Why not fixed |
|---|---|---|---|
| Q16 | S3 | Two same-day $50 monthly seats with distinct invoices produce 11 findings ($550 flagged) | Needs a change in protected `detection.ts` with its own regression suite. Pinned as `it.fails` |
| Q8 | S3 | Findings in 3- and 4-decimal currencies are rounded to hundredths | Protected `detection.ts`. Disclosed on Home |
| Q12 | S4 / privacy | Google Fonts in the app, and GSAP and Lenis from public CDNs on the marketing pages, send visitor IP addresses to third parties | Needs self-hosted assets |
| Q24 | S4 | Invite sign-up does not pre-fill the invited email and asks for a company name | Not reached in this run |
| Q23 | S5 | Expected 401s from the case page clutter the console | No user impact |
| Q9 | tooling | `npm run build` modifies 16 tracked landing pages | Build-pipeline change |

## Not supported (say so to pilots)

- **Currencies.** Findings in 3- and 4-decimal currencies (KWD, BHD, OMR, JOD, TND, LYD, IQD, CLF, UYW) are worked out in hundredths. There is no currency conversion: headline totals are USD only, and other currencies are listed beside them, never added. "$" in a file is read as USD.
- **Files without a currency column** are read as USD (Home says so).
- **Recovery** is in USD only: requests, approvals and returns for non-USD findings are not supported.
- **Countries.** Not assessed. No country-specific logic (tax, bank formats, languages) was tested; treat it as US-style AP only.
- **Providers.** Gmail sending, Google sign-in, QuickBooks, Stripe billing and external AI were all unconfigured and untested in this run. Mail went to the dev mailbox only.
- **Actions.** No automatic sends. A vendor is contacted only after approval, from the user's own email.

## AI decision

No model was called. The recommendation (details in [AI_EVALUATION.md](AI_EVALUATION.md)):

- Offer only the existing **evidence second look**: on demand, off by default, under consent, and output that can only cite what is in the packet.
- It stays out of the pilot until pilot-checklist items 3 and 13 are closed and the provider's terms are checked.
- Do not build an import-mapping helper; add aliases instead.
- Do not build ML ranking until there are decided outcomes to learn from.

Rule-only mode is complete and is the default.

## Pilot blockers

1. Q16 false positives on recurring same-day charges (inflates "Flagged for review").
2. Q8 rounding for 3- and 4-decimal currencies, or restrict pilots to 2-decimal currencies.
3. The Q6 reinterpretation needs a human decision. A pilot that imported files with blank currency cells will see lower USD figures than before, which is correct but needs to be explained.
4. Third-party fonts and CDNs (Q12) before any privacy review.
5. External AI decision (pilot checklist item 3) and provider terms, if AI is to be offered.
6. No committed browser end-to-end suite.

## Starting it locally

```sh
cd D:/Reclaim/reclaim-pilot
npm ci
# Terminal 1: the API on a disposable database. Leave every provider key unset.
DATABASE_PATH=<scratch>/reclaim.db BACKUP_DIR=<scratch>/backups APP_ORIGIN=http://localhost:5174 NODE_ENV=development npm run dev:server
# Terminal 2: the app
npm run dev            # http://localhost:5174/audit?sample=1 for the guest sample
# Checks
npx tsc -b && npx vitest run && npx oxlint && npm run build && git checkout -- landing-site
```

## Next three actions

1. Fix Q16 in `detection.ts` behind its own regression suite: flip the `it.fails` in `falsePositiveGolden.test.ts` to `it`, and run the detection adversarial, ledger and defect suites.
2. Decide Q6 with the founders (blank cell = Unknown), then give per-currency minor units to findings (Q8) in `detection.ts`, again with its own suite.
3. Commit the three browser journeys (guest, guest recovery, owner with bookkeeper and viewer) as a Playwright suite run in CI, using the fresh-profile, disposable-database setup described in QA.md.

## How to undo

- Everything: `git -C D:/Reclaim/reclaim-pilot reset --hard daa5a3d`, or keep history with `git revert --no-edit daa5a3d..HEAD`. Nothing was pushed, so `main` and `origin` are untouched. To drop the branch: `git worktree remove D:/Reclaim/reclaim-pilot` then `git branch -D sid/reclaim-pilot`.
- Only the Q6 reinterpretation: revert the `exposureCurrencyOf` and `recordExposureCurrency` change in `src/workspace/money.ts` together with its goldens. No stored data needs restoring, because none was rewritten.
- One commit: `git revert <sha>` for any commit in the table above. Only the final state was re-verified end to end in this run; run the checks after a partial revert.
