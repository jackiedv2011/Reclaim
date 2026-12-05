# Targeted references: the Reclaim V3 reference map

Phase 3, 2026-12-03. One file per Reclaim experience (`01-…` to `13-…`), each with what the screen must do, a primary and supporting references (what to take and what not to take), the `visual-taste.md` principles that apply, needs no reference covers, a recreation candidate with regions, and open gaps. Every selected screen was opened and looked at (contact sheets and 100 px grid overlays); regions were read from grid overlays of the full images and checked on the saved overlay previews in `regions/`.

Also here: `acquisition-A.md` and `acquisition-B.md` (Phase 3 gap-filling reports). Acquisition B's late Ramp (46–61) and Cursor (18–21) screens were re-checked before finishing; Ramp 49 and 55 were added as supporting references. After acquisition B finished, its remaining late screens (Glean 17–22, Claude 19–32, Perplexity 16–19, Ramp 50–61, Rillet 19–31) were opened and 19 were added as supporting references (2026-12-03, listed under "Acquisition B late additions" below). No primary and no shortlist entry changed.

## The map

| # | Experience | Primary | Supporting | Recreation candidate |
|---|---|---|---|---|
| 01 | Shell and navigation | `mercury/24-home-new-shell` | attio/15, linear/01, mercury/41, linear/17 | **mercury/24** (shortlist) |
| 02 | Home | `mercury/48-home-money-movement-top-spend` | rillet/19, attio/16, airwallex/20, mercury/24, *glean/17* | none (covered by mercury/24) |
| 03 | Findings table | `mercury/01-transactions-table-banking-ai-category` | linear/02, linear/04, ramp/29, mercury/53, *ramp/56* | **mercury/01** (shortlist) |
| 04 | Finding drawer | `mercury/02-transactions-detail-drawer` | mercury/03, ramp/30, linear/30, linear/28, notion/04, *glean/19*, *ramp/57* | **mercury/02** (shortlist) |
| 05 | Recovery workspace | `linear/19-project-overview-update-progress` | stripe/10, ramp/17, attio/19, attio/39, *ramp/54* | **linear/19** (shortlist) |
| 06 | Approval inbox (incl. phone) | `ramp/39-ai-request-approver-recommendation` | airwallex/22, mercury/51, linear/10, airwallex/20, ramp/55, supplementary/09, *rillet/25* | **ramp/39** (shortlist) |
| 07 | Payment records | `mercury/03-books-transactions-drawer` | stripe/12, ramp/16, mercury/50, attio/44, *rillet/22*, *rillet/27* | mercury/03 (not shortlisted) |
| 08 | Vendor profiles | `attio/34-person-record-overview-highlights-prev-next` | mercury/32, attio/11, ramp/06, mercury/46, *rillet/31* | attio/34 (not shortlisted) |
| 09 | Spending analytics | `mercury/21-books-home-charts-shortcuts` | mercury/46, linear/27, stripe/38, ramp/49, attio/21, *perplexity/17* | mercury/21 (craft covered by mercury/25) |
| 10 | Proactive insights | `mercury/25-insights-cashflow-ai-trends` | mercury/47, claude/23, ramp/18, linear/29, *claude/31*, *claude/32* | **mercury/25** (shortlist) |
| 11 | Contextual AI (docked Ask Reclaim) | `attio/27-workflow-built-by-ask-attio` | stripe/25, notion/15, mercury/53, linear/29, *glean/21*, *claude/29* | **attio/27** (shortlist) |
| 12 | AI conversation and investigation | `linear/38-ask-linear-worked-for-collapsed-trace` | perplexity/05, mercury/43, rillet/24, claude/26, *claude/24*, *rillet/29*, *rillet/30* | **perplexity/05** (shortlist) |
| 13 | Settings | `linear/36-settings-team-ai-section-danger-zone` | linear/25, mercury/38, attio/45, linear/32, mercury/40, *claude/19*, *ramp/59* | **linear/36** (shortlist) |

Paths are under `01-reference-library/` (`claude/`, `glean/` and `perplexity/` are under `ai-products/`). Entries in *italics* are the acquisition B late additions.

## Product balance

Primary + supporting selections, 89 in total (counted from the 13 files by script; 70 before the acquisition B late additions):

| Product | Count | Share |
|---|---|---|
| Mercury | 21 | 23.6% |
| Linear | 15 | 16.9% |
| Attio | 10 | 11.2% |
| **Mercury + Linear + Attio** | **46** | **51.7%** (target ≥ ~45%) |
| Ramp | 13 | **14.6%** (limit ~20%) |
| Rillet | 8 | 9.0% |
| Claude | 7 | 7.9% |
| Stripe | 4 | 4.5% |
| Airwallex | 3 | 3.4% |
| Glean | 3 | 3.4% |
| Notion | 2 | 2.2% |
| Perplexity | 2 | 2.2% |
| Supplementary | 1 | 1.1% (supporting only, pattern) |

Primaries alone: Mercury 7, Linear 3, Attio 2, Ramp 1 (approvals, the workflow case the user allowed). Ramp appears only for workflow: verdict column (03), verdict-first review (04), partly-returned progress (05), approval decision and email (06), payment status (07), vendor bills (08), price position (09), alert wording (10), and from the late additions: overbilled-vs-PO reasons (03), PO line pairing (04), drafted claim email (05), sync health (13). No adjustment was needed; the late additions are all supporting, and the AI-product screens (Glean, Claude, Perplexity) are used for patterns only.

## Phase 4 recreation shortlist (9 screens)

Chosen to cover all 13 experiences and the hardest craft. Each has its regions file in `regions/` (reference pixels, ready for `py -3 tools/compare.py ref.png rec.png out_dir regions/<stem>.json`) and an overlay preview `regions/<stem>-overlay.png`. Viewports assume the stated scale.

| # | Reference | Craft | Covers | Scale and recreation viewport | Regions |
|---|---|---|---|---|---|
| 1 | `01-reference-library/mercury/24-home-new-shell.jpg` | Shell: sidebar step, switcher, nav pitch, top band, centred column | 01, 02 | E: 1.333 → 1440×900 @ DPR 1.333 (compare the top 1920×1200) | `regions/24-home-new-shell.json` (10) |
| 2 | `01-reference-library/mercury/01-transactions-table-banking-ai-category.jpg` | Dense table: anchors, 47.6 pitch, header, amount edge, AI chip, exception tag | 03, (07) | E: 1.333 → 1440×900 | `regions/01-transactions-table-banking-ai-category.json` (11) |
| 3 | `01-reference-library/mercury/02-transactions-detail-drawer.jpg` | Drawer over table: 375 CSS floating panel, raised-cents amount, timeline, selected row, band hairline across both | 04, 07, (08 panel) | E: 1.333 → 1440×900 | `regions/02-transactions-detail-drawer.json` (15) |
| 4 | `01-reference-library/linear/19-project-overview-update-progress.jpg` | Full case page: 756 main + 370 rail, update card with diff, activity | 05, (08 page) | E: 1.333 → 1440×900 | `regions/19-project-overview-update-progress.json` (10) |
| 5 | `01-reference-library/ramp/39-ai-request-approver-recommendation.png` | Approval decision: recommendation + findings, sticky footer, key hint | 06 | M: 1.60x → 924×1031 @ DPR 1.6 | `regions/39-ai-request-approver-recommendation.json` (9) |
| 6 | `01-reference-library/ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg` | AI answer with sources: inline pills, 667 CSS column, sources rail, composer | 12, (11) | E: 1.333 → 1440×904 | `regions/05-answer-inline-citations-sources-usage.json` (9) |
| 7 | `01-reference-library/mercury/25-insights-cashflow-ai-trends.jpg` | Analytics: figures, written trends with chips beside a single-hue chart | 09, 10, (11 in-page) | E: 1.333 → 1440×904 | `regions/25-insights-cashflow-ai-trends.json` (9) |
| 8 | `01-reference-library/attio/27-workflow-built-by-ask-attio.jpg` | Docked AI panel (343 CSS), header on the page datum, draft card, hand-back banner | 11 | E: 1.333 → 1440×904 | `regions/27-workflow-built-by-ask-attio.json` (11) |
| 9 | `01-reference-library/linear/36-settings-team-ai-section-danger-zone.jpg` | Settings rows: icon, title, description, value + chevron, AI group, danger zone | 13 | E: 1.333 → 1440×900 | `regions/36-settings-team-ai-section-danger-zone.json` (8) |

Shortlist balance: Mercury 4, Linear 2, Attio 1, Ramp 1, Perplexity 1. Masked values in Mercury 25 and blacked-out IDs in Mercury 02 should be recreated with synthetic data; judge those regions on layout, not glyphs (`08-lessons-learned`: per-region, not global SSIM).

## Acquisition B late additions: recommendation on primaries and shortlist

No new screen is clearly better than a current primary or shortlist entry, so both stay as they are. The closest call is Glean 19 for the finding drawer: its order (cause sentence, 2x2 evidence tiles, dated timeline) is the best content model in the library for D7/D8, but it is an inline row expansion rather than a drawer (C19), and it is a video frame at E: ~0.7x, so it cannot be measured for a pixel recreation. Recommendation: build the drawer body content from Glean 19 inside the Mercury 02 recreation, and judge it on order and hierarchy, not pixels. Claude 31/32 and Ramp 54 likewise feed content and wording, not layout.

## Open gaps (across the map)

1. **Approver side in the brief products.** Mercury, Linear and Attio have no approver approval screen; the phone approval rests on Ramp 39, Airwallex 22 and Mercury 51 (creator side). No signed-link approval page (Ramp 55 shows only the email). Rillet 25 adds a compact approver queue on a register, still outside the brief products.
2. **A queue that advances after a decision** (D4 auto-advance) and any motion frames.
3. **The two-payment proof ledger** (Reclaim's signature object): no reference compares two payments side by side. Nearest: Rillet 22 (bank vs ledger row with Amount / Selected / Difference) and Rillet 27 (difference column per account), both docs captures.
4. **Recovery money sequence** (Requested → Agreed → Returned → Outstanding with amounts) and vendor email threads inside a case page. Ramp 54 covers the drafted first email only; no reply thread.
5. **Leak-focused analytics**: no price-over-time per vendor, discount-window or shared-invoice-number views anywhere; Ramp 49's price position is a peer benchmark, not history.
6. **Full vendor profile with real payment history** from Mercury/Linear/Attio (sandbox or CRM data only).
7. **AI failure states** in the brief products (only Claude 13 and supplementary 12–15; Rillet 30 adds a needs-input form, Claude 20 a clarifying question). No failure state in Mercury, Linear or Attio.
8. **One-way (tighten-only) settings** (D5) and D8 non-negotiables shown as fixed AI settings.
9. Still missing from Phase 1/3: Linear peek and Cmd+K action palette, Attio record peek and AI attributes, Notion database-row side peek.
10. Two primaries were measured only from contact sheets for some values (Linear 38 column width) and are marked E: in their files.
11. **Scale of the late additions.** Glean 17–22 are video frames (E: ~0.7x), Claude 21–32 and Perplexity 19 are desktop-window or marketing captures, Rillet 20–31 are docs images with callout bubbles: proportions and content only, no M: values.
12. **Insight cards for business spend.** Claude 31/32 are the best single-insight cards but consumer finance; no business-spend insight with a Review / Dismiss action exists.
