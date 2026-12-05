# D1 and D2: root object and money vocabulary

Decided November 28, 2026. Settles D1 and D2 from the redesign audit (`../README.md` §13). It also answers two of the intelligence layer's open questions: D1 "names for the recovery figures" and D2 "where account-wide views live" (`docs/product-intelligence/design-brief.md:108-109`).

## Founder answers

| Question | Answer |
|---|---|
| What is the root object? | **The company.** Every uploaded file and QuickBooks pull feeds one company ledger |
| Does "audit" survive as a word? | **No.** It leaves the product entirely. There are sources, findings and recoveries |
| What do people get without an account? | **The sample company only.** Uploading your own payments needs an account |
| Is an unclaimed discount recoverable? | **The customer decides.** A company setting, "Request unclaimed discounts", puts them on the Recoverable track when on and the Prevention track when off. It is on by default, matching detection and `claims.ts`. Some businesses won't ask a vendor for a 2% credit, so it must be their call. A discount window that was missed is always prevention |

---

## D1: The company is the root

### Decision

- One company = one organisation (`server/tenancy.ts`), with one ledger of payments.
- A CSV upload or QuickBooks pull is an **import**, listed under Settings → Data sources. It is provenance, not a workspace.
- Checks run over the **whole ledger** after every import, so findings, recoveries, vendors and figures are always company-wide.
- Time and source are **filters** on a page (date range, source, vendor), never a switcher that changes what the app is about.
- The word "audit" is removed from the product UI, URLs and exports.

### Why

- **The backend already works this way.**
  - `server/ledger.ts:1-23` is tenant-scoped. It deduplicates every import against everything the company already imported ("the same identity seen again is never a second payment"), and `deriveFindings` runs `detectFindings` over all of the company's records (`server/ledger.ts:555-558`).
  - The intelligence layer deduplicates cases across saved audits (`crossAuditKey`, `docs/product-intelligence/metrics.md`, "Case deduplication"). That is a workaround for the per-audit model.
- **The per-audit model loses money.** A bill paid in January and paid again in February is missed when January and February are separate audits. Today the user has to know to use "Add records to this audit".
- **The per-audit model blocks the Ramp structure.** Vendors, Payments, an account-wide Approvals queue and Home all need one ledger.

### What changes

| Area | Today | After |
|---|---|---|
| Navigation | Audit switcher in the top bar; every page scoped to one audit | No switcher. Date-range and Source filters on each page |
| Audits page | Its own nav item | Removed. Its contents move to Settings → **Data sources**: imports, row counts, rejected rows, coverage per import, QuickBooks connection, delete an import |
| Primary action | "Start an audit", "Start a new audit" | **"Import payments"** (top bar and Data sources) |
| Empty state | "No audit yet" | "No payments yet" with Import payments / Explore the sample company |
| Findings identity | Per audit | Per company; a finding's identity is its records, so re-importing never duplicates it |
| Exports | Per audit | Filtered exports: Findings CSV, Recoveries CSV, a recovery report for a chosen date range |
| Overview / Reports / Audits | Three summaries of one file | Home (company tasks) and Insights (company analysis) |
| URLs | `/audit?mode=findings` | Company-scoped routes. Exact paths are an implementation detail; `/audit` must go |

### Guests: sample only

- "Explore the sample company" opens the fictional café (80 payments, 12 vendors) as a company.
- Interpretation, open to veto: inside the sample people can click through a case (confirm, draft, approve, simulate send) so the recovery flow can be seen. Nothing is saved, and it resets on exit. They cannot import.
- **Import payments** asks for an account first.
- **Code this retires:**
  - the guest browser ledger (`src/ledger/projects.ts`, `projectIndex.ts`, `overflowStore.ts`);
  - the guest repeat-upload check (`src/ledger/uploadRegistry.ts`);
  - guest storage scoping.

  Signed-in data already lives on the server.

### Consequences that need follow-up

1. **The privacy pitch changes.** Copy such as "The checks run in your browser" (the import dialog; onboarding step 4 "read and checked right here in your browser"; landing pages) becomes false once the server parses imports (`server/ledger.ts:5-6`).
   - All of it needs rewriting before launch.
   - So does `docs/pilot-data-policy.md` if it makes the same claim.
   - The real story is still strong: sealed at rest under `DATA_KEY`, and tenant-bound (`server/ledger.ts:12-17`).
2. **The Free-plan limit loses its unit.** "The 3 lowest-value findings of each upload" and "one audit per ledger" assume uploads are separate. The repeat-upload refusal (`server/uploads.ts`, `409 repeat_upload`) exists only to stop people re-uploading to unlock more.
   - On one company ledger, re-uploads are deduplicated automatically, so that rule can go.
   - The Free limit needs a new unit, which folds into D6 (Free-plan gating).
3. **Flags to turn on.** `RECLAIM_SERVER_LEDGER=true` and `RECLAIM_INTELLIGENCE_API=1` become prerequisites (`server/config.ts:126-127`).
4. **Existing saved audits must migrate.**
   - Each saved audit's records are imported into its owner's company ledger, where the import dedup absorbs overlaps.
   - Case states fold by the stage rank already defined in `metrics.md` (recovered > requested > not recovered > confirmed > dismissed > needs info > unreviewed).
   - This needs the "one case identity across audits" that `metrics.md` lists as open for Jagan.
5. **Marketing.** The landing site uses "audit" as a noun ("sample audit") and as a verb. The product decision removes the noun. Whether marketing keeps the verb ("audit your payments") is a separate copy call.
6. **Multi-entity businesses.** One company is one organisation for now. A business with several legal entities would later get an Entity filter (from the source account), not separate workspaces.

---

## D2: One money vocabulary

### Root cause found in code

The contradictory figures in the audit come from **five parallel taxonomies**, not from bad copy:

| Taxonomy | Where | Buckets |
|---|---|---|
| `FindingClass` | `src/types.ts:103`, set by detection | recoverable / review / opportunity |
| `FindingClassification` | `src/types.ts:105`, set by `findingMetadata.ts:5` and `ledger/store.ts:489` | recovery_candidate / review_needed / preventive_security / future_savings |
| Claims | `src/lib/claims.ts` | claim / at risk / not a claim |
| Overview categories | `OverviewBento.tsx:54`, `Dashboard.tsx:458-460` | Possible recovery / Needs review / Security / Future savings |
| Ad-hoc Recoveries filter | `RecoveryFlow.tsx:25` | "class recoverable OR exact or near duplicate", with no evidence gate |

They disagree:

- On unclaimed discounts, detection and `claims.ts` say recoverable, while `findingMetadata.ts` says future savings.
- On shared invoice numbers, `claims.ts` says at risk, while the classification says review needed.
- On what "to decide" means, `RecoveryFlow.tsx` bypasses the evidence gate.

That produces "$0" on one page and "$13,610" on another for the same idea.

**Fix:** one taxonomy module that every screen, export, email and assistant answer reads from. `claims.ts` is the seed, because its split already matches the decisions below. The six recovery figures in `src/intelligence/recoveryVisibility.ts` (`metrics.md`, recovery-v0.1) become the only source of money aggregates.

### 1. Nouns

| Word | Meaning | Not to be used for |
|---|---|---|
| **Payment** | One row in the company ledger | — |
| **Import** | One file or QuickBooks pull that added payments | ~~audit~~, ledger, upload (as a noun in UI) |
| **Check** | One of the 8 detection rules | rule (in UI), test |
| **Finding** | Something a check flagged: one or more payments plus the reason | flag, issue, case, lead |
| **Recovery** | A recoverable finding someone confirmed and is pursuing with the vendor | case (in UI), claim |
| **Request** | The message asking the vendor for money back | letter, outreach, claim |
| **Return** | Money that came back: a refund, an applied credit or an offset | recovery (as money), money back, savings |
| **Vendor** | Who was paid | ~~supplier~~ (used 26 times in today's UI against 78 for "vendor"; pick one) |

### 2. Tracks: what kind of finding it is

Every finding belongs to exactly one track, decided by its check (`claims.ts`: `isClaim`, `isAtRisk`). There is one exception: "Discount not taken" follows the company's **Request unclaimed discounts** setting.

| Track | Checks | Can end in money back? | Leads to |
|---|---|---|---|
| **Recoverable** | Duplicate payment, Possible duplicate, Overpayment, Unusual amount, and Discount not taken when the setting is on | Yes | A recovery |
| **Risk** | Bank details changed, Invoice number shared by two vendors | No: verify before paying again | An internal review |
| **Prevention** | Discount window missed, and Discount not taken when the setting is off | No: a process fix for next time | An internal note |

**The setting:**

- **Location:** Settings → Checks.
- **Default:** on.
- **Effect when switched:**
  - Open "Discount not taken" findings move between tracks, and the figures follow.
  - A finding that already has an approved request or a recorded return stays a recovery. Changing a policy must never hide a request that has been sent, the same rule `planGates.ts` applies to locked findings.
- **Per-vendor exception:** an optional later step. "Don't request discounts from this vendor" belongs with business memory (`docs/product-intelligence/business-memory.md`), not in v1.

### 3. Check names (no codes)

The DUP / NEAR / OUTL / OVER / DISC / MISS / BANK / INV# chips go away. Each check has one plain name, used everywhere.

| Code type | Name | Today's labels it replaces |
|---|---|---|
| `exact_duplicate` | Duplicate payment | Exact duplicate payment, DUP |
| `near_duplicate` | Possible duplicate | Near-duplicate payment, NEAR |
| `overpayment` | Overpayment | Overpayment vs. invoice, OVER |
| `unclaimed_discount` | Discount not taken | Unclaimed early-payment discount, DISC |
| `missed_discount` | Discount window missed | Missed early-payment discount, DISC, MISS |
| `amount_outlier` | Unusual amount | Payment amount outlier, OUTL |
| `bank_account_change` | Bank details changed | Vendor bank-account change, BANK, Security alert |
| `shared_invoice_number` | Invoice number shared by two vendors | Invoice number shared across vendors, INV# |

### 4. Statuses

One status per finding. Tabs group statuses; the track is a column and a filter.

**Recoverable track** (`CaseStageView` in `src/contracts/financial.ts` plus the approval and vendor-update fields):

| Status | Condition in code |
|---|---|
| Needs review | `unreviewed` |
| Needs info | `needs_info` |
| Ready to request | `confirmed`, evidence gate passed, no `approvedAt` |
| Approved | `confirmed`, `approvedAt`, not sent |
| With vendor | `requested`, no agreement, no return recorded |
| Vendor agreed | `requested`, latest vendor update agreed, promised or credit issued, not fully returned |
| Partly returned | `requested`, a recorded return > 0 with a balance outstanding |
| Returned | `recovered` |
| Closed, nothing returned | `not_recovered` |
| Dismissed | decision "expected" / "not an issue" |

**Reconciliation is a separate marker,** not a status: Reconciled or Not reconciled, shown beside Returned. This follows Ramp keeping sync status apart from payment status (`research/ramp-core-product.md`, principle 13).

**Risk and Prevention tracks:** Needs review → Investigating → Resolved, with the outcome recorded; or Dismissed.

**Tabs:**

- **Findings:** To review · Needs info · Risk · Prevention · Dismissed · All. A recoverable finding moves to Recoveries once it reaches Ready to request.
- **Recoveries:** Ready to request · Approved · With vendor (With vendor, Vendor agreed, Partly returned) · Returned · Closed. Reconciliation is a filter.

### 5. Money figures

Each figure is a total over findings or recoveries in one status group. Rules:

- **Never summed** with each other or across currencies. There is no "pipeline total", which removes "Recovery path $13,610 across every stage".
- **One label everywhere:** tiles, tables, chart legends, filters, CSV headers, assistant answers and emails.
- **The definition lives in an "i" popover,** not in the label or in a paragraph on the page.

| Label | Definition (popover text) | Code source | Replaces |
|---|---|---|---|
| **Flagged for review** | Payments on recoverable findings no one has reviewed yet. What a check flagged, not money owed | `flaggedForReview` (`recoveryVisibility.ts`, same rule as `selectors.isFlaggedForReview`) | Payments involved in checks; Needs review; Open flagged value; To decide; Possible recovery |
| **Payments to verify** | Payments on open Risk findings. Confirm them before paying the vendor again | `atRisk` (`selectors.ladder`, `isAtRisk`) | Security alerts; Security; At risk |
| **Prevention** | What open Prevention findings cost: missed discount windows, plus discounts not taken when you've chosen not to request them. A process fix, never money back | New figure: open Prevention-track value | Future savings; Protected |
| **Ready to request** | Recoverable findings whose evidence passed and that have no approved request yet. The most a request could ask for | `ladder.verified` (`figuresOf().verified`). Add to `recoveryVisibility` as `readyToRequest` (see below) | Evidence-supported possible requests; Recovery candidates; Potential recovery; Ready to claim; Supported by evidence; Prepared |
| **Outstanding** | Approved requests not yet covered by a return you recorded | `approvedOutstanding` | Approved outstanding requests; In recovery; With the vendor; Requested, still outstanding |
| **Vendor agreed** | What vendors said they will still return on open requests. A statement, not money | `promised` | Vendor agreed; Return pending; Supplier said it will return |
| **Returned** | Refunds, applied credits and offsets you recorded, each with a reference | `customerRecordedReturns` | Returns recorded by your team; Recovered; Money back; Returned (recorded by you); Verified returned |
| **Matched** | Returns matched to a bank or accounting record. Not available yet: shown as "—", never as $0 | `matchedReturns` (null until return matching ships) | Returned (matched to your records) |

**Why "Ready to request" is not `supportedPotential`.** The intelligence model's `supportedPotential` covers every open supported case, including ones already approved, so it overlaps `Outstanding`. A Ramp-style lifecycle view needs disjoint buckets per tab. `ladder.verified` (supported, with no approved request) is the disjoint one. Keep `supportedPotential` as the ceiling shown inside a recovery ("Supported up to $6,800.00"). Add `readyToRequest` to `recoveryVisibility.ts` so the account-wide model carries it.

**"Matched" and the signature tick.** "Returned" is customer-recorded; "Matched" is independently confirmed. The reconciliation tick proposed in `../README.md` §6.3 appears only on matched figures. That gives the honesty rule one visual instead of footnotes.

### 6. Words with rules

| Word | Rule |
|---|---|
| owed, owe | Never. Reclaim does not know what is owed |
| recovered (as a money figure) | Never. Use **Returned**. "Recoveries" stays as the page and object name |
| verified | Only for **Matched** returns, and only after return matching ships |
| potential, possible, candidate, claim | Not in the UI. Use the status or figure names above |
| savings, saved, protected | Not in the UI. Prevention is "Prevention" |
| fraud | Never. Risk findings say what changed ("Bank details changed") |
| audit | Never in the product (D1) |
| supplier | Never. Use **vendor** |
| money back | Not as a label; fine in a sentence of help text |

### 7. Number format

- One money component for every amount: always cents, with tabular figures.
- Show the currency code only when a non-USD figure is on the screen.
- Never mix "$18,174" and "$18,174.00" on one page.
- Mixed currencies sit on separate lines and are never converted (already the intelligence rule).
- Seven formatters exist today (`research/frontend-code-audit.md` #9); all of them collapse into this component.

### Code changes these decisions require

Listed for planning only; nothing has been changed.

1. **One taxonomy module** (for example `src/lib/glossary.ts`): track by check from `claims.ts`, check names, status labels, figure labels and popover definitions. Every view, `findingsExport.ts`, `labels.ts`, the assistant and email templates read from it.
2. **Unclaimed discount follows a company setting.**
   - Add a company-level `requestUnclaimedDiscounts` setting (default true).
   - Make the track a function of check plus setting in the taxonomy module, used by `claims.ts`, `findingMetadata.ts:5` and `ledger/store.ts:489`. Today the last two hard-code `future_savings`.
   - Confirm the evidence gate and `recovery/playbooks.ts:12` cover it end to end.
   - `flaggedForReview` and its legacy fallback in `metrics.md` must include `unclaimed_discount` when the setting is on.
   - Findings with an approved request or recorded return keep their recovery when the setting changes.
3. **Shared invoice number becomes the Risk track** in the classification, to match `claims.ts`.
4. **Delete the parallel taxonomies:** `FindingClass` usage for display, `OverviewBento` `KIND_LABEL`, `Dashboard.tsx:458-460`, and the ad-hoc filter in `RecoveryFlow.tsx:25`.
5. **Add `readyToRequest`** to `recoveryVisibility.ts`; replace `DRAFT_RECOVERY_LABELS` (`viewModels.ts:110`) with the labels above.
6. **One `<Money>` component** replacing the seven formatters.
7. **D1 plumbing:** turn on the server ledger and intelligence API, migrate saved audits, remove the switcher and the guest ledger, and rewrite browser-processing copy.

### Still open, now unblocked

- **D6, Free-plan gating.** Settled in `D6-free-plan-gating.md`.
- **Case identity across saved audits** for migration (Jagan, `metrics.md`).
- **Marketing use of "audit" as a verb** (D1 consequence 5).
