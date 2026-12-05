# 10 · Proactive insights

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

- Reclaim **notices leaks before anyone asks** (D12) and writes them as short, sourced sentences: "Sierra's average bill is up 18% since June ($2,012.33 now) · 44 bills", "Discount taken on 4 of the last 10 Sierra bills", "Golden State Packaging changed bank details on Nov 18; $2,315.00 paid to the new account Nov 20".
- Each insight: a plain headline, one sentence with the figure and its comparison, vendor and records as chips, and **one next step** (Review, Open finding, Ask Reclaim). No confidence percentages (D7).
- Insights sit **beside the chart they explain** (on Insights and on a vendor page), not in an overlay.
- They regenerate when filters change, with a quiet working state; a single disclaimer line.
- Insights never act on money or vendors (D8); dismiss is a person's click.

## Primary reference

**`01-reference-library/mercury/25-insights-cashflow-ai-trends.jpg`** (Mercury Insights, AI-written trends).

Take:
- **Structure.** Title "Insights" with a bookmark and "Share feedback"; toolbar (Saved views · Filters · date · All Cashflow; Compare to; settings); a timeline brush; three labelled figures (Net cashflow, Money in, Money out); then **a left column of generated trend items** beside **the chart**: ↗ icon + headline ("Higher spend to Uphold"), then the sentence with **inline entity chips** ("Uphold spend in August 2026 was … up … from the preceding three-month (May–July 2026) average…"); one footer line: "Trends are generated and may include inaccuracies."
- **Measurements.** Trend column M: 305–805 img = **375 CSS** with ~24 CSS between items; chart 840–1900 img = **795 CSS**; figures row at y 345–435 img.
- **Behaviour.** The reading is permanent page content next to the data.

Do NOT take: the indigo/pink series pair (Reclaim: grey history, one money hue, flagged in risk ink); masked values; three figures that read as in − out = net (D2).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/mercury/47-insights-ai-trends-composing-filter-menu.jpg` | The **working state** of an inline insight: one glyph + "Composing…" + three grey skeleton lines in the text column while the chart stays live; the filter menu that triggered it | — |
| `01-reference-library/ai-products/claude/23-month-end-answer-attention-list-progress-rail.png` | "A few things worth your attention this month" as **bold-led bullets with the figures in parentheses** ("Utilities jumped 42% ($612.40 vs $431.28 last month) — the bill attributes it to seasonal cooling load"), then "one item you may want to double-check": the voice for Reclaim's leak sentences | The serif chat surface, desktop app chrome; bold lead-ins (P1: use size/position) |
| `01-reference-library/ramp/18-overbilling-alert-banner.png` | Wording order: **amount first, cause second, fix third** ("Ramp identified $450.00 overbilling from 1 line item that exceeds threshold · Edit the purchase order or the bill") | The red bordered banner for a passive fact (P10: only bank-change gets a box) |
| `01-reference-library/linear/29-triage-intelligence-why-suggested-dark.png` | "Why this … was suggested" as short bullets, **Alternatives**, and one explicit **Accept suggestion** button: how an insight hands off to a person's decision | Dark popover |
| `01-reference-library/ai-products/claude/31-personal-finance-car-payment-insight.png` | A proactive insight as **one plain sentence with the figure and the date it changes** ("Starting in January you'll free up $348.27 each month"), then one card with a single visual (segmented month rail, current month in bold) | Serif display type and very large sizes; consumer framing; the card's overflow menu as the only action |
| `01-reference-library/ai-products/claude/32-personal-finance-card-fees-insight.png` | Insight sentence with the total ("You've paid $180.02 in ... fees this year"), month tiles each with its own charge, and a **count + total footer** ("10 charges · $180.02"): one evidence card that proves the sentence, matching D-2 (count, and one total only where the figures are the same kind) | Red calendar tiles; consumer type scale; no review or dismiss action (still a gap) |

Late additions from acquisition B (2026-12-03): Claude 31, Claude 32. Primary unchanged.

## Principles that apply

- **P11:** insight takes the shape of what it is about (a sentence beside its chart, a row on Home); the AI mark means "not yet reviewed" and clears when Dana reviews or dismisses.
- **P10:** passive insights are text; only a Risk insight that needs action gets a tag; bank-change gets the bordered box where it becomes a finding.
- **P2:** headlines 13 / 500 (group label) or 15 `reading`; sentences 15 / 24 within 640 max.
- **P5:** no accent in insights except a returned figure.
- **P6:** never an overlay; the working state lives in the text column.

## Reclaim-specific needs no reference covers

- **Insight → finding**: an insight that becomes a reviewable finding (Unusual amount Sierra $9,950.00) must link both ways; no reference connects a trend sentence to a case.
- **Prevention money** ($96.80) attributed to insights without adding it to recoverable money (D2).
- Surfacing insights on Home and in email digests (Notifications settings) with the same wording.

## Recreation candidate

**`01-reference-library/mercury/25-insights-cashflow-ai-trends.jpg`** · scale E: 1.333. Regions: `regions/25-insights-cashflow-ai-trends.json`. Covers this experience, spending analytics (09) and the in-page half of contextual AI (11).

```json
[{"name":"sidebar","x":0,"y":0,"w":278,"h":1205},
 {"name":"page-title","x":300,"y":90,"w":360,"h":60},
 {"name":"toolbar","x":300,"y":175,"w":1600,"h":55},
 {"name":"timeline-brush","x":300,"y":245,"w":1600,"h":66},
 {"name":"figures","x":330,"y":345,"w":960,"h":90},
 {"name":"trend-sentences","x":305,"y":475,"w":500,"h":425},
 {"name":"chart","x":840,"y":495,"w":1060,"h":575},
 {"name":"disclaimer","x":305,"y":1030,"w":400,"h":30},
 {"name":"settings-menu","x":1660,"y":228,"w":230,"h":112}]
```

Most important: `trend-sentences` (chip inside running text, line height), `chart` (gridless dots, single hue), `figures`. Values are masked in the reference ("$•••"); recreate with synthetic figures and compare layout regions, not glyphs.

## Gaps still unfilled

- No reference insight with a **Review / Dismiss** action on the insight itself.
- No email digest of insights.
- AI failure state for an insight ("couldn't compose") is only in supplementary (`supplementary/12`, `13`).
- Claude 31/32 are consumer finance captures; no business-spend insight card with this restraint exists in the library.
