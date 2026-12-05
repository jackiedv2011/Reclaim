# D6: Free-plan gating

Decided November 28, 2026. Settles D6 from the redesign audit (`../README.md` §13). It follows from D1: with one company ledger there is no "per upload" unit (`D1-D2-root-object-and-money-vocabulary.md`). It also answers D3 in the intelligence brief ("plan availability of spend, vendor, insight and assistant features", `docs/product-intelligence/design-brief.md:110`).

## Founder answers

| Question | Answer |
|---|---|
| What does a Free account get? | **See everything, recover one at a time.** Every finding is shown in full. Free runs one open recovery at a time |
| Any AI on Free? | **No.** Free gets the deterministic checks and verdicts. Every AI feature is paid |

## Why this replaces today's rule

Today Free shows the 3 lowest-value findings of each upload and hides the rest behind "Vendor hidden · $•,•••.••". On the sample, that means a new user sees $164 of discount findings while the $6,800 and $3,600 duplicates stay hidden (`../screenshots/91-guest-findings-locked.png`). The first impression is the least interesting money. The rule also needed a repeat-upload refusal (`server/uploads.ts`) that D1 makes unnecessary.

Under the new rule, the first thing a Free user sees is the biggest duplicate, with its evidence. The paywall sits where the work starts to scale: the second recovery, AI, automation and teammates.

**Accepted risk:** some users will see a large finding and recover it by hand without paying. We accept that in exchange for the first impression, and we measure it (see "What to measure").

## What each plan gets

"Paid" means Growth and Flat; they keep identical features.

| Area | Free | Paid |
|---|---|---|
| Imports | Unlimited CSV/XLSX imports; manual QuickBooks pull ("Pull now") | Same, plus **automatic QuickBooks sync** on a schedule (`src/ledger/quickbooksAutoSync.ts`) |
| Checks and findings | All 8 checks; **every finding in full**: vendor, amount, evidence, "why flagged" | Same |
| Deciding findings | Confirm, Needs info, Dismiss; internal reviews for Risk and Prevention, unlimited | Same |
| Recoveries | **One open recovery at a time**, with the full workflow: request, approval, send from Gmail, vendor replies, follow-up reminders, partial returns, reconciliation | Unlimited open recoveries |
| Ready to request | Unlimited. Confirming findings is free; only approving a second open request is gated | Same |
| Home, Findings, Recoveries, Approvals | Yes | Yes |
| Vendors, Payments | Yes: these are views of the customer's own data, and findings need them for context | Yes |
| Insights | Recovery figures by check, monthly payment totals, vendor profiles | Same, plus **company-wide leak insights** and an optional monthly insights email (amended by D12) |
| Exports | Findings and Recoveries CSV | Same, plus recovery report and evidence packs |
| AI | **None** | Second look and evidence summaries, Draft with AI, Ask Reclaim, vendor-reply reading, AI document extraction, Recovery Autopilot (as D8 allows) |
| Automation | Follow-up *reminders* (deterministic dates) | Auto-drafted follow-ups and other autopilot actions |
| Team | One preparer, plus **unlimited free approvers** (amended by D10) | Extra preparers and roles (`server/tenancy.ts`: owner, admin, member, viewer). Approvers stay free |

### Definitions

- **Open recovery.** A recovery with an approved request that is not yet closed. That covers the statuses Approved, With vendor, Vendor agreed and Partly returned (status names from D2).
  - It frees the slot when it reaches **Returned** or **Closed, nothing returned**.
  - Reconciliation, as a separate marker, does not hold the slot.
- **AI.** Anything that calls the model through the AI gateway (`server/aiGateway/**`). The deterministic parts stay free:
  - checks and verdicts;
  - the deterministic evidence summary and second look (`server/documents/summary.ts`, `secondLook.ts`);
  - deterministic document field reading;
  - follow-up dates.
- **Ask Reclaim.** A paid product surface, even where an answer is computed without the model. It is presented as AI, so splitting it by implementation would confuse people.

## Rules that protect the customer

1. **Gates never strand money in flight.** Every action on an already-open recovery always works on every plan: log a reply, follow up, record a return, reconcile, close. This is the principle already in `src/workspace/planGates.ts:17-20` ("a request already sent to a vendor must never become impossible to follow up").
2. **Downgrading never closes anything.** A paid account that drops to Free with several open recoveries keeps all of them workable. It just can't approve a new one until it is down to zero open.
3. **No fake previews.** Where AI would add something on Free, the slot says what it does ("Second look checks the invoice and payment history for reasons this isn't a duplicate · Growth"). It never shows invented or blurred output.
4. **The gate appears at the moment of value, once.** Approving a second request while one is open opens the upgrade sheet, in D2 vocabulary:

   > You have one recovery open with Sierra Coffee Supply. Paid plans run every recovery at once. $3,600.00 more is ready to request.

   It never appears as a banner on every page.

## What to measure

- **Leakage:** Free accounts with Ready to request ≥ $1,000 that never approve a request.
- **The wall:** the share of Free accounts that hit the second-approval gate, and their conversion within 14 days.
- **Time to first approval** for new accounts, before and after this change.

If leakage turns out high and conversion low, the fallback is the "totals free, details paid" model considered on November 28. Only the gate in the table changes; the rest of this record stays.

## Code changes these decisions require

Listed for planning only; nothing has been changed.

1. **`server/plans.ts` `PlanLimits`:**
   - Remove `auditsPerMonth`, `findingsVisible`, `blocksRepeatUploads` and `advancedReports`.
   - Make `fullRecoveryWorkflow`, `fullLetters` and `gmailSending` true on every plan, or drop them.
   - Add `openRecoveries: 1 | null`, `ai: boolean`, `autoSync: boolean` and `seats: 1 | null`.
   - The header comment and `src/lib/plans.ts` `PLAN_PITCH` change with it.
2. **Delete finding redaction:**
   - `visibleFindingIds`, `lockedSummary`, `REDACTED_VENDOR` and `REDACTED_MONEY` (`src/workspace/planGates.ts`);
   - the locked rows and locked chart dots in Findings;
   - the "N of M are shown in full" upsells (`Findings.tsx:149`, `Dashboard.tsx:241`);
   - the repeat-upload check (`server/uploads.ts`, `src/ledger/uploadRegistry.ts`) and the `409 repeat_upload` path.
3. **Enforce the open-recovery limit on the server** where a request is approved:
   - Return a plan-limit error carrying the open recovery's vendor and the Ready-to-request total for the upgrade sheet.
   - Exempt every action on an already-open recovery.
4. **Gate AI in the gateway policy** (`server/aiGateway/policy.ts`) by plan, not only by consent, so no UI path can call the model for a Free account.
5. **Gate automatic QuickBooks sync and teammates** by plan; keep the manual pull free.
6. **One `<Gate feature>` component and one upgrade sheet.** Today the gates are scattered across 7 files and `UpgradeDialog` is mounted in at least 5 places (`../research/frontend-code-audit.md` #19).
7. **Rewrite pricing copy:** the in-app plan page, the upgrade sheet and `landing-site/src/pages/pricing.html`. The Free card becomes, for example, "Every finding, in full. Recover one at a time." Drop "The 3 lowest-value findings of each upload" and "One audit per ledger" everywhere.

## Not decided here

- **Growth vs Flat.** They have identical features, and Growth's 10% success fee is disabled until returns can be independently matched (Plans page copy). Until then Growth is effectively $15 a month against Flat's $50, and their difference is only how they will be billed later. A pricing decision, separate from gating.
- **Sample company.** Guests explore it without an account (D1), so gating doesn't apply there.
- **Spend analytics depth.** Now decided by D12 (`D12-spending-analytics.md`).
