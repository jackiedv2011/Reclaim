# Mobbin capture scales

Phase 3 scale correction (2026-12-03). Every Mobbin screen that the six studies (`02-design-studies/*.md`) or `visual-taste.md` cite with a CSS value, calibrated one by one. Raw outputs are in `scales/`.

## Result

**All 50 calibrated screens are at 1.2698 image px per CSS px** (a 1512 CSS px wide viewport, the MacBook Pro 14" default, downsampled from 2x to 1920 px). None is at the 1.3333 (1440 viewport) that Phase 2 assumed. 48 are measured (M); 2 (Airwallex 17, Claude 04) are estimates (E) that rest on the product's other screens and a single strong edge.

- Mercury 01, 02, Linear 19, 36, Attio 27 and Perplexity 05 confirm the recreations' scale tests.
- **Mercury 24 and 25 change.** Their recreation notes record 1.3333 (hand-built `scaletest.py` specs). Mercury 24's sidebar is pixel-identical to Mercury 02 (same width, nav pitch and glyphs), and Mercury 25's to Mercury 01 (sidebar rule at x 278.7 in both, same nav pitch and text widths); 01 and 02 are 1.2698 on the strongest evidence in the lab (50.0 CSS row pitch over 10–12 rows, 14 row rules on n+0.5). Two captures with identical image-px geometry cannot be at different scales. Likely cause of the old result: edges of 1 px bordered boxes (search box, cards, pills) were scored as unbordered fill edges (`n`) instead of border centres (`n+0.5`), the trap `mercury-01-table/notes.md` describes. The recreations themselves were not touched (outside this task); their token blocks are 1.3333 readings and convert ×1.05.
- **Conversion.** A Phase 2 value taken at an assumed 1.3333 converts to the calibrated scale by **×1.0500** (1.3333 / 1.2698). A ratio, a percentage of the viewport, a colour or a contrast does not change.
- **Not calibrated:** the remaining ~206 Mobbin screens nobody cites with a CSS value (their `index.md` Scale cells keep "1.333 (E)"). `tools/autoscale.py` was run over all 256 Mobbin web captures (`scales/autoscale-all-mobbin.txt`): 165 favour 1.2698 on the half-px grid, 69 have too few rules or no margin, and 22 favour 1.3333; those 22 are all Linear and Claude screens, whose absolute fit carries a constant sub-pixel offset (see below) while their offset-free pair fit and the Linear text fits favour 1.2698. Treat every Mobbin capture as 1.2698 unless a test says otherwise. Non-Mobbin sources (Ramp, Rillet, Glean, Linear 27–32 docs, Cursor desktop, the iOS captures) were out of scope; Ramp was calibrated per source in Phase 2.

## Method

Three tests, used together:

1. **`tools/autoscale.py` (new): automatic whole-pixel test.** Finds every thin straight rule (1 CSS px dividers and box borders, ≥100 img px long, uniform along its length, darker or lighter than both neighbours), takes its sub-pixel centroid, and scores how far the rules land from the CSS pixel grid at each scale: **abs** = rule centre vs `n+0.5` (assumes the capture starts at CSS 0), **pair** = rule-to-rule distance vs a whole number (offset-free). Scores are mean residuals in CSS px on the **half-px grid** (0.5 CSS = 1 device px at 2x, where Chrome snaps borders; centred boxes legitimately sit on half px, which is why the whole-px "naive" test tied on Mercury 01). Random = 0.125; lower is better. Columns below give **abs / pair**.
   - *Control:* the V2 renders (true 2x) downsampled to 1920 px, i.e. a true 1.3333 capture, score 0.046–0.059 at 1.3333 and 0.109–0.154 at 1.2698 (`scales/control-v2-true-1.3333.txt`; made by downsampling `02-design-studies/v2-renders/v2-*.png` 2880→1920 with Lanczos): the test finds 1.3333 when it is true.
   - *Limit:* products laid out on fractional line boxes (Linear's settings cards, Claude's markdown tables) have few or misplaced rules; Linear and Claude also show a constant sub-pixel vertical offset (abs worse than random at the right scale while pair is good). There the pair score, text fits and test 2 decide.
2. **`tools/scalematch.py` (new): same-scale identity.** Resizes a screen by k and matches its sidebar against a calibrated anchor of the same product (normalised cross-correlation of gradients, ±14 px shift). k = 1.000 with high NCC means identical image-px geometry, hence the same scale; a 5% scale difference drops NCC from 0.7–1.0 to ~0.3. Anchors: Mercury 02 (new shell), Mercury 01 (old shell), Linear 19, Attio 27, Stripe 09, Airwallex 03, Notion 07. Where the sidebar is shifted (Mercury's toggle-less variant) or dimmed (scrims), the match was checked by eye on side-by-side crops instead.
3. **Recreation evidence** (border-aware edge tables and Chromium text-width fits) from `04-coded-recreations/*/notes.md`, preferred where it exists.

## Table

Fit columns: mean residual on the half-px grid, **abs / pair** (random 0.125). "Edges used" = rules found by `autoscale.py` (h = horizontal, v = vertical).

| Screen | File | Scale | Fit at 1.3333 | Fit at 1.2698 | Edges used | Other evidence |
|---|---|---|---|---|---|---|
| Mercury 01 | `01-transactions-table-banking-ai-category.jpg` | **1.2698** | 0.130 / 0.126 | 0.053 / 0.071 | 34 h + 1 v rules | anchor for the shell match; Recreation `mercury-01-table`: border-aware edge test, 10 of 11 edges whole (rows 50.0 over 12 rows, sidebar 220, header row 41); 14 row rules at n+0.5 within 0.07 |
| Mercury 02 | `02-transactions-detail-drawer.jpg` | **1.2698** | 0.127 / 0.128 | 0.074 / 0.089 | 28 h + 3 v rules | anchor for the shell match; Recreation `mercury-02-drawer`: rows 50.0 over 10 rows, drawer 394, inset 7, sidebar 216 |
| Mercury 03 | `03-books-transactions-drawer.jpg` | **1.2698** | 0.110 / 0.122 | 0.063 / 0.082 | 26 h + 8 v rules | = Mercury 01 (NCC k=1 0.41 vs k=1.05 0.12) |
| Mercury 05 | `05-transactions-grouped-by-merchant.jpg` | **1.2698** | 0.121 / 0.135 | 0.050 / 0.077 | 10 h + 1 v rules | = Mercury 02 (NCC k=1 0.69 vs k=1.05 0.29) |
| Mercury 09 | `09-amount-filter-menu.jpg` | **1.2698** | 0.135 / 0.130 | 0.052 / 0.076 | 20 h + 1 v rules | = Mercury 02 (NCC k=1 0.69 vs k=1.05 0.29) |
| Mercury 10 | `10-bulk-selection-bar.jpg` | **1.2698** | 0.118 / 0.133 | 0.061 / 0.084 | 13 h + 1 v rules | = Mercury 02 (NCC k=1 0.71 vs k=1.05 0.30) |
| Mercury 12 | `12-drawer-toast-merchant-blocked.jpg` | **1.2698** | 0.126 / 0.130 | 0.072 / 0.092 | 24 h + 3 v rules | = Mercury 02 (NCC k=1 0.71 vs k=1.05 0.30) |
| Mercury 13 | `13-filters-menu-ai-filter.jpg` | **1.2698** | 0.159 / 0.122 | 0.081 / 0.108 | 15 h + 2 v rules | = Mercury 01 (NCC k=1 1.00 vs k=1.05 0.23) |
| Mercury 16 | `16-home-banking.jpg` | **1.2698** | 0.122 / 0.119 | 0.041 / 0.043 | 8 h + 5 v rules | = Mercury 01 (NCC k=1 0.77 vs k=1.05 0.23) |
| Mercury 18 | `18-home-ai-assistant-conversation.jpg` | **1.2698** | 0.099 / 0.111 | 0.052 / 0.060 | 11 h + 5 v rules | Old-shell sidebar glyphs and edge (x 278.7) identical to 01 by eye; NCC low because the nav is shifted vertically |
| Mercury 20 | `20-home-move-money-menu.jpg` | **1.2698** | 0.125 / 0.105 | 0.051 / 0.054 | 11 h + 5 v rules | = Mercury 01 (NCC k=1 0.77 vs k=1.05 0.23) |
| Mercury 21 | `21-books-home-charts-shortcuts.jpg` | **1.2698** | 0.148 / 0.122 | 0.114 / 0.119 | 15 h + 1 v rules | = Mercury 01 (NCC k=1 0.42 vs k=1.05 0.13) |
| Mercury 24 | `24-home-new-shell.jpg` | **1.2698** | 0.119 / 0.122 | 0.120 / 0.106 | 7 h + 6 v rules | = Mercury 02 (NCC k=1 0.95 vs k=1.05 0.30); **Was recorded as 1.3333** in `mercury-24-home-shell/notes.md` (hand test 0.183 vs 0.246; fill edges of bordered boxes read as unbordered). Sidebar, nav pitch and every nav glyph are pixel-identical to Mercury 02 (NCC 0.95 at k=1 vs 0.30 at k=1.05), so it shares 02's scale. Rules alone are inconclusive here (centred column at half px) |
| Mercury 25 | `25-insights-cashflow-ai-trends.jpg` | **1.2698** | 0.120 / 0.137 | 0.053 / 0.084 | 9 h + 1 v rules | **Was recorded as 1.3333** in `mercury-25-insights/notes.md`. 8 of 10 rules within 0.07 of n+0.5 at 1.2698 (sidebar rule 278.74 = 219.0, as in 01); sidebar glyphs identical to 01 by eye (same nav pitch 45.5 img, same text widths); NCC low only because 25 has no Banking/Books toggle (nav shifted up) |
| Mercury 29 | `29-insights-filter-menu-toast.jpg` | **1.2698** | 0.147 / 0.127 | 0.055 / 0.065 | 12 h + 2 v rules | Same shell variant as 25 (no toggle); glyphs identical to 01 |
| Mercury 31 | `31-payments-inbox-empty-state.jpg` | **1.2698** | 0.063 / 0.126 | 0.016 / 0.021 | 4 h + 2 v rules | Same shell variant as 25; glyphs identical to 01 |
| Mercury 41 | `41-search-command-palette.jpg` | **1.2698** | 0.121 / 0.127 | 0.047 / 0.067 | 12 h + 5 v rules | Same shell variant as 25; glyphs identical to 01 |
| Mercury 43 | `43-command-ai-answer.jpg` | **1.2698** | 0.081 / 0.120 | 0.027 / 0.016 | 5 h + 1 v rules | Same shell variant as 25; glyphs identical to 01. Composer 786 img = 619 CSS |
| Linear 01 | `01-issue-list-backlog-light.jpg` | **1.2698** | 0.128 / 0.138 | 0.204 / 0.076 | 10 h + 0 v rules | Rules few (Linear draws none between rows). Sidebar text and nav pitch identical to 05 by eye; row pitch 56 img as in 05 |
| Linear 02 | `02-issue-list-multiselect-action-bar.jpg` | **1.2698** | 0.106 / 0.128 | 0.192 / 0.090 | 18 h + 0 v rules | = Linear 19 (NCC k=1 0.75 vs k=1.05 0.26) |
| Linear 04 | `04-issue-list-row-hover.jpg` | **1.2698** | 0.089 / 0.167 | 0.095 / 0.155 | 3 h + 0 v rules | = Linear 19 (NCC k=1 0.76 vs k=1.05 0.26) |
| Linear 05 | `05-project-issues-grouped.jpg` | **1.2698** | — | — | 1 h + 0 v rules | = Linear 19 (NCC k=1 0.98 vs k=1.05 0.27); One rule only; scale from identity with 19 (NCC 0.98) |
| Linear 06 | `06-custom-view-filter-menu.jpg` | **1.2698** | 0.162 / 0.110 | 0.201 / 0.062 | 19 h + 2 v rules | = Linear 19 (NCC k=1 0.81 vs k=1.05 0.27) |
| Linear 09 | `09-issue-detail-subissues.jpg` | **1.2698** | 0.125 / 0.132 | 0.124 / 0.137 | 8 h + 1 v rules | = Linear 19 (NCC k=1 0.75 vs k=1.05 0.26) |
| Linear 10 | `10-inbox-split-preview.jpg` | **1.2698** | 0.153 / 0.089 | 0.153 / 0.134 | 6 h + 2 v rules | = Linear 19 (NCC k=1 0.73 vs k=1.05 0.27) |
| Linear 14 | `14-undo-toast-chat-deleted.jpg` | **1.2698** | — | — | 0 h + 0 v rules | = Linear 19 (NCC k=1 0.73 vs k=1.05 0.27); No rules; scale from identity with 19 |
| Linear 18 | `18-document-actions-menu.jpg` | **1.2698** | 0.156 / 0.123 | 0.137 / 0.150 | 5 h + 1 v rules | = Linear 19 (NCC k=1 1.00 vs k=1.05 0.27) |
| Linear 19 | `19-project-overview-update-progress.jpg` | **1.2698** | 0.144 / 0.123 | 0.123 / 0.119 | 9 h + 11 v rules | Recreation `linear-19-project`: 13 UI strings fit Inter 13/12 px within 0.5% at 1.2698 (12.3/11.45 at 1.3333); sidebar 244, header 44, row 28. Rule test inconclusive (fractional line-box layout) |
| Linear 22 | `22-projects-table-health-panel.jpg` | **1.2698** | 0.163 / 0.131 | 0.125 / 0.052 | 4 h + 2 v rules | = Linear 19 (NCC k=1 0.80 vs k=1.05 0.26) |
| Linear 36 | `36-settings-team-ai-section-danger-zone.jpg` | **1.2698** | 0.086 / 0.115 | 0.151 / 0.125 | 13 h + 2 v rules | Recreation `linear-36-settings`: 7 strings fit Inter 13/12/15 within 0.6% at 1.2698. Rule test leans 1.3333 (0.086 vs 0.151) but the card rows sit on fractional line boxes; the text fit governs. Same sidebar as 19 |
| Attio 01 | `01-companies-table.jpg` | **1.2698** | 0.138 / 0.130 | 0.061 / 0.079 | 17 h + 4 v rules | = Attio 27 (NCC k=1 0.37 vs k=1.05 0.21); Sidebar text and edges identical to 27 by eye; the typography study's Inter 13 fit at 1.3333 (Pillow, no kerning, ±1.5–3%) fits Inter 14 −0.006 em at 1.2698 equally well, as in Attio 27 |
| Attio 02 | `02-companies-table-sorted-unsaved.jpg` | **1.2698** | 0.112 / 0.127 | 0.069 / 0.087 | 20 h + 4 v rules | = Attio 27 (NCC k=1 0.31 vs k=1.05 0.18) |
| Attio 04 | `04-column-header-menu.jpg` | **1.2698** | 0.133 / 0.126 | 0.063 / 0.082 | 33 h + 5 v rules | = Attio 27 (NCC k=1 0.32 vs k=1.05 0.19) |
| Attio 11 | `11-company-record-activity-changes.jpg` | **1.2698** | 0.134 / 0.123 | 0.065 / 0.094 | 22 h + 5 v rules | = Attio 27 (NCC k=1 0.32 vs k=1.05 0.19) |
| Attio 27 | `27-workflow-built-by-ask-attio.jpg` | **1.2698** | 0.148 / 0.124 | 0.075 / 0.105 | 11 h + 4 v rules | Recreation `attio-27-ask-panel`: 5 of 6 edges whole at 1.2698 (bar 48, panel 360, body 14 px) |
| Stripe 01 | `01-home-today-chart-tooltip.jpg` | **1.2698** | 0.146 / 0.123 | 0.079 / 0.075 | 13 h + 1 v rules | = Stripe 09 (NCC k=1 0.97 vs k=1.05 0.27) |
| Stripe 09 | `09-payments-list-status-filters.jpg` | **1.2698** | 0.136 / 0.127 | 0.069 / 0.058 | 18 h + 1 v rules | Anchor for Stripe. Rows 55.9 img = 44.0; sidebar 303 img = 238.6 |
| Stripe 10 | `10-payment-detail-timeline-details-rail.jpg` | **1.2698** | 0.148 / 0.125 | 0.059 / 0.036 | 8 h + 1 v rules | = Stripe 09 (NCC k=1 1.00 vs k=1.05 0.27) |
| Stripe 12 | `12-all-activity-ledger-table.jpg` | **1.2698** | 0.118 / 0.132 | 0.073 / 0.055 | 16 h + 1 v rules | = Stripe 09 (NCC k=1 1.00 vs k=1.05 0.27) |
| Stripe 19 | `19-invoice-detail-more-actions-menu.jpg` | **1.2698** | 0.119 / 0.131 | 0.077 / 0.055 | 9 h + 1 v rules | = Stripe 09 (NCC k=1 0.64 vs k=1.05 0.30) |
| Stripe 25 | `25-stripe-assistant-panel-payments-analytics.jpg` | **1.2698** | 0.096 / 0.134 | 0.080 / 0.053 | 8 h + 2 v rules | = Stripe 09 (NCC k=1 0.63 vs k=1.05 0.29) |
| Stripe 32 | `32-payments-edit-columns-menu.jpg` | **1.2698** | 0.132 / 0.131 | 0.025 / 0.039 | 15 h + 1 v rules | = Stripe 09 (NCC k=1 0.54 vs k=1.05 0.33) |
| Stripe 33 | `33-invoice-review-send-modal-preview.jpg` | **1.2698** | 0.117 / 0.128 | 0.069 / 0.077 | 23 h + 2 v rules | Modal scrim lowers the sidebar match; 23 rules decide |
| Airwallex 03 | `03-spend-requests-table-toast.jpg` | **1.2698** | 0.127 / 0.162 | 0.031 / 0.020 | 4 h + 1 v rules | Anchor for Airwallex (5 rules, all within 0.06 at 1.2698) |
| Airwallex 17 | `17-transfer-detail-drawer.jpg` | **1.2698 (E)** | 0.095 / 0.146 | 0.087 / 0.126 | 5 h + 1 v rules | Sidebar NCC 0.39 at k=1 vs 0.30 at k=1.05 (the drawer scrim dims the sidebar); rule fit 0.087 vs 0.095 inconclusive. Taken with Airwallex 03 (E) |
| Notion 07 | `07-database-rows-selected-bulk-bar.jpg` | **1.2698** | 0.118 / 0.150 | 0.038 / 0.054 | 5 h + 0 v rules | Anchor for Notion (5 rules); Notion 22 (not cited) gives 16 rules at 0.048 / 0.064 |
| Notion 15 | `15-ai-panel-docked-page-context-chips.jpg` | **1.2698** | 0.142 / 0.126 | 0.035 / 0.055 | 9 h + 3 v rules | = Notion 07 (NCC k=1 0.49 vs k=1.05 0.20) |
| Notion 16 | `16-ai-panel-critique-suggested-revision.jpg` | **1.2698** | 0.100 / 0.139 | 0.058 / 0.087 | 6 h + 1 v rules | = Notion 07 (NCC k=1 0.42 vs k=1.05 0.21) |
| Perplexity 05 | `05-answer-inline-citations-sources-usage.jpg` | **1.2698** | 0.169 / 0.101 | 0.060 / 0.040 | 8 h + 0 v rules | Recreation `perplexity-05-answer`: sidebar 200, header 55, line pitch 26, composer 720 whole at 1.2698 |
| Claude 04 | `04-response-streaming-thinking-summary.jpg` | **1.2698 (E)** | 0.076 / 0.116 | 0.228 / 0.033 | 5 h + 1 v rules | Pair fit (offset-free) 0.033 vs 0.116 favours 1.2698; abs fit favours 1.3333 because of a constant sub-pixel offset (see method). Sidebar edge rule at 365.3 img = a 288 sidebar (Tailwind `w-72`) at 1.2698, 273.5 at 1.3333; the same edge in Claude 01 and 05. Taken as 1.2698 (E) |
