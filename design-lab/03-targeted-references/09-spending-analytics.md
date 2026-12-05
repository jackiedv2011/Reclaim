# 09 · Spending analytics (leak-focused only, D12)

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

- Only leak lenses (D12): **price creep** (Sierra average bill $2,012.33, up 18% since June), **missed discounts** (taken on 4 of the last 10 Sierra bills; Prevention $96.80), **unusual amounts** (Sierra $9,950.00 on Nov 21), **new or changed vendors** (Golden State bank change), **concentration** (share of paid by vendor), **duplicate risk** (invoice number shared by two vendors).
- No budgets, forecasts or P&L (D12).
- Each lens: one figure with a comparison stated in words, a small chart, the ranked vendors behind it, and a way into the findings or payments.
- Period control (Jan 1 – Nov 27, 2026), data freshness ("synced 6:00 AM").

## Primary reference

**`01-reference-library/mercury/21-books-home-charts-shortcuts.jpg`** (Mercury Books Home).

Take:
- **Structure.** A month timeline brush across the top; then **three borderless columns** (Cash / Expenses / Revenue), each: section title with ↗, a big regular figure ("$115"), the comparison in words ("+$115 vs prior period"), small label/value pairs, then **"By ledger account"** as a ranked list with a thin inline bar and % ("Uncategorized Cash Outflow $90 78%").
- **Measurement.** Columns M: 310–795, 857–1342, 1404–1890 img = **364 CSS** wide each with a **46 CSS** gap and no card borders (P3); figure E: ≈1.6× the section title; ledger bars are 2–3 img px, 52–72 img row pitch (≈39–54 CSS).
- **Behaviour.** The keyboard-shortcut popover (R / U) shows Mercury expects people to work from this page, not just read it.

Do NOT take: cash, revenue and net-margin lenses (not leak-focused, D12); the dipping cash-flow trend line; the "Cash in vs out" bars.

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/mercury/46-insights-money-in-out-breakdown-bars.jpg` | **Concentration**: ranked table with % of total, thin inline bar and amount, "Remaining recipients 29.2%" as the last row; segmented tabs (Recipient / Category / GL Code) | Masked values; two cards side by side summing in and out |
| `01-reference-library/linear/27-insights-bar-chart-table-dark.png` | Chart **above the table that it summarises** (same rows, same order), controls (Measure / Dimension / Segment) in a right rail, total count top-right | Dark theme on a docs gradient (crop the frame); multi-colour stacked bars |
| `01-reference-library/stripe/38-radar-overview-metric-formula-tooltip.jpg` | Each metric defined on hover with a **formula** ("Block rate = Blocked ÷ Attempted") and a sentence: Reclaim needs "Discount capture = bills paid in the discount window ÷ bills with terms" | Stripe purple; the "Compared to similar businesses" benchmark (no peer data) |
| `01-reference-library/ramp/49-vendors-contracts-table-price-position.png` (added after acquisition B, 2026-12-03) | A **price position** column ("Good price", "At market", "Above market") on the vendor table: a fixed, sortable vocabulary for a price judgement. Reclaim's equivalent is against the vendor's own history ("Up 18% since June"), not a peer benchmark | Peer-market benchmark (Reclaim has no peer data); chartreuse "New contract"; video-frame sizes (E: ~1.33x, proportions only) |
| `01-reference-library/attio/21-report-builder-viz-menu.jpg` | **One-colour bars**, light gridlines, axis titles, disabled options explained in a footnote | Saturated blue; the report-builder config rail (Reclaim's lenses are fixed) |
| `01-reference-library/ai-products/perplexity/17-enterprise-analytics-credit-usage-leaderboard.png` | A **leaderboard table**: rank, name, an inline horizontal bar, total at the right, under a stacked daily bar chart with 7d / 30d / 90d pills and a download icon per card. The form for "vendors by money at risk" without a pie or a summed total | Teal and multi-colour series (one ink + accent only); credit units; the stacked-by-model legend |

Late additions from acquisition B (2026-12-03): Perplexity 17. Primary unchanged.

## Principles that apply

- **P5:** charts are one money hue as a ramp (`#0a6533` → `#e8f9ee`) or grey history bars; flagged values in risk ink; no black bars.
- **P1 / P9:** figures 20 / 400 (`heading`) with raised cents, labels 13 `--ink-2`; comparisons in words.
- **P3:** columns separated by space, not cards.
- **P13:** a capped width; page ends with the sync footer line.
- **D2:** no lens totals money across kinds; Prevention $96.80 is its own figure.

## Reclaim-specific needs no reference covers

- **Price creep per vendor** (average bill over time, with the bills as evidence): references show spend totals, not unit-price drift.
- **Discount window analysis** (terms vs payment date).
- **Shared invoice numbers across vendors** as a duplicate-risk lens.
- Every chart must link to findings ("2 open findings") rather than stand alone.

## Recreation candidate

**`01-reference-library/mercury/21-books-home-charts-shortcuts.jpg`** · scale E: 1.333. Not on the shortlist separately: the analytics craft (chart + written reading + figures) is recreated through `mercury/25` (see `10-proactive-insights.md`, `regions/25-insights-cashflow-ai-trends.json`). If recreated, regions (reference px, read from a 100 px grid overlay):

```json
[{"name":"page-head","x":300,"y":25,"w":320,"h":70},
 {"name":"timeline-brush","x":300,"y":105,"w":1600,"h":70},
 {"name":"cash-column","x":300,"y":205,"w":500,"h":630},
 {"name":"expenses-column","x":850,"y":205,"w":500,"h":630},
 {"name":"ledger-bars","x":850,"y":525,"w":500,"h":310},
 {"name":"shortcut-popover","x":1430,"y":90,"w":410,"h":290}]
```

## Gaps still unfilled

- No leak-focused analytics page in any product; everything is cash-flow or spend-by-category.
- No chart of **unit price over time** for one vendor.
- Ramp's Price Intelligence / Savings insights are not in the library (docs show only retired email alerts).
