# 08 · Vendor profiles (quick-preview panel and full page, D4 / D12)

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

Example: Sierra Coffee Supply.

- **Quick preview panel** (from any vendor name): name + monogram, paid this year $95,342.50 across 44 bills / 45 payments, open findings and recoveries, bank-detail status, "Open profile".
- **Full page**: `entity` 40 px name with a 32 px monogram; the year's paid figure heads the page; a monthly paid chart Jan–Nov (6,420 … 22,790) with November's $9,950.00 unusual-amount bill marked; the leak reading **written beside the chart** ("Average bill $2,012.33, up 18% since June · discount taken on 4 of the last 10 bills", D12) with vendor and bills as chips, each ending in a Review action.
- Tabs: Overview · Payments (45) · Bills (44) · Findings · Recoveries · Contacts (Priya, AR).
- A **change log** of vendor facts (bank details changed, new contact) with old → new values (Golden State Packaging case, Risk).
- Payments table with a count footer ("45 payments this year"), no money total (D-2).

## Primary reference

**`01-reference-library/attio/34-person-record-overview-highlights-prev-next.jpg`** (Attio record page, Overview).

Take:
- **Structure.** Header strip with **"1 of 20 in Recently Contacted People" and ↑↓** (keeps list position), close; left column of record details (icon + label + value or grey "Set…"); right column with a tab strip carrying counts (Activity, Emails, Calls 0, Notes 0, Tasks 1, Files) and an Overview of **six small highlight cards** (label + icon + value), then a short Activity list, Notes, Tasks.
- **Measurement.** Left details column M: 360–825 img = **349 CSS**; highlight cards in a 3 × 2 grid (≈ 255 CSS each); activity rows M: ~30 CSS pitch (see regions below).
- **Behaviour.** Empty facts shown as grey "Set …" placeholders, no boxes (Attio 14).

Do NOT take: highlight cards as the main content (Reclaim leads with the money chart and reading, P13); coloured object icons; Ask Attio button in the header (Ask Reclaim is in the shell).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/mercury/32-recipient-profile-panel-toast.jpg` | The **quick-preview panel**: "Recipient's profile" header with ×, avatar + name + Edit, sections (Payment Details, "No payment history · Pay recipient", tax documents) separated by hairlines, an action row at the bottom; toast with an inline next action | Sandbox empty data; Pay recipient (Reclaim never pays) |
| `01-reference-library/attio/11-company-record-activity-changes.jpg` | **Change log with old → new values** grouped by period ("This week", "June"), collapsible ("Hide all changes"), beside a Details column: the form for "Bank details changed: ••4410 → ••9927, Nov 18, by QuickBooks sync" | Star ratings, coloured category chips |
| `01-reference-library/ramp/06-vendor-profile-bills-pos.png` | Two-column vendor page: Bills table (invoice #, dates with **"Overdue" under the due date** in red text, amount right) with footer "1–5 of 7 bills →", and a rail of Vendor details / Contact details as label/value pairs (workflow; M: 2.00x) | Chartreuse "New"; Purchase orders |
| `01-reference-library/mercury/46-insights-money-in-out-breakdown-bars.jpg` | **Share of spend** as a ranked table with a thin inline bar and % ("Refero 15.5%"), "Remaining recipients 29.2%": the concentration fact for a vendor (D12) | Masked values; Source/Category/GL tabs |
| `01-reference-library/rillet/31-vendors-possible-duplicate-merge.png` | A **Possible Duplicate** column in the vendor list and a select-two then **Merge** action bar: the vendor-master duplicate check (same vendor, two records) as a list action | Purple Merge button; docs callout bubbles; the blurred surrounding chrome |

Late additions from acquisition B (2026-12-03): Rillet 31. Primary unchanged.

## Principles that apply

- **P2:** `entity` 40 / 400 name, one display size per page.
- **P11:** the reading lives beside the chart permanently (Mercury Insights), not in an overlay (V2 Vendor fault 1).
- **P10:** the bank-change row gets the risk treatment; passive facts ("Unusual amount") are risk-ink text; an open finding is a 20 px tag that links to it.
- **P9 / P13:** payments table in the 720 main column, amount next to the bill number, count footer.
- **P3:** details rail label 96 / value, pitch 28, no rules.
- Charts (COL §9.6): history bars `#e4e7e4` → `#979d98`, the flagged November bar in risk ink, figure and comparison above the chart, values on hover.

## Reclaim-specific needs no reference covers

- **Price creep** read from a vendor's own bill history ("average bill up 18% since June") with the bills as evidence chips.
- **Discount capture rate** ("4 of the last 10 bills").
- **Bank-detail history** as a security fact with who/what changed it (QuickBooks sync vs a person).
- The same vendor object in two depths (panel and page) with the same header grammar.

## Recreation candidate

**`01-reference-library/attio/34-person-record-overview-highlights-prev-next.jpg`** · scale E: 1.333. Not on the Phase 4 shortlist (the full-page layout is covered by `linear/19`, the panel by `mercury/02`). If recreated, regions (reference px, read from a 100 px grid overlay of the full image):

```json
[{"name":"sidebar","x":0,"y":0,"w":348,"h":1205},
 {"name":"pager-header","x":348,"y":0,"w":1572,"h":62},
 {"name":"record-header","x":360,"y":70,"w":465,"h":110},
 {"name":"details-column","x":360,"y":195,"w":465,"h":400},
 {"name":"tab-strip","x":825,"y":62,"w":1095,"h":58},
 {"name":"highlight-cards","x":850,"y":185,"w":1045,"h":225},
 {"name":"activity-list","x":850,"y":450,"w":1045,"h":230},
 {"name":"tasks","x":850,"y":780,"w":1045,"h":95}]
```

Measured: details column 360–825 img = **349 CSS**; highlight cards 3 × 2, each ≈ 340 img = 255 CSS wide; activity rows at 39–40 img = **~30 CSS** pitch.

## Gaps still unfilled

- **No full vendor profile with real payment history** from Mercury, Linear or Attio (Mercury 32–33 are sandbox; Attio is CRM data). Ramp 06 is the only populated money vendor page.
- No vendor page with a monthly paid chart and a written reading together.
