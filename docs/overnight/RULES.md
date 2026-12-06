# Detection rule inventory (overnight run)

Source: `src/lib/detection.ts` (protected: change only with a regression test), plus the helpers it calls.
Line numbers are as of branch `sid/reclaim-pilot`. No ledger data appears here; every example is synthetic.

## How a finding is made

1. **Facts** (`buildFacts`, detection.ts:246):
   - Vendor identity is the stable supplier ID or QuickBooks vendor ID when the row has one, else the normalised name (`vendorIdentities`, :181).
   - The amount is held in ten-thousandths, rounded to the row's own currency's places, never fewer than 2 (`toUnits`, :87, used at :263; changed in run 2 for QA Q8). See "Currency" below.
   - Reference strength (`referenceStrength`, sourceIdentity.ts:87):
     - `none`: blank, all zeros, or a placeholder.
     - `short`: 2 characters or fewer.
     - `strong`: anything longer.
   - A reference that one vendor uses on 3 or more dates and that does not look like one invoice is treated as a label and downgraded to `none` (`namesOneInvoice`, :203). Examples are an account number, a lease number or a PO on progress payments.
2. **Payments** (`isPayment`, :104):
   - A payment has `amountPaid > 0` and a transaction type outside `NOT_A_PAYMENT`.
   - Excluded types: bills, credits, voids, journals, POs, estimates and opening balances.
3. **Returns** (`class Returns`, :267):
   - A negative row that exactly equals a payment on the same invoice undoes that payment. With no reference on either row, the negative must land 0–30 days after the payment (`REVERSAL_WINDOW_DAYS`).
   - Any other negative nets against an invoice only if it is typed as a refund, credit or void, or if it equals the amount in question exactly.
   - Each negative is drawn once.
4. **Compatibility** (`incompatible`, :131; `splitCompatible`, :136): rows in different known companies or different known currencies are never compared or added together. A blank company or currency goes with the only value its group knows.
5. **Classification** (`reviewMetadata`, findingMetadata.ts:4):
   - Every finding leaves the engine as `review` (or `opportunity` for discounts). The rule's own class is kept in `ruleClass`.
   - Only the evidence gate (`recovery/eligibility.ts`) can make a finding a recovery candidate. That gate is USD-only.
6. **Claim vs at-risk** (`lib/claims.ts`):
   - `missed_discount`, `bank_account_change` and `shared_invoice_number` are not claims.
   - Of those, `bank_account_change` and `shared_invoice_number` are "at risk".

## Rules

| # | Type / ruleId | Fires when (code) | Deliberately not flagged (guards) | Amount reported | Tests |
|---|---|---|---|---|---|
| 1a | `exact_duplicate` / `exact_repeated_payment_v1` | Same vendor and same reference key (case and spacing ignored), with 2+ standing payments at one amount (:413–480) | Instalments whose total is at or below the agreed invoice amount (:442). Voided or refunded payments (`returns.stands`). Different company or currency. Reference `none` | `(copies−1)×amount`, capped at what was paid beyond the invoice (shared budget per invoice, :446), minus booked refunds | detection.test.ts "Rule 1"; detection.adversarial.test.ts "Rule 1"; detection.defects.test.ts §1–3, 7, 10 |
| 1b | `exact_duplicate` / `repeated_invoice_review_v1` | Same reference paid at **different** amounts, total above the invoice amount (or no invoice amount given) (:483–520) | Short references (:427). Same-day split lines when the invoice amount is unknown (:488). Total at or below the invoice | Sum of the later payments, capped by the invoice budget, minus refunds | detection.test.ts "sends repeated invoices…"; defects §10 |
| 2a | `near_duplicate` / `invoice_reference_variant_v1` | Same vendor and amount, with strong references that are equal once normalised but written differently (e.g. `CL-5001`/`CL-05001`), any distance apart (:684) | Amounts that differ. Different vendors. Rows already claimed by Rule 1 | The later payment, net of refunds | detection.test.ts "Rule 2"; adversarial "Rule 2"; defects §6 |
| 2b | `near_duplicate` / `same_vendor_amount_near_duplicate_v1` | Same vendor and amount within 45 days (`DEFAULT_REVIEW_WINDOW_DAYS`). If neither row has a reference, within 14 days (`NO_REFERENCE_WINDOW_DAYS`) (:657, :685–694) | Recurring series: 3+ payments at one amount on a steady cadence, with a median gap of at least 5 days (at least 1 day if every row is invoiced) and 75% of steps on cadence (`recurringRuns`, :575). If every row has its own strong invoice number and the whole set is not one schedule, same-day lanes are tested separately (`sameDayLanes`, :636; run 2, QA Q16). Routine prices: 4+ unreferenced payments at one price with no schedule (:617). The same reference key twice (that is Rule 1's) | The later payment, net of refunds | adversarial "Rule 2" (weekly, card wash, fuel, twice-weekly); detection.test.ts recurring regressions |
| 2c | `near_duplicate` / `cross_vendor_duplicate_v1` | Same strong reference and amount under near-identical vendor names or two supplier IDs (`nearIdenticalVendorNames`, vendorResolution.ts:113, score ≥ 0.75, digits must match) (:753) | Differing digits in names (numbered locations). Different amounts. Payments another duplicate rule already claimed | Payments beyond the first, net of refunds | defects §4–5 |
| 3 | `overpayment` | `amountPaid − invoiceAmount ≥ 2 cents`, with a known invoice amount above 0 (:810–817) | A 1-cent difference (`OVERPAYMENT_MIN_CENTS`). Refunds already booked (:819). An invoice amount of 0 or less is treated as unknown (:109) | The excess, net of refunds | detection.test.ts "Rule 3"; adversarial "Rule 3"; defects §3, 8 |
| 4 | `unclaimed_discount` | Terms parse to a discount, the payment falls within the discount days of the invoice date, and the full price was paid (:859–872) | A payment dated before its invoice (:868). The discounted amount paid. No terms or no invoice date | `invoiceAmount × pct`, rounded half-up on cents (:847) | detection.test.ts "Rules 4 & 5"; adversarial "Rules 4 & 5"; defects §8, 13 |
| 5 | `missed_discount` (opportunity, not a claim) | Paid after the discount deadline at full price. With EOM terms the window counts from month end (:899–911) | The discounted amount paid late, because the vendor honoured it (:908) | The discount value | same as Rule 4 |
| 6 | `bank_account_change` (at risk, not a claim) | A payment to an account last-4 that the vendor has never been paid at before (:937–955) | The same account written differently (a leading zero dropped). Switching back to a known account. Rows with no account | The payment amount | detection.test.ts "Rule 6"; adversarial "Rule 6" |
| 7 | `amount_outlier` | 5+ payments to the vendor in one currency or company. The payment has modified z > 3.5 (median/MAD) **and** is at least 3× the median. With zero spread, it only needs to exceed the median and be at least 3× it (:985–1003) | Variable billers. A small wobble on a flat price. Fewer than 5 payments | Payment minus median | detection.test.ts "Rule 7"; adversarial "Rule 7" |
| 8 | `shared_invoice_number` (at risk, not a claim) | One strong reference key under 2+ vendors (after cross-vendor aliases). If the normalised reference is under 6 characters, it fires only when two vendors also share an amount (:1028–1044) | The same vendor under two spellings. Check numbers "1" or "12". Credits | **Sum of all payments in the group** | detection.test.ts "Rule 8"; adversarial "Rule 8" |

Overlap: `dedupeRecoverable` (:1070) keeps the higher figure when two recoverable-class candidates claim one payment. The `Claimed` sets stop Rules 2a–2c from re-claiming payments that Rule 1 holds.

**Not wired in.** The record matcher (`src/lib/matcher`, experiment C2) is behind `RECLAIM_EXPERIMENT_RECORD_MATCHER`, is off by default, and is not called by detection. The unused-credit reconciliation (`src/reconciliation/unusedCredits.ts`) is a separate module and not a detection rule.

## Currency

- Amounts are compared and reported in each currency's own places (QA Q8, fixed in run 2):
  - Each row is held in ten-thousandths (`UNITS_PER_MAJOR`, `toUnits`, :84–91) and rounded to its currency's ISO minor unit, never fewer than 2 places. USD, JPY, a blank cell and an unknown code therefore round exactly as before.
  - A blank row is priced in its supplier's one known currency, if it has exactly one (`buildFacts`, :246).
  - Thresholds scale to the minor unit: an overpayment needs 2 minor units (`OVERPAYMENT_MIN_MINOR_UNITS`), 2 fils in KWD as 2 cents in USD.
  - Unchanged: the 0.01 "paid in full" tolerance (`EPSILON`), and the intelligence envelope (`src/intelligence/envelope.ts`, AI off by default), which still works in hundredths.
  - Tests: `src/v4/data/currencyPrecision.test.ts`; golden `currencyGolden.test.ts` now expects KWD 1.234.
  - Payments and vendor totals in V4 use ISO minor units (`lib/currency.ts`).
- Rows in different known currencies are never compared (`incompatible`).
- **Engine totals** (`detectFindings`, :1166) read a blank currency as USD, and total in USD when findings span several currencies.
  - V4 does not use these totals. It re-totals per currency in `workspace/money.ts`, where a blank cell in a currency column counts as Unknown (QA Q6).
  - Anything still reading `result.recoverableTotal` / `reviewTotal` gets the old reading.

## Gaps and documented trade-offs (from `falsePositiveGolden.test.ts` and probes)

| Pattern | What happens | Status |
|---|---|---|
| Two separately invoiced charges of one price on one day, every month (two seats, two meters, one entity) | Was: every payment after the first became a "Same vendor and amount" review finding (11 findings, $550 on 12 legitimate payments), because the median gap was 0 and no series formed. Now: two monthly series, no finding | **Fixed in run 2 (QA Q16).** `falsePositiveGolden.test.ts` is a normal passing test; controls in `detection.sameDaySeries.test.ts` keep a third same-day charge, a reused invoice number and an unreferenced stream flagged. The same pattern with **no** reference at all stays quiet because of the routine-price guard (QA Q31, open) |
| Unreferenced rent paid late one month (Feb 25), then on time (Mar 1) | One low-severity review finding (2b, 14-day window) | Trade-off by design ("a payment that lands well inside the cadence is off-series and still assessed"). Not pinned |
| Partial payments on one invoice with **no** invoice-amount column | `repeated_invoice_review_v1` asks for review of the later payments | By design and worded as review. With an invoice amount, nothing is flagged (golden) |
| A distinctive invoice number (e.g. `INV-2025-0001`) used by two unrelated vendors at different amounts | At-risk finding for the sum of both payments | By design; not a claim. Common numbering schemes make this the most likely Rule 8 false alarm |
| An annual true-up at 12× a monthly price | `amount_outlier` review for (payment − median) | By design ("pull the contract"). Counts toward "Flagged for review" |
| Three- and four-decimal currencies | Was: finding amounts rounded to hundredths. Now: each currency's own places | **Fixed in run 2 (QA Q8).** Recovery stays USD-only, so no KWD request path opens |
| No rule exists for | Price variance against contract or PO, sales-tax overcharge, duplicate vendor master records with no overlapping payment, credits never applied (separate reconciliation module) | Out of scope for the pilot |

## Import idempotency and malformed input

| Property | Test |
|---|---|
| A byte-identical or renamed re-upload, or a retry, changes nothing | ledger/importIntegrity.test.ts "import identity…" |
| Overlapping batches bring in only new payments; two identical rows in one file are two payments | importIntegrity.test.ts "payments are never dropped…" |
| The same payments re-imported with CRLF endings, a BOM, reversed rows or reordered columns: same records, finding ids and totals | **ledger/idempotencyGolden.test.ts** |
| A fresh audit of reversed rows, or the file imported as two overlapping pieces: same findings and totals | **idempotencyGolden.test.ts** |
| Parser structure (empty file, BOM, quoted newlines, long fields, .xlsx read as text, European decimals refused) | lib/csv.adversarial.test.ts |
| Rows with no vendor, a non-amount, an impossible date, `1e3`, `"1,00"` or a blank amount are rejected with a reason; negatives, `(75.00)`, `$1,000.00` and quoted commas are read exactly | **idempotencyGolden.test.ts** |
| Rules-level false positives across all rules | lib/detection.adversarial.test.ts (FP/NEG cases), detection.defects.test.ts, detection.ledgers.test.ts |
| End-to-end false positives (legitimate patterns produce no findings and zero totals) | **lib/falsePositiveGolden.test.ts** (18 pass, 1 known failure pinned) |
