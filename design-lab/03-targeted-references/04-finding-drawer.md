# 04 · Finding detail drawer (side panel, expandable to a full page, D4)

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

Example: Pacific Produce Co., Duplicate payment $2,180.00, INV-88213 paid Nov 6 and Nov 13.

- Header: "1 of 9" with ↑↓ to step the queue, expand-to-full-page and close (C11).
- **Verdict first** (P11, P12): the check result as a 15 px heading, one sentence with vendor and amount, 1–3 reasons each ending in a record chip (`INV-88213`, `ACH Nov 6`, `Check 1047`), "3 checks passed ›". Plain words, never a percentage (D7).
- **Proof as a ledger**: the two payments side by side (Paid · Bill · Amount · Method, First vs Second), tabular, full cents.
- Proof tier (D5): Quick check 3 confirmations, pre-filled where known.
- Activity and comments.
- **Sticky footer** with Confirm (primary, key C) · Needs info (I) · Dismiss (D, reason menu); after a decision the drawer advances and an Undo toast appears (D4).
- For "Bank details changed" (Golden State, $2,315.00): the one bordered, tinted verdict box (P10).
- The AI never dismisses or confirms on its own (D8).

## Primary reference

**`01-reference-library/mercury/02-transactions-detail-drawer.jpg`** (Mercury new shell, transaction drawer over the table).

Take:
- **Geometry.** Drawer from x 1410 to 1910 img = **375 CSS**, starting under the 60 CSS band (hairline M: y 80 img), inset from the window edge, rounded, with a short shadow (M: ~4.5 px reach at 4%, COL §1). It **overlays** the table; the selected row is filled and the table keeps its place (C19).
- **Reading order.** Small title line → large amount with raised cents (−$2.55) → a vertical two-step timeline (card → merchant) → fields (GL code select with a help line) → notes → attachments → comment composer pinned at the bottom with "@ mention · Enter to send".
- **Restraint.** No rules between fields; one quiet section label per block (P3).

Do NOT take: the close-only header (Reclaim needs the queue header from `mercury/03`); the 375 width (C6 derives 400 from the two-payment grid); the GL select and receipt drop zone; the composer as the bottom element (Reclaim pins the decision footer; comments sit above it).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/mercury/03-books-transactions-drawer.jpg` | The **queue header**: ↑ ↓ on the left, expand and close on the right (C11); amount with a small type chip ("$1.00 · Money out"); a two-column label/value grid (Account / Type, Date / Description); a "Line items" mini-table | The full-height lavender sheet and eyebrow "TRANSACTION" in uppercase; the dismissible AI promo banner |
| `01-reference-library/ramp/30-ai-bill-review-recommended-queue.png` | The verdict section as the first thing: "Review recommended" heading, one sentence naming vendor and amount, a reason ending in **evidence chips** ("Line 1", "3 bills"), "6 checks passed" link, thumbs; the decision (Reject / Approve) in a footer that stays on screen; Prev / Next queue | The invoice preview pane (Reclaim proof is a payment comparison, not a document); green-filled Approve; Ramp absolute sizes (scale 1.73x) |
| `01-reference-library/linear/30-triage-intelligence-duplicate-reason-dark.png` | "Why this looks like a duplicate" as bullet reasons, and one explicit **"Mark as duplicate"** button: the exact D7/D8 shape for a duplicate payment | Dark theme; the hover-card container |
| `01-reference-library/linear/28-triage-intelligence-suggestions-dark.png` | Suggestions drawn as the properties they would set, **dashed while pending**, ✓ when accepted (the unconfirmed-machine-output mark, P11) | The "✳ Triage Intelligence" branded header (verdicts are labelled by what they say) |
| `01-reference-library/notion/04-page-side-peek.jpg` | Peek header with ">>" close and **expand-to-full-page** icons at its top-left; the page behind stays visible (D4 "expandable to a full page") | Dimmed left page; ~50% width |
| `01-reference-library/ai-products/glean/19-flagged-account-evidence-timeline.png` | The drawer body order: **one cause sentence** in red-ink lead ("flagged ... one connected issue is driving the drop"), a short plain paragraph, a **2x2 grid of evidence tiles** (label, big figure, small source note, source mark at the right), then a **dated timeline** ("Tue 8/25 ...") with a coloured dot per event. Matches D7/D8: reason first, figures next, dated proof last | The inline expansion inside a table row (Reclaim uses the overlay drawer, C19); red container border; video frame scale (E: ~0.7x) |
| `01-reference-library/ramp/57-ai-bill-line-item-exceeds-po-blocking.png` | A billed line paired directly with its **contract (PO) line** underneath, a connector glyph between them, and a red one-line strip "Line item amount exceeds PO · Blocking" with "Amount exceeds threshold" under the field: the per-line evidence layout for a price-variance finding | The QuickBooks category and class fields; the editable form chrome; Ramp lime button |

Late additions from acquisition B (2026-12-03): Glean 19, Ramp 57. Primary unchanged.

## Principles that apply

- **P12:** verdict first, sticky 56 px footer with one filled primary and its key hint; auto-advance with Undo, not a dialog.
- **P11:** check result in words; record chips as sources; dashed outline until Dana confirms.
- **P6 / C6:** 400 wide, under the band, inset 8, r 12, level-1 shadow (≈5 px, ink-tinted).
- **P3:** fact grid label 96 / value, pitch 28, no row rules; one hairline + 24 between sections.
- **P10:** only bank-details-changed gets the bordered tinted box (`#fdf2ef` / `#9a2b1d`).
- **P9 / C13:** proof amounts full cents, tabular, aligned so the duplicate reads as two identical columns.

## Reclaim-specific needs no reference covers

- **The two-payment proof ledger** (First vs Second payment) is Reclaim's signature object; no reference compares two payments side by side in a drawer (Rillet 22's bank-vs-book match modal is the nearest, as a modal).
- **Proof tiers** (D5) folded into the reasons: a 3-item Quick check with pre-filled facts.
- **Expand to full page** preserving the queue position ("1 of 9" carried over): Attio 34 shows "1 of 20" on a full record page, but no product shows the same object switching between panel and page.

## Recreation candidate

**`01-reference-library/mercury/02-transactions-detail-drawer.jpg`** · scale E: 1.333. Regions: `regions/02-transactions-detail-drawer.json`.

```json
[{"name":"sidebar","x":0,"y":0,"w":274,"h":1200},
 {"name":"top-band","x":0,"y":0,"w":1920,"h":81},
 {"name":"page-title","x":300,"y":105,"w":220,"h":65},
 {"name":"toolbar","x":300,"y":175,"w":720,"h":50},
 {"name":"summary-strip","x":300,"y":250,"w":500,"h":70},
 {"name":"table-header","x":300,"y":335,"w":1110,"h":52},
 {"name":"selected-row","x":300,"y":387,"w":1110,"h":63},
 {"name":"rows","x":300,"y":387,"w":1110,"h":380},
 {"name":"list-footer","x":300,"y":1090,"w":250,"h":45},
 {"name":"drawer","x":1410,"y":92,"w":500,"h":1108},
 {"name":"drawer-header","x":1410,"y":92,"w":500,"h":100},
 {"name":"drawer-amount","x":1430,"y":215,"w":200,"h":60},
 {"name":"drawer-timeline","x":1430,"y":290,"w":480,"h":170},
 {"name":"drawer-fields","x":1430,"y":510,"w":480,"h":490},
 {"name":"drawer-composer","x":1430,"y":1030,"w":480,"h":140}]
```

Most important: `drawer` edge and shadow, `drawer-amount` (raised cents), `selected-row` fill, `top-band` hairline crossing both columns.

## Gaps still unfilled

- No reference drawer holds a **pinned decision footer and a comment composer together**.
- No captured drawer-advance motion (INT §12: no motion frames).
- Linear's peek panel (space-bar preview) is still missing.
