# 07 · Payment records (side panel, D4)

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

- A searchable **ledger** of the company's 1,284 QuickBooks payments (Jan 1 – Nov 27, 2026, 61 vendors). Dana checks findings against it; it is not a triage queue.
- Dense one-line rows (36, CMP §1a): date · vendor · amount (right, tabular, full cents) · method ("ACH", "Check 1031") · bill number · memo · status (empty for ordinary payments; "In finding: Duplicate payment" only where a finding uses the payment).
- "+" filter chips (Vendor, Date, Amount, Method, Import, In a finding), group by vendor or month, Edit columns, Export.
- Footer "1–50 of 1,284 payments ‹ ›", **no money total** (D2).
- A payment opens in a **side panel** (D4): amount, method, bill, account, the import it came from, the QuickBooks link, and any finding that uses it.

## Primary reference

**`01-reference-library/mercury/03-books-transactions-drawer.jpg`** (Mercury Books grid with the transaction panel).

Take:
- **Density.** Rule pitch M: 45.6–46 img = **34.1–34.5 CSS** over 10 rows (`hlines` 685, 731, 777 … 1143), row numbers in a narrow first column, numeric dates, amounts with a true minus and no `$`, a sort control on each header, chevron at the row end (CMP §1a: "the Books case").
- **Panel.** Queue header (↑ ↓, edit, comment, link, expand, close), amount with a type chip, a two-column label/value grid, a small "Line items" table and a metadata card.
- **Toolbar.** Review · Filters · Categorization method chips above the grid.

Do NOT take: the lavender full-height sheet; the AI promo banner above the grid; the "Uncategorized" dashed chip styling; uppercase "TRANSACTION" eyebrow; dropping `$` (Reclaim keeps `$2,180.00` so a bookkeeper can match it).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/stripe/12-all-activity-ledger-table.jpg` | Ledger with amount first, **monospace transaction IDs**, rows that grow only when the description wraps (M: 34 one line, 53 wrapped), "+" add-filter chips, footer "12 items" | Bold signed amounts (P1); Stripe's navy |
| `01-reference-library/ramp/16-batch-payment-drawer.png` | Payment panel content: status as a **4-step bar** (Awaiting approvals → Scheduled → Payment initiated → Payment delivered), "Estimated arrival date", "Keep an eye out for this payment" statement-descriptor note, Pay from / Pay to blocks, the bills it paid (workflow) | 40 px title, boxed fields, Cancel payment (Reclaim never moves money) |
| `01-reference-library/mercury/50-transactions-chart-group-tooltip.jpg` | Optional chart over the ledger with a per-group breakdown panel and a hover tooltip (Net change / Money in / Money out); useful when Payments is filtered to one vendor | The pink area fill; summed in/out figures (D2) |
| `01-reference-library/attio/44-people-table-comments-side-panel.jpg` | Dense grid rows with a status **dot + word**, footer "20 count", and a narrow side panel that keeps the table readable | Reflow of the table under the panel (Reclaim overlays, C19) |
| `01-reference-library/rillet/22-cash-rec-edit-match-modal-difference.png` | Bank transaction and ledger transaction **side by side** in one row, then candidate matches, then a three-figure footer "Amount · Selected · Difference": the closest library model of a two-payment comparison (D2: both figures shown, the difference stated, never a sum) | Modal container; multi-currency and FX badges; docs callout bubbles |
| `01-reference-library/rillet/27-account-reconciliation-final-difference-checks.png` | A dense ledger with **Book balance / Subledger balance / Difference** columns and a final check column: how a records table proves two sources agree, row by row | Purple attachment glyphs; the full-width green check cells (Reclaim uses a small mark, accent is fill-only) |

Late additions from acquisition B (2026-12-03): Rillet 22, Rillet 27. Primary unchanged.

## Principles that apply

- **P8:** dense 36 pitch for Payments only; one table never mixes pitches.
- **P9:** amount beside the vendor, never last; tabular, full cents; optional 20 px monogram.
- **P10:** ordinary payments carry nothing in Status.
- **P13:** footer count and pager, no total.
- **P6:** panel level 1, 400 wide, same header grammar as the finding drawer (↑↓ · expand · close).
- **P1:** IDs in Geist Mono only for machine IDs (QuickBooks txn id), not invoice numbers.

## Reclaim-specific needs no reference covers

- **Payment ↔ finding link**: a payment that is half of a duplicate shows its twin and the finding; no ledger reference links two rows as a pair.
- **Import provenance** per payment (which sync or CSV import added it, D1 "one running record").
- Payments to verify ($12,653.00) as a D2 figure on a filtered view, without becoming a ledger total.

## Recreation candidate

**`01-reference-library/mercury/03-books-transactions-drawer.jpg`** · scale E: 1.333. Not on the Phase 4 shortlist (the drawer craft is covered by `mercury/02`, the table craft by `mercury/01`). If recreated, regions (reference px):

```json
[{"name":"grid-header","x":310,"y":642,"w":838,"h":44},
 {"name":"grid-rows","x":310,"y":686,"w":838,"h":460},
 {"name":"panel-header","x":1178,"y":30,"w":742,"h":60},
 {"name":"panel-amount","x":1250,"y":190,"w":220,"h":60},
 {"name":"panel-fields","x":1250,"y":335,"w":600,"h":270},
 {"name":"panel-line-items","x":1255,"y":670,"w":590,"h":135}]
```

## Gaps still unfilled

- No populated **payment detail panel** from Mercury/Linear/Attio with method, check number and bill (Mercury 02 is a card transaction).
- No ledger showing a pair of linked duplicate payments. Rillet 22 (bank vs ledger, Amount / Selected / Difference) and Rillet 27 (difference column) are the nearest comparison layouts.
- Stripe 32's Edit-columns menu is indexed but was not re-viewed for this map.
