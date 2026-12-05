# 03 · Findings table

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

- List the November findings (9 needing review, plus Bayview just confirmed) with: vendor (20 px monogram anchor), finding type ("Duplicate payment", "Discount not taken", "Bank details changed"…), track (Recoverable / Risk / Prevention), amount, the AI **check result** in its own column (C9, D-1), and the D2 status.
- Tabs or filters by status (Needs review, Needs info, Ready to request…) and by track; group by vendor or track.
- Triage at speed (D4): select a row → drawer opens; Confirm / Dismiss auto-advances; Undo toast; optional keys.
- Bulk select with a floating bar (Confirm all clear duplicates? no: bulk actions never contact vendors, D8).
- Footer with the count only: "9 findings" (D-2).

## Primary reference

**`01-reference-library/mercury/01-transactions-table-banking-ai-category.jpg`** (Mercury Banking, Transactions).

Take:
- **Structure.** 28 px title "Transactions" top-left; toolbar of chip-buttons (Saved views · Filters · Date · Keyword · Amount) and icon controls right; a **summary strip** of three labelled figures under it; then the table: checkbox · date · logo + name · amount · account · method · category · attachment.
- **Measurements.** Rule pitch M: 63.5 img = **47.6 CSS** (E: 48) over 12 rows (`hlines` at 379, 442, 505 … 1140); header band 326–378 img (M: 39 CSS); title, toolbar, strip and checkbox column share x≈300 img (P7); amount and its header end on one right edge (x≈1013 img).
- **Components.** The 28 px logo circle as the row anchor; the "Failed" pink tag beside the name only on exceptions (P10); amounts tabular with raised cents (Reclaim keeps full cents in tables, C13); the AI-suggested category as a chip "✦ Content ×" that clears on confirm (P11).

Do NOT take: the 38 px category select in every row (Reclaim rows have no inline control, so pitch is 44, C16); summary strip that sums money in and out (D2); the old shell's Banking/Books toggle; struck-through amounts (Reclaim does not cross out a finding's money).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/linear/02-issue-list-multiselect-action-bar.jpg` | Group header bands with count ("In Progress 5") at the row pitch, no row rules; fixed-width glyph columns at the left; the floating **"6 selected · Actions"** pill at bottom centre | Label chips, estimates and avatars on every row (too much per row) |
| `01-reference-library/linear/04-issue-list-row-hover.jpg` | Hover = a soft fill (Δ≈6) plus the checkbox appearing at the row start; nothing else moves (P12) | — |
| `01-reference-library/ramp/29-ai-for-approval-suggested-action.png` | The AI verdict as a **separate column of two fixed states** ("Review recommended" / "Ready to approve") as chips, sortable, next to the workflow status ("0 of 2 approvals"); footer "1–7 of 7 bills" (workflow precedent for C9) | The money total in the footer (D-2); chartreuse Approve on every row; Ramp sizes (scale 1.73x, ratios only) |
| `01-reference-library/mercury/53-ai-filter-applied-showing-results-for.jpg` | Natural-language filtering inside the ordinary Filters menu: the AI's reading restated ("Showing results for: Outgoing transactions to Apple · Reset") and turned into removable chips; "Was this helpful?" This is how "Ask Reclaim" filters Findings | — |
| `01-reference-library/ramp/56-ai-bill-review-recommended-overbilled-po.png` | The reason list for an **overbilled-vs-PO** finding: each line one sentence with both figures ("$22k billed vs $20.5k PO amount", "$1.00 per credit instead of the contracted rate of $0.85"), marked with a small x; this is the wording model for the Findings row's reason column and for D2 (show both figures, never a sum) | The bill-entry form and invoice preview; the lime Create bill button; Ramp sizes (E: ~1.33x) |

Late additions from acquisition B (2026-12-03): Ramp 56. Primary unchanged.

## Principles that apply

- **P8:** 44 px one-line rows (13 px text + 20 px monogram), 36 px header, rules `--line-subtle` full-bleed, no zebra, no card.
- **P9:** monogram anchor at the page edge; amount 13 / 400 tabular, right-aligned to its header, full cents.
- **P10:** normal findings carry no badge; Risk-track rows get a 20 px tag; no warning triangles.
- **P11 / C9:** "Check result" column with a short fixed vocabulary (founder question), dashed outline while unconfirmed.
- **P12 / C8:** current row = `--surface-selected` + 2 px ink bar; selection never changes weight.
- **P13:** 44 px footer "9 findings"; title, tabs, toolbar and first column on one edge (P7).
- **C19:** the drawer overlays the list, so vendor, type, amount and check result stay in the left ~800 px.

## Reclaim-specific needs no reference covers

- **Three tracks with different money meanings** (Recoverable / Risk / Prevention) in one list without summing (D2).
- **Auto-advance after Confirm / Dismiss** with the row staying still (D4): references show selection, not a queue that moves on.
- A finding that spans **two payments** (Nov 6 and Nov 13) in one row.
- Dismiss needs a reason menu; no list reference shows that inline.

## Recreation candidate

**`01-reference-library/mercury/01-transactions-table-banking-ai-category.jpg`** · scale E: 1.333. Regions: `regions/01-transactions-table-banking-ai-category.json`.

```json
[{"name":"sidebar","x":0,"y":0,"w":278,"h":1200},
 {"name":"top-band","x":278,"y":0,"w":1642,"h":62},
 {"name":"page-title","x":300,"y":90,"w":260,"h":60},
 {"name":"toolbar","x":300,"y":160,"w":1600,"h":60},
 {"name":"summary-strip","x":300,"y":240,"w":1600,"h":80},
 {"name":"table-header","x":300,"y":327,"w":1600,"h":52},
 {"name":"first-rows","x":300,"y":379,"w":1600,"h":381},
 {"name":"logo-and-name-column","x":300,"y":379,"w":400,"h":760},
 {"name":"amount-column","x":900,"y":327,"w":130,"h":820},
 {"name":"ai-category-chip","x":1510,"y":445,"w":270,"h":60},
 {"name":"failed-badges","x":590,"y":515,"w":80,"h":230}]
```

Most important for fidelity: `table-header`, `first-rows`, `amount-column` (right edge and cents) and `logo-and-name-column` (anchor). The table footer is cut by Mobbin's band; use `mercury/02` for the footer.

## Gaps still unfilled

- No reference shows a **queue that advances** after a decision (only static selection).
- No reference with a Dismiss-with-reason inline flow in a list (Airwallex 25 and Remote 10 are modal).
- Linear's keyboard triage list (Triage view) is not in the library.
