# Component craftsmanship and iconography

> **Scale correction (Phase 3, 2026-12-03).** The Mobbin screens measured here are **1.2698 image px per CSS px (1512 viewport), not 1.333** (`01-reference-library/SCALES.md`). Mobbin sizes are corrected inline as **"new (was old)"**: *old* is the reading at an assumed 1.333, *new* the same measurement ×1.05, or the recreation's token where one exists (Mercury 01/02: row 50, header row 41, select 208×40, checkbox 18, logo 28, control 32, drawer 394 with a 7 inset). Strokes are recomputed from the p25 image widths. Image-px values, Ramp and V2 values are unchanged.

Phase 2 study. How the best references build their components, measured, and why V2's components read as generic.

## Method and conventions

- **Scale.** Mobbin images (Mercury, Linear, Attio, Stripe) are 1920 px wide for a **1512** CSS px viewport, so **1 CSS px = 1.2698 image px** (calibrated in Phase 3; this study first assumed 1440 and 1.333). The bottom 120 px is Mobbin's band and is never measured. Ramp frames 27–30 are 2560×1322 video frames, first assumed **2x**; the corrections pass calibrated them at **1.73x** against Ramp 06 (2.00x docs PNG), see `evidence/corrections/ramp-scale-calibration.png`. Ramp values below are corrected, with the 2x reading in brackets where it changed. V2 renders are 2880×1800 at **2x**. Every number below is in **CSS px** unless it says "img".
- **Tools.** `tools/measure.py` (new for this study): horizontal/vertical rule detection, ink bounding boxes, text bands, and a coverage-weighted stroke-width estimator. Every `M:` number is reproduced by `02-design-studies/evidence/components/measure_components.py`; its raw output (image px) is saved in `evidence/components/measurements.txt`.
- **Stroke calibration.** I drew lines of known width at 4x, downsampled them, and ran the estimator. The 25th percentile of run widths is about **0.92 × the true width** (1.0 → 0.97, 1.5 → 1.33, 2.0 → 1.79, 3.0 → 2.75). On V2, whose true stroke is known from source (1.8 units in a 24-unit viewBox drawn at 16 px = 1.2 CSS px = 2.4 img px at 2x), the estimator read 2.36–2.49 img px. So stroke numbers are good to about ±0.15 CSS px.
- **Type size from pixels.** Font size ≈ cap height ÷ 0.72 (Inter/Geist-class grotesks). Brand fonts differ slightly, so sizes are given to ±1 px.
- **Annotated crops** are in `02-design-studies/evidence/components/` and rebuilt by `make_evidence.py`. All comparison crops are scaled to the same CSS size, so you can compare them directly.

| Evidence file | Shows |
|---|---|
| `table-mercury-annotated.png` | Mercury table: row, header, badge, raised cents, right edge |
| `table-linear-annotated.png` | Linear list: 42 rows, no rules, group header |
| `table-attio-annotated.png` | Attio grid: column rules, tags, AI column marks |
| `table-stripe-annotated.png` | Stripe payments: amount first, badges, filter pills |
| `table-ramp-annotated.png` | Ramp approvals: two-line rows (64), verdict column, row button (regenerated at the 1.73x scale) |
| `drawer-mercury-annotated.png` | Mercury floating detail panel |
| `menu-linear-annotated.png` | Linear action menu |
| `palette-mercury-annotated.png` | Mercury search/command palette |
| `filters-annotated.png` | Mercury filter chips and menu; Linear filter chip and hidden-count line |
| `buttons-sheet-1.png`, `buttons-sheet-2.png` | Buttons from every product plus V2, same scale ×2 |
| `badges-sheet-1.png`, `badges-sheet-2.png` | Status markers from every product plus V2 |
| `icons-sheet-references.png`, `icons-sheet-ramp-v2.png` | Icons at the same CSS scale, ×4 nearest-neighbour |
| `charts-annotated.png` | Mercury figure-and-chart column; Stripe tooltip |
| `timelines-annotated.png` | Stripe payment timeline; Attio activity with diffs |
| `empty-mercury-annotated.png` | Mercury empty inbox |
| `payments-1-mercury.png`, `payments-2-stripe.png`, `payments-3-grouping.png` | Payments ledgers: density, columns, column settings, grouping, footers (§1a) |
| `v2-vs-table.png`, `v2-vs-nav-icons.png`, `v2-vs-search.png`, `v2-vs-ai-glyph.png`, `v2-vs-proof.png`, `v2-vs-toast.png`, `v2-vs-drawer.png`, `v2-vs-chart.png` | V2 against references, same scale |

---

## 1. Tables

### Measured

| | Mercury 01 | Linear 02 | Attio 02 | Stripe 09 | Ramp 29 (1.73x) | **V2 Findings** |
|---|---|---|---|---|---|---|
| Row pitch | M: **50** (63.5 img, 14 rows; was 48 at an assumed 1.333) | M: **44** (56 img; was 42) | M: **36** (45.75 img; was 34) | M: **44** (55.9 img; was 42) | M: **64.5**, two-line (111.6 img; was 56 at 2x) | M: **45** (90 img; source 44 + 1 border) |
| Header row | M: 41 (326→378 img; was 39) | none; group header M: 35–36 (was 33–34), fill #f3f3f3 | M: ~38 (was ~36), icon per header | E: ~42 (was ~40) | E: ~51 (was ~44 at 2x) | source 32 |
| Row divider | 1 px, M: ≈#f0f0f2 (darkness 18–20 summed over 2 img rows) | **none** (no rule found between rows in an empty strip) | 1 px + **vertical rules on every column** | 1 px, M: ≈#f0f0f0 | 1 px, E: #f0f0f0 | 1 px rgba(23,23,23,.06) ≈ #f1f1f1 (M: darkness 28 over 2 img rows at 2x) |
| Zebra / outer border | no / no | no / no (canvas is the frame) | no / grid edges | no / no | no / no | no / no |
| Cell text | M: ~15 (digit cap 11.0; was ~14.5; recreation 01: 15) | M: 13 (cap 10.2), titles 500 | M: ~14 (cap 11.0; Attio 27: Inter 14) | E: 14 | E: 14–16, name over grey sub-line | source 13/400 |
| Header text | M: ~12 (cap 9.45; recreation 01: 12), grey, sentence case | n/a | ~14 with a 14 px icon (was 13) | M: ~13 bold-ish, dark (was ~12.5) | E: 13 grey | source 12/400 #737373 |
| Amount | right-aligned, M: amount and header share right edge x=1012/1013 img; **cents raised at 73%** (M: "00" 11 img tall vs "1" 15 img, top-aligned) | n/a | right-aligned currency | **first column**, bold, currency code after | right-aligned, cut by scroll | right-aligned, 500 on first row only |
| Row anchor | 28 px logo/monogram circle (M: 37 img incl. antialias; recreation 01: 28) | status glyph 14 (was 13) + grey ID | 18 px logo (was 17) | none (amount leads) | 32 px logo (was 28 at 2x) + two lines | none |
| Inline status | "Failed" badge after the name, M: 52×21 (was 50×20), pink text on faint pink, 1 px border; amount struck through | status glyph column | 8.5 px dot (was 8) + word (M: 11 img dot) | 80×21 badge (M; was 76×20) | verdict badge 25 high (was 22), fill only | red triangle 12 + text in the Check column; no status column |
| Checkbox | always visible, M: ~18 (23 img between borders; recreation 01; was ~19), **grey-filled #f1f2f4** | **only on hover** (M: ~15, was ~14) | always, M: ~17 (was ~16) | always, M: ~19 (was ~18) | always | none in table; native 16 px in the drawer |
| Selection / hover | selected row #f7f7f9 (M02) | hover #f6f6f6 on #fcfcfc canvas (M04) | n/a | n/a | n/a | selected #f4f4f5 |
| Totals / footer | "10 Transactions ‹ ›" (M02) | group counts in headers | "13 count", "+ Add calculation" per column | "1 – 13 of 13 results" | "1–7 of 7 bills · $634,235.35 total" | none |

Evidence: `table-mercury-annotated.png`, `table-linear-annotated.png`, `table-attio-annotated.png`, `table-stripe-annotated.png`, `table-ramp-annotated.png`, `v2-vs-table.png`.

### Why each one works

**Mercury** is a ledger, so the row is built around one object: who was paid. The 28 px logo circle is the strongest shape in the row and sits at a fixed x, so the eye runs down a column of round marks and reads names without reading dates. The amount column is the second anchor: a hard right edge (amount and header end on the same pixel) and **raised cents at 73%**. The cents trick is the most "crafted" detail in any table here. It makes the dollars the readable part and keeps the cents present but quiet, so a column of `$14.11 / $758.90 / $1,020.00` scans as magnitudes. Status is not a column. The pink "Failed" badge sits right after the name it qualifies, and the amount is struck through. The row says "this payment didn't happen" twice, once in words and once on the money, and there is no extra column for the 90% of rows that succeeded. The rows are tall (50, was 48 at an assumed 1.333) because they carry 40 px inline selects (was 38). Without the selects, the same type would look loose at 50.

**Linear** makes rows feel dense yet calm by removing every rule. Rows are 44 px (was 42) and separated only by whitespace and a perfectly consistent left edge of fixed-width glyph columns (priority bars, ID, status circle), all 13 px. Group headers are the only fills (#f3f3f3 on a #fcfcfc canvas, 35–36 px high, was 33–34), so the page's structure comes from groups, not lines. Metadata floats to the right edge as small 25 px chips (was 24) with 8 px dots, then avatar, then date. Because the right cluster is right-aligned, a row with no labels is not "broken", just shorter. The checkbox exists only on hover. Selection is a mode, not a permanent column.

**Attio** is the exception that proves the rule. It is a spreadsheet, so it draws the full grid (vertical rules on every column, M: column 1 edge heavier at darkness 26 vs 15). That is right for a tool where users edit cells and resize columns. It would be wrong for a ledger the user reads. Note how much Attio still holds back: no zebra, a white canvas, one colour register for categorical tags (pastel pills, 20 px high, was 19) and a second for status (8 px dots + word).

**Stripe** puts the **amount first**, bold, with the currency code after it. In a payments list, money is the identity of the row. The status badge (21 px, 12.5/500, was 20 and 12; tint plus 1 px border) is the second column, so "how much, did it work" are read together before anything else. Rows are 44 (was 42) with 1 px #f0 rules.

**Ramp** uses **two-line rows (64; first read as 56 at an assumed 2x)**: vendor name on top, "owner · date" in grey underneath, a 32 px logo to the left. That holds more facts per row without more columns. The AI verdict is a plain column ("Suggested action") of **filled, borderless 25 px badges** with words (Review recommended / Ready to approve). It does not use a glyph, a percentage or a sparkle. "0 of 2 approvals" is a count in a grey pill with a tiny clock icon, not a meter.

### How the parts relate (and what breaks if changed)

- **Row height is set by the tallest inline control, not by taste.** Mercury is 50 (was 48) because of 40 px selects (was 38). Linear and Stripe are 44 (was 42) because nothing in the row exceeds 25. Ramp is 64 because of two text lines. If you raise row height without a reason (V2: 45 with only 13 px text), the table looks under-filled. If you add a 32 px button to a 44 px row, it looks cramped.
- **One anchor column, one money column.** Every reference gives the row a fixed-position shape on the left (logo, glyph column, or bold amount) and a hard right edge for money. Without the left anchor, the eye has to read text to find its place.
- **Status lives where it modifies.** Mercury puts it next to the name and on the amount. Linear makes it a glyph column. Stripe makes it the second column. No reference shows "OK" for normal rows: absence means normal.
- **Rules are either everywhere or nowhere horizontally, and never vertical unless the user edits cells.**

### Deliberately left out

No zebra striping in any of the five. No outer table border (the canvas or card edge is the frame). No vertical column rules except Attio. No icons in data cells except identity marks (logos) and status glyphs. No coloured text for normal values: Mercury colours only money in (green #2e6e55-ish, from the index) and failure (pink). Headers are never uppercase in the five main references (Airwallex does uppercase; see section 15).

---

## 1a. Payments list (payment records)

Added in the Phase 2 corrections pass (review §5.1 and §9 item 8). Reclaim's Payments page holds the company's 1,284 QuickBooks payments (sample data): a ledger that Dana searches, filters and checks findings against, not a queue she triages. Measured with `evidence/corrections/scripts/payments_measure.py` at an assumed 1.333 img px per CSS px; values below are corrected to the calibrated 1.2698 ("was" = the 1.333 reading) (row rules over 6–13 rows); evidence: `payments-1-mercury.png`, `payments-2-stripe.png`, `payments-3-grouping.png`.

| | Mercury 01 Banking | Mercury 03 Books grid | Mercury 05 grouped | Stripe 12 balance ledger | Stripe 32 Payments | Stripe 09 Payments |
|---|---|---|---|---|---|---|
| Header row | M: 41 (was 39) | E: ~36 (was ~34; selected first row hides the rule) | none; summary strip M: 76 above (was 72.8) | M: 36 (was 34.1) | M: 36 (was 34.5) | (spacing §4) |
| Row pitch | M: **50.0** (12 rules, 63.5 img; was 47.6) | M: **35.8–36.2** (10 rules; was 34.1–34.5) | M: 48.8–50.4 per group row (was 46.5–48) | M: **35.5–36.2** one line (was 33.8–34.5); **55.9–56.3** where the description wraps (was 53.2–53.6) | M: **36.2–36.6** (was 34.5–34.9) | M: 43.7–44.1 (was 41.6–42.0) |
| Rows at 1440×900 | 13 | 11 under an intro card | — | 12 (5 wrapped) | 6 (all) | 13 |
| Columns | checkbox · date · logo + To/From · amount · account · method · category select · attachment | row number · checkbox · date (MM/DD/YYYY) · account · ledger account · amount · chevron | chevron · merchant · count · money in · money out | amount · fees · total · type · balance type · description · txn ID (mono) | checkbox · amount + currency + status tag · method · description · customer · date · refunded date | amount first |
| Amount | right-aligned beside To/From, raised cents; failed = struck through + "Failed" tag | right, no `$`, true minus | per group, green for money in | the first three columns, bold, signed | first, bold, currency code after | first |
| Toolbar | Saved views · Filters · Date · Keyword · Amount; group, sort, columns icons; Export all | Review · Filters · Categorization method | as 01 | "+" add-filter chips: Currency, Type, Balance type, Created, Available on | count tabs (All 6, Succeeded 1, Failed 3…) · "+" chips · Export · Edit columns | status pills |
| Footer | (cut by the Mobbin band) | — | "1–8 of 8 Groups · 4 Transactions ‹ ›" | "12 items" | "6 results" | "1 – 13 of 13 results" |
| Column settings | columns icon in the toolbar | — | group by merchant | — | **Edit columns** menu: M: ~250 wide (was ~238), item pitch 28.1 (was 26.8); "Fixed columns: Amount", then active columns with a checkbox and a drag handle each | — |

**Why it works.**
- **Two densities for two jobs.** Mercury's Banking list runs 50 (was 48) because each row carries a 40 px category select (was 38) and a logo, and the reader is reading a statement. The same product's Books grid, built for an accountant, drops to 36 (was 34) with row numbers, numeric dates, no `$` and a sort control on every header. Stripe's payments and balance ledger run 36 (was 34.5) and let a row grow to 56 (was 53) only when its description wraps, so the pitch follows the content instead of reserving a second line on every row. Reclaim's Payments page is the Books case: a bookkeeper matching `INV-88213` paid Nov 6 against Nov 13. Typography's dense 36 fits it, and at the calibrated scale it is exactly these ledgers' pitch.
- **The amount sits with the identity.** Stripe puts it first, Mercury puts it right after To/From. No ledger here puts money in the last column.
- **The footer is a count, never a sum.** "12 items", "6 results", "1–8 of 8 Groups · 4 Transactions ‹ ›". None of these ledgers totals the money (Ramp's Bill Pay is the only reference that does, on a bills list). For Reclaim a payments total would be a ninth money figure, against D2. Count and pager only.
- **Column choice is a menu, not a settings page.** Stripe separates fixed columns (Amount) from optional ones you tick and drag. QuickBooks brings memo, class, location and reference fields that most companies never use, so Reclaim needs the same control.
- **Grouping is a row type at the same pitch.** Mercury's merchant groups are 50 (was 48) like its transaction rows, with a count and money in/out per group, and the footer counts both groups and transactions.
- **Filters are added, not pre-drawn.** Stripe shows dashed "+ field" chips that become filled chips when set (Linear §4 shows the set state). Nothing is shown for filters nobody uses.
- **Paging, not endless scroll.** Every capture pages with a count and ‹ › or Previous / Next.

**Draft rules for Reclaim's Payments page** (CSS px at 1440; part of §17):
- Dense one-line row **36**, growing only when a memo wraps; header 36; no avatars (an optional 20 px vendor monogram); rules as in §17 Tables.
- Default columns: date · vendor · amount (right, tabular, full-size cents (contested, see visual-taste.md)) · method ("ACH", "Check 1031") · bill number · memo · status. Status is empty for ordinary payments and a text link ("In finding: Duplicate payment") only where a finding uses the payment.
- Toolbar: search, "+" filter chips (Vendor, Date, Amount, Method, Import, In a finding), group by (none / vendor / month), Edit columns (date, vendor and amount fixed), Export.
- Footer: "1–50 of 1,284 payments ‹ ›". No money total (D2).
- Group rows at the row pitch with count and paid amount per vendor; the footer counts groups and payments.

---

## 2. Side panels and drawers

| | Mercury 02 | Ramp 30 (full page) | Attio 11 (record) | **V2 Findings drawer** |
|---|---|---|---|---|
| Form | **floating card**: M: edges at ~1412–1908 img → **394 wide** (recreation 02; was 372 at an assumed 1.333), 7 inset (was ~8) from viewport right and from the top bar, shadow 8 img px wide, rounded | three panes: queue M: 251 (rule at 433.5 img, 1.73x; the earlier "330" did not reproduce) / detail to M: 992 (1716.5 img) / document | full page with right Details column | flush full-height column, 1 px left border + `box-shadow: -16px 0 40px -24px`, **400 wide = 27.8% of 1440** (M: Playwright `aside` box 400 at 1280, 1440 and 1920; `flex: 1 1 400px` does not grow here. *Corrected:* first written as "400–558 (flex)"; `evidence/corrections/scripts/v2_drawer_width.cjs`) |
| Header | context title ("Debit Card ••9932 …") + **close only in 02** (M: 8.5 px glyph, 1.4 stroke, were 8 and 1.3; #797880); Mercury 03's Books panel header carries ↑ ↓, edit, comment, delete, link, open, expand and close, so "close only" is one screen, not Mercury's rule (review C11) | name + arrow link, sub-line "INV# … · Open in QuickBooks ↗", tabs with count | close, up/down, "1 of 1 in Stage → Meeting" | "1 of 9", ↑ ↓ expand close (4 icon buttons, 28 px, 14–15 px glyphs) |
| First content | amount ~29 (was 28) with raised cents, then a 2-step timeline (7.5 px dots, was 7, + 1 px rule) | verdict card, then a labelled 3-step progress bar | activity | eyebrow, vendor 18, amount 30, sparkle verdict line |
| Fields | label 12.5 grey sentence case (M: cap 8.7; were 12 and 8.25), field 41 high (was 39) | label / large value pairs | icon + label + value rows | 3-column comparison grid, 7 px padding rows |
| Footer | comment composer 42 (was 40), pinned, with key hints | sticky action bar: Edit · ⋮ · Reject (outline red) · **Approve** (filled green) | n/a | actions at `margin-top:auto`, not pinned, so longer content would push them off screen (`evidence/review/v2-fold-artboard-artefact.png`). The 1440×900 render shows none only because the artboard is `min-height:1000px` (y 938); at 100vh they sit at 838–876 |

Evidence: `drawer-mercury-annotated.png`, `v2-vs-drawer.png`.

**Why Mercury's drawer works.** It floats. The 7 px inset (was 8) and shadow say "temporary layer over the list". The list stays readable and the selected row stays tinted (#f7f7f9). In 02 the header carries only what you need to orient (which object) and to leave (close); Mercury 03's panel adds prev/next, expand and record actions, so the header's contents vary by context (contested, see visual-taste.md). The body reads top-down as a story: amount, then what happened (timeline), then what you can do (fields), then talk (comments pinned at the bottom).

**Why Ramp's review page works.** The action bar is **always on screen** (sticky footer). Reject is outlined in red with an icon, Approve is the only filled control on the page, and Edit is a text link. The money action never scrolls away.

**What breaks if changed.** Put four icon buttons in the header (V2) and the header becomes a toolbar competing with the title. Let the footer flow with content (V2) and, as soon as the content is taller than the screen, the decision buttons scroll away. Make the panel flush and full-height (V2) and it reads as a third column, not a layer.

**Left out.** No tabs inside Mercury's small drawer. No section boxes, only spacing and labels. No coloured header band.

---

## 3. Tabs and segmented controls

- **Linear view tabs** (`table-linear-annotated.png`): pills M: **31.5 high** (40 img; was 30), selected fill #efefef, unselected no fill, text ~13 (cap 9.45). Tabs are views of the same list, so they look like toggles, not navigation.
- **Stripe page tabs**: text tabs with an accent underline; status quick-filters are separate **pills 41 high** (M: 52 img; was 39) where the selected one gets a 2 px ink ring (`table-stripe-annotated.png`).
- **Ramp**: text tabs, M: **2.5–2.9 px black underline** (5 img rows; 2.5 at 2x, 2.9 at the calibrated 1.73x), title-case words, generous 40+ gaps; count badges in a grey circle ("Activity 1").
- **Mercury**: underline tabs with "New" tag (M31); segmented Banking/Books control in the old shell (white thumb on a grey track).
- **V2**: text tabs 13 px, 2 px #171717 underline (M: 4 img rows), gap 20, count in grey after the label. This matches the references closely; it is not a fault. The fault is that the same underline grammar is also used for the Filter row baseline, so tabs and the toolbar fuse into one line.

**Rule seen everywhere:** page-level sections use underline tabs; *views of the same data* use pills or segmented controls. Counts are grey and tabular, never in a coloured badge unless they demand action (Ramp's lime count badges in the nav are the only exception, and they are the brand accent).

---

## 4. Filter bars, chips and saved views

Evidence: `filters-annotated.png`, `table-attio-annotated.png`.

- **Mercury 13**: toolbar of 32 px outlined buttons (was 31; recreation 01 `--control 32`) (Saved views ▾ | Filters (3) | Date | Keyword | Amount; M: 41–42 img tall). When filters apply, each becomes a **tinted value chip with ×** (E: ~31.5 high, was ~30), then "+1 more", Reset, and a grey pill "Create view". The menu restates the view in plain italic words ("May 1–Jun 30, Anything matching "Apple", Money out"). The filter menu is two-pane: categories left (M: item pitch **38**, was 36), values right with search and "Recent". **AI Filter is simply the first row** of the category list with its own glyph. AI is not a separate feature.
- **Linear 08**: a **segmented chip** "Status | is | In Progress | ×" (each segment clickable), a "+" to add, and an honest line in the empty space: **"14 issues hidden by filters · Clear Filters"**. The submenu shows counts per value ("3 issues").
- **Attio 02**: "Sorted by Funding raised" and "Filter" as chips, and an unsaved-view state "Discard changes / Save" at the right.
- **Ramp 01/29**: search field + a locked "Status" chip group (Awaiting approvals | Rejected) inside one grey container; "Options ▾" holds Reset view / Save as new view.

**Why it works.** A filter is a sentence the user is building, so every reference shows the sentence: Mercury in words, Linear as field-operator-value segments. A filtered list must say what is hidden (Linear). Saving a view is offered only once something has changed (Attio, Mercury).

**V2:** a single "Filter" button (28 px, 12 px label). There are no chips, no saved views and no hidden count. The tabs carry the status filter. For Reclaim's volume (9 findings) that is defensible, but Payments (1,284 rows) needs the Mercury grammar.

---

## 5. Dropdown menus and command palettes

**Linear 18 menu** (`menu-linear-annotated.png`): M: width ~260 (was ~248), **item pitch 32** (40.7 img; was 30.5), icons M: **13.5 px glyph, ~1.4 stroke** (were 13 and 1.3), label ~13, shortcuts M: ~11.5 px grey right-aligned (was ~11; ⇧P, ⌥F), submenu caret ▸ grey. Hover = full-width fill, E: radius 6, inset ~6 from the menu edge. Separators are a 1 px rule with ~11.5 px of extra space (was ~11). Destructive "Delete" is last, in the same colour as everything else. Linear trusts position, not red.

**Mercury 20/41 palette** (`palette-mercury-annotated.png`): E: ~800 wide (was ~760), input row 48+ (was 46+), **scope chips** (All, Pages, Transactions…; selected = blue tint), first result is an action ("View results on the Transactions Page"), results grouped under a grey label, M: result pitch **44** (56 img; was 42). There is a "Command" button with a terminal glyph inside the input that hands off to the AI, and a keyboard footer teaching ↑↓ Navigate, ↵ Open page, ⌘↵ Open in new tab.

**Why it works.** Menus are typographic lists. The icon column is fixed width, so labels align. Shortcuts teach the keyboard without a help page. The palette separates *finding* (search scopes) from *asking* (an explicit hand-off button), so the user always knows which mode they are in.

**Left out.** No icons in palette results except entity logos. No descriptions under menu items (Mercury 22 is the exception, where a filter condition needs one line). No coloured menu items.

---

## 6. Buttons

Evidence: `buttons-sheet-1.png`, `buttons-sheet-2.png` (all at the same CSS scale, ×2).

| | Height (M) | Shape | Fill / border | Label |
|---|---|---|---|---|
| Mercury toolbar (Filters, Saved views) | **32** (41–42 img; was 31; recreation 01 `--control 32`) | E: radius 8 | white, 1 px light grey | ~15, 400, dark grey, icon 12.5 left (was 12) |
| Mercury secondary (Match receipts) | M: 32 (recreation 01; was E: ~32) | **full pill** | grey fill #f1f2f4-ish, no border | ~15/400 |
| Mercury Move Money (new shell) | **41** (52 img; was 39) | full pill | white, 1 px border, **accent text** | ~15/500 + chevron |
| Mercury primary (Send, M16) | E: ~38 (was ~36) | full pill | solid indigo #5060e8 | white |
| Linear view tab / icon button | **31.5** (40 img; was 30) | pill / circle | #efefef / white + hairline | 13/500 |
| Attio Save | **35** (44 img; was 33), split | E: radius 6 | solid blue #3c6ce8 (M) | ~14.5/500 white (was 14) |
| Stripe Filter | **38** (48 img; was 36) | E: radius 6–8 | white, 1 px border, faint shadow | ~14.5/600 (was 14) |
| Stripe Create payment | E: 31.5 (was 30) | radius 6 | white outline | 14/600 |
| Ramp New bill | **46** (79 img at 1.73x; was 40 at 2x; review ~48 at 1.65x) | **near-square, E: radius 2** | chartreuse #e0ee1c (M) | 14/500 |
| Ramp row Approve | **32** (56 img at 1.73x; was 28 at 2x; review ~34 at 1.65x) | near-square | white, 1 px green border, green text | 13/400 |
| **V2 Start / Confirm** | 28 / 38 | radius 7 / 8 | #00fd74 fill, black text | 13/500 |
| **V2 Review / Filter / Needs info** | 28 / 28 / 38 | radius 7 | white, 1 px rgba(23,23,23,.12) | 13/500, Filter 12 |

**Why they work.** Each product commits to **one shape** and uses it everywhere: Mercury and Linear are pills, Ramp is square, Stripe and Attio use 6. Shape is brand. Each also has **one filled button per view**: Mercury's indigo Send, Ramp's chartreuse New bill, Attio's blue Save, Ramp's green Approve on the review page. Everything else is outline, grey fill or text. Heights cluster in two sizes per product: Linear 31.5 everywhere (was 30); Mercury 32 for toolbars and 38–41 for page actions (were 31 and 36–39); Ramp 32 for rows and 46 for page actions (corrected scale).

**What breaks if changed.** Mixing radii (V2 uses 4, 5, 6, 7, 8, 10, 12 and 50% across five screens) makes buttons, chips, inputs and cards look like they came from different kits. Two filled buttons in one view remove the hierarchy.

**Label weight.** References use 400–500 on toolbar buttons and 500–600 only on the primary. Stripe uses 600 throughout; it is the boldest UI here.

---

## 7. Inputs and search fields

Evidence: `v2-vs-search.png`.

| | Height | Fill | Leading glyph | Trailing |
|---|---|---|---|---|
| Mercury old shell | no box; borderless text "Search for anything" on the top bar | none | magnifier, M: 10.5 glyph, ~1.1 stroke | none |
| Mercury new shell (M02) | E: **40**, ~870 wide (were 38 and ~830) | **white, 1 px border** | magnifier | ⌘ K as two boxed keycaps |
| Stripe | M: **35** (45 img; was 34) | grey fill | magnifier | none |
| Ramp | E: 37 at 1.73x (was 32 at 2x) | grey fill, full top-bar width | keycaps ⌘ K **first** | none |
| Attio | E: 29 "Quick actions ⌘K" + separate 29 magnifier button (were 28) | white, 1 px | icon | ⌘K, "/" |
| **V2** | M: **34** (68 img at 2x; the brief's "36" is not what renders) | #f4f4f5, radius 8 | **filled 4-point sparkle**, 7 px glyph | ⌘K in Geist Mono 11 |

Form fields (Mercury 02): M: **41 high** selects and a 42 high comment box (were 39 and 40; the Mercury 01 recreation measures its select at 40), white, 1 px border, radius E: 8, label above in 12.5 px grey sentence case (was 12). Mercury 09 (amount filter) prefixes inputs with operator glyphs (= ≥ ≤).

**Why they work.** Search fields say "search" with a magnifier, the most-learned icon in software. Keyboard hints are keycaps, not text. Where AI joins search, it is a **separate, labelled hand-off** (Mercury's "Command" button inside the palette, Attio's separate "Ask Attio" button).

---

## 8. Tags, badges and status indicators

Evidence: `badges-sheet-1.png`, `badges-sheet-2.png`.

| | Size (M) | Form | Colours used |
|---|---|---|---|
| Mercury "Failed" | 52×21 (was 50×20) | pink text on faint pink, 1 px pink border | one (pink) for failure; success has **no badge** |
| Stripe Succeeded / Failed / Incomplete | 80×21 (was 76×20), text 12.5/500 (cap 9.45) | tint fill + 1 px border, E: radius 4 | green #e6fbda fill (M), red, grey |
| Linear label | 25 high (was 24), 8.5 px dot | white pill, 1 px border, dot carries the colour | dot only |
| Linear status | 13.5 px glyph (was 13) | circle outline / half-filled / dashed | yellow, grey, indigo |
| Attio tag | 50×20 (was 48×19) | pastel fill, no border | many pastels (categorical) |
| Attio status | 8.5 px dot (was 8) + plain word | no container | grey, orange, red, green |
| Ramp verdict | 25 high (was 22 at 2x) | fill, no border | grey (Review recommended), green (Ready to approve) |
| Ramp approvals | 25 high | grey fill + 14 px clock glyph | grey |
| **V2** | risk: 12 px red triangle (stroke 2.2 in 24 = **1.1**), text 13 black | icon + text | red #b3261e only |
| **V2 proof** | M: dots **6 px**, rows 26–45 wide | Unicode ●, letter-spacing 2 | #171717 + #d4d4d8 |

**How few?** Five or fewer status colours per product, and usually only **one or two appear on a screen**. The pattern that recurs: **dot + word** for state (Attio, Linear labels), **tinted pill** only for outcomes that need attention (Mercury Failed, Stripe Failed). Normal states are plain text or nothing.

**Why.** A badge is a container. Containers draw the eye. A badge on every row (Airwallex, see section 15) makes nothing stand out. Mercury's rule "only the exception gets a badge" keeps the table quiet until something is wrong.

---

## 9. Avatars and vendor or company logos

- Mercury: **28 px circles** (M: 37 img incl. antialias; recreation 01 `--logo 28`), real logo or 2-letter monogram on pale blue #d4e2f1 (M), 10.5 px semibold letters (was 10). Transfers use Mercury's own mark.
- Ramp: **32 px circles** (56 img at 1.73x; were 28 at 2x), real logos, monogram on a coloured fill ("WM" on salmon, "DH" on black).
- Attio: **18 px rounded squares** in table cells (M: 23 img; was 17), 25 px in the record header (was 24).
- Linear: 21 px avatars at the far right (was 20); the "AS Mobbin" team mark is a 21 px coloured circle.
- Stripe: card-brand marks (VISA 19×19 rounded, was 18×18) next to "•••• 4242".
- **V2**: no vendor marks anywhere. People are 18 px grey #e4e4e7 circles with one letter (Main).

**Why it matters for Reclaim.** Reclaim's rows are vendors. Every finance reference uses a 28–32 px mark as the row anchor, because recognising "Sierra" by shape is faster than reading it. Reclaim cannot fetch real logos for small vendors reliably, so a **monogram system** (2 letters, tinted neutral, 20–24 px, rounded) gives the anchor without branding problems.

---

## 10. Charts

Evidence: `charts-annotated.png`, `v2-vs-chart.png`.

**Mercury 21 (Books home)** is a column of evidence under each number:
- Section title 18 (was 17), then a grey label ("Net cash flow"), then the **figure, M: ~29 px light** (cap 20.5; was ~28), then the comparison in grey ("−122.5% vs prior period"), then a split line ("$25 in · $250 out").
- Two key-value rows with dotted-underline labels (Coverage 26 mo); the dotted underline says "hover for definition".
- The chart is small and quiet: line M: **~1.5 px** stroke (p25 1.73 img; was ~1.4), indigo; gridlines M: about **29 px apart** (was 28) **and very faint** (darkness ~12 summed over 2–3 img rows, about #f6f6f6); **no y-axis labels**; x labels E: 11.5 px grey (was 11).
- The ranked list ("By ledger account") uses M: **~4.7 px bars** (6 img; was ~4.5) on a faint track, value and percentage right-aligned on the label line.

**Stripe 01**: one 2 px accent line, baseline only, no gridlines in the small chart. The tooltip (M: 227×83, was 216×79) compares two periods with colour swatches, values right-aligned, and a green % pill in the title row.

**Why it works.** The number is the answer. The chart only shows the shape behind it, so it gets the least ink on the page: one series, one hue, no axis title, no legend when one series. The comparison is words in grey next to the number, not a second chart.

**V2 vendor chart**: 11 bars in three fills (#d4d4d8 Jan–Jun, #a1a1aa Jul–Oct, #171717 Nov) with 2 px top radius, a $0/$8k/$24k axis at 11 px, and no values on bars. The black November bar says "look here", but the colour change in July is unexplained (it encodes "after the price rise"), so there are three meanings for three greys and no legend.

---

## 11. Timelines and activity feeds

Evidence: `timelines-annotated.png`.

- **Stripe 10**: M: **12 px dots** (15 img; was 11); the current event is a filled accent ring (#573bfc), past events are hollow grey; connecting rule #cbd2d8 (M). Event text ~14.5/500 (was 14) in one or two lines, "View details" link under it, **date right-aligned** as an underlined link. Rows separated by 1 px rules. "+ Add note" sits on the section title line.
- **Mercury 02**: two-step vertical timeline inside the drawer: 7.5 px dots (was 7), a 1 px grey line, the second dot in accent. Each step has name ~15.5/500 (was 15), then grey "date · account" line.
- **Attio 11**: grouped by period (grey "This week" chip on a rule), each event = 16 px type icon in a soft square + avatar + sentence ("Alex Smith changed Stage and 7 other attributes") + grey relative time. Attribute changes expand into indented **old → new** rows, with a "Hide all changes" control. Automation events collapse into "2 automation events".
- **Linear 09**: activity is a single grey line ("Alex Smith created the issue · 32min ago") with a 15 px avatar (was 14); the comment composer follows.

**Why it works.** A timeline is a ledger of who did what. References keep the actor and the verb in the primary colour, push the time to grey or to the right, and expand detail only on demand. The marker (dot) is small because the text carries the meaning.

**V2 recovery activity**: date column left (13 grey), event in 13/500, a 14 px green check-circle on the matched credit, sparkle + "drafted by Reclaim" inline, a reply box above the feed. It reads correctly. What it lacks is the connecting rule or a period grouping, so it reads as a table of events, not a history.

---

## 12. Empty states

Evidence: `empty-mercury-annotated.png`.

- **Mercury 31**: keeps the real table header and **blurs skeleton rows of the real columns** behind the message. Title ~17 ("Your inbox is empty"; was ~16), one instruction line ~15 grey (was ~14), a copyable forwarding address. No illustration, no button.
- **Linear 16**: search with no results is one centred grey line.
- **Notion 14 / Attio 13**: grey icon or line illustration + one line + one link or blue button.
- **Stripe 13**: filtered empty = grey panel "No results" + "Clear all".

**Rule.** An empty state teaches the next step in one sentence and keeps the page's structure, so the user learns what will appear there. Filtered-empty always offers the way out (clear filters).

---

## 13. Toasts and bulk-action bars

Evidence: `v2-vs-toast.png`, `table-linear-annotated.png`.

- **Linear 14 toast**: white card, M: **~393 × 47** (499×60 img with border; was ~374 × 45), 1 px border, E: radius 8, bottom-right; trash icon 16, "Chat deleted" ~14.5/500 (was 14), **"Undo" as a bordered ~25 px button** (M: 61×35 img; was 24), then ×.
- **Mercury 12/29**: dark toast bottom-centre, one line, sometimes with an inline action ("Recipient created · Send Payment").
- **Linear 02 bulk bar**: floating pill bottom-centre, "6 selected · ▲6 | × | ⌘ Actions", E: ~42 high (was ~40).
- **Mercury 10**: floating pill "2 selected", a GL Code select, icon actions, close.
- **V2 toast**: dark #171717, M: **34 high** (68 img), radius 8, "Bayview Equipment Rental confirmed" 13 white + **"Undo" in #00fd74 text**, centred under the table inside the content column.

The V2 toast is the default "sonner/shadcn" toast shape. Its Undo is green text on near-black, which reads as a link, not as the most important control. Linear gives Undo a real button.

---

## 14. Iconography

Evidence: `icons-sheet-references.png`, `icons-sheet-ramp-v2.png`, `v2-vs-nav-icons.png`.

### Measured

| | Glyph extent | Stroke (CSS) | Colour | Glyph ÷ label cap height | Icon-to-label gap | Vertical alignment (icon centre vs cap centre) |
|---|---|---|---|---|---|---|
| Mercury nav | M: 13.3 × 12.6 (was 12.7 × 12) | M: **~1.2** (p25 1.44 img; was ~1.15) | #6a6b6f (M) | 1.07 | M: 12.6 (was 12) | M: 0.5 img px, i.e. **centred on caps** |
| Mercury toolbar (sort, export) | E: 12.5–14.5 (was 12–14) | M: ~1.05–1.15 (was ~1.0–1.1) | #2f2e34–#343339 | | M: ~7.5 in buttons (was ~7) | |
| Linear nav | M: 12.6 × 12.6 (was 12 × 12) | M: **~1.3** (p25 1.53; was ~1.25) | #454545 | 1.33 | M: **7.9** (was 7.5) | M: 0 px, exact |
| Linear menu | M: 13.5 (was 13) | M: ~1.4 (was ~1.3) | #4c4c4c | | E: 8.5 (was 8) | |
| Linear status | M: 13.5 (was 13) | M: ~1.5 (was ~1.4) | status colour | | | |
| Stripe nav | M: 14.5–15.5 (was 14–15) | M: **~1.4** (p25 1.65; was ~1.35) | #3b3f48 | 1.5 | M: 14 (was 13.5) | M: 0.5 img px |
| Attio column header | M: 13.5 (was 13) | M: **~1.05** (p25 1.24; was ~1.0) | #464646 | | E: 6.5 (was 6) | |
| Ramp nav (1.73x) | M: ~10.4 (was 9 at 2x) | M: **~1.0** (was 0.9) | #5a5859 | 1.05 | M: 10.4 | |
| **V2 nav** | M: **12.5–13** | M: **~1.2–1.3** (p25 2.36–2.49 img at 2x; source 1.8/24 × 16 = 1.2) | #525252 | 1.3 | M: **13** visual (source `gap:10px` + the glyph's internal padding) | M: **1.5 img = 0.75 CSS low** |

### Character

- **Mercury**: rounded line icons, round caps, light (≈1.2, was 1.15), small (13–14, was 12–13) and **grey**, so the label leads. The AI sparkle is a **filled cluster of three four-point stars** (M: 14 px, was 13.5; near black), used only inside values the AI filled ("✦ Content ×", the attachment "✦ Google.pdf") and as the "AI Filter" row icon.
- **Linear**: slightly heavier (1.3–1.5, was 1.25–1.4), darker, and very geometric. Status glyphs are a designed family (empty circle, half circle, dashed circle, check circle) that carry meaning through fill, not colour alone.
- **Stripe**: the largest and heaviest (15–16 and 1.4, was 15 and 1.35), but in a desaturated slate, so it still sits behind the label.
- **Attio**: the lightest stroke (1.05, was 1.0), an icon on every attribute and column. That only works because the strokes are thin and grey.
- **Ramp**: tiny (≈ cap height) and thin. Icons are almost punctuation. Ramp's AI mark is a dotted sparkle reserved for AI-filled values and the Approve button when the agent recommends approval.

### What the references share

1. **One stroke weight per product** (spread ≤0.2 px inside a product).
2. **Glyph about cap height to 1.3× cap height**, so icons never outweigh their labels.
3. **Grey, not black**, for navigation and toolbar icons; ink only for the active item.
4. **Centred on the cap height, not the line box.** Every reference is within 0.5 img px. V2 is 0.75 CSS px low because flex centring aligns the 16 px box to the 18 px line box, whose centre sits below the cap centre.
5. **Icons appear in navigation, menus, toolbars and as status glyphs; almost never in data cells.** The exceptions are identity marks (logos) and AI-filled values.

### Correcting the brief's premise about V2's stroke

V2's `stroke-width="1.8"` sounds heavy, but in a 24-unit viewBox drawn at 16 px it renders at **1.2 CSS px**, which is measured inside the reference range (Mercury 1.2, Linear 1.3, Stripe 1.4; were 1.15 / 1.25 / 1.35 at an assumed 1.333, so V2 now sits at the light end). **The weight is not the fault.** The faults are elsewhere: see V2 section, items 2 and 3.

---

## 15. Other references, briefly

From the index notes and a visual pass; not pixel-measured in this study (E).

- **Airwallex**: conventional enterprise SaaS. Uppercase table headers, filled pastel status chips on most rows, queue cards with count pills above tables, a near-black sidebar with a second (orange) active colour, drawers ~50% wide over a dimmed list with footer menus (Manage ▾). Useful as a counter-example: every row badged, so nothing stands out.
- **Rillet**: very sparse hairline tables, dashes for empty cells, lavender bands for totals and AI ("AI Draft" tag, "Generating AI explanation…" row), status badges (Needs attention / AI Draft / Draft) as a column. AI drafts carry an explicit Approve button: the closest model of "AI prepares, people approve" inside a table.
- **Notion**: selected rows tinted blue #e1edfb (M, index); menus grouped under small grey section labels with New/Beta tags and a "Close menu esc" footer; empty states are a grey icon + one line + one link; side peek ~50% with ">>" close and expand icons top-left.

---

## 16. Why V2's components read as generic

V2 values come from `docs/redesign-audit/mockups/v2-quiet/*.dc.html` (exact) and the 2x renders in `02-design-studies/v2-renders/` (measured). Every side-by-side is at the same CSS scale.

### 16.1 The palette is Tailwind's default greys, unedited
M (count of hex values across the five V2 files): #737373 ×102, #525252 ×63, #171717 ×47, #f4f4f5 ×11, #d4d4d8 ×8, #e4e4e7 ×6, #a1a1aa ×4, #262626 ×2. These are exactly Tailwind's `neutral-500/600/800/900` and `zinc-100/200/300/400`, mixing two of Tailwind's grey families. Text, borders, fills, chart bars, avatars and selected rows all come from that stock ramp. Every reference has its own tinted greys: Mercury's cool #fbfcfe / #edeef2 / #6a6b6f, Linear's #fcfcfc / #f3f3f3, Ramp's warm paper. **This is the single biggest "component library" tell.**
*Correction:* define Reclaim's own 9-step neutral (for example with a faint hue matched to the brand green or to a cool slate), and never use a raw library value.

### 16.2 No shape system: seven radii
M (source): `border-radius` 6 px ×40, 8 ×8, 7 ×6, 4 ×4, 12 ×4, 10 ×1, 5 ×1, 50% ×6, plus 2 px bar tops. Buttons are 7 or 8, the search well 8, the filter 7, nav rows 6, cards 12, the toast 8. References commit to one button shape (Mercury and Linear pills, Ramp square, Stripe and Attio 6) — see `buttons-sheet-1.png` and `buttons-sheet-2.png`.
*Correction:* two radii only: **6** for controls (buttons, inputs, menu items, chips) and **12** for surfaces (menus, drawers, dialogs, toasts); full-round for avatars and dots only.

### 16.3 One AI glyph stamped everywhere
V2 uses a single **filled four-point star** (path `M12 2l2.2 7.8L22 12…`) in at least six places: the search well (7 px), the "Reclaim's read" column header (M: 7 px glyph), the drawer verdict line (M: 9 px), the reply box "Draft" button, the activity line "drafted by Reclaim", and Home's "Draft ready". It labels *the feature* instead of *the thing the AI produced* (`v2-vs-ai-glyph.png`). References put an AI mark **only on a value the AI filled** (Mercury's "✦ Content" category chip, Mercury's "✦ Google.pdf", Ramp's sparkle on OCR-filled fields, Attio's purple sparkle on AI-fillable columns) or on **one explicit entry point** (Mercury's "AI Filter" row, "Command" hand-off). Ramp's verdict column has *no* glyph at all: the header "Suggested action" says it.
*Correction:* (a) remove the glyph from search, column headers and activity verbs; write "Reclaim drafted" or "Reclaim's read" in words; (b) keep one mark, drawn as Reclaim's own (not the generic star), at 12 px, only on AI-filled values inside the drawer and on the single Ask Reclaim entry point.

### 16.4 The proof dot-meter is unreadable and unstable
V2 draws proof as Unicode ● at 13 px with 2 px letter-spacing: M: **6 px dots**, row widths **26 px (3 dots) vs 45 px (5 dots)**, filled #171717 vs #d4d4d8, no label, so "●●○" means nothing until you open the drawer (`v2-vs-proof.png`). Dots also carry no accessible text. References state progress as **a count in words**: Ramp "0 of 2 approvals" in a grey 22 px pill with a clock glyph; Linear "0/4" with a progress ring; Ramp's detail page uses a **labelled** 3-segment bar (Awaiting approvals / Scheduled / Check mailed).
*Correction:* in the table, `2 of 3` in tabular grey 12 px (or nothing when complete, with a 12 px check); in the drawer, the existing "Quick check 2 of 3" header plus checklist. Drop the dots.

### 16.5 Table rows have no anchor and no hierarchy
V2 rows: M: 45 px pitch for single-line 13 px text, every column the same 13/400 near-black except the date (grey). No vendor mark, no status column, and the AI verdict column is the same size and nearly the same colour (#525252) as data (`v2-vs-table.png`). Mercury's same-scale table has a 28 px logo column and raised cents. Linear's has fixed-width glyph columns. Both give the eye a fixed shape on the left.
*Corrections:* row **44 single-line** (or a two-line row if a grey sub-line is added under the vendor; references give Linear 57 (was 54 at an assumed 1.333) and Ramp 64, the earlier "52–56" leaned on the Ramp 2x misreading); a **20 px vendor monogram** before the vendor name; finding type as 13/500, vendor 13/400; verdict as a short plain phrase in grey 13/400, with risk verdicts in the risk ink; amount 13/500 tabular, right-aligned to the header edge; the date grey and right-most.

### 16.6 Risk is a red warning triangle in the data
The only icons inside V2 cells are 12 px red triangles (stroke 2.2 in 24 = 1.1 px, #b3261e) on three rows (`icons-sheet-ramp-v2.png`). They are the generic "alert" glyph and pull more attention than the money. References mark exceptions with **words** in a tinted container (Mercury "Failed", Stripe "Failed") or with a status glyph that is part of a designed family (Linear).
*Correction:* a "Risk" track label (text, 12/500, risk ink on a 4% risk tint, 20 px high, radius 6) beside the finding type, or a 6 px risk-coloured dot. No triangle.

### 16.7 The search well is an AI prompt in disguise
M: **34 px** high (68 img at 2x; the brief's "36 px" is not what renders), #f4f4f5 fill, radius 8, a 7 px filled sparkle where a magnifier should be, "Search or ask Reclaim", ⌘K in Geist Mono 11 (`v2-vs-search.png`). Stripe also uses a 35 px grey well (was 34), so the size is not the fault. The fault is that the user cannot tell whether typing searches or asks, and the sparkle replaces the most recognisable icon in software.
*Correction:* a 32 px search field with a magnifier (14 px, 1.25 stroke), placeholder "Search", keycaps `⌘` `K` as two 18 px boxed keys; Ask Reclaim as a separate labelled button or a palette hand-off row ("Ask Reclaim about "sierra"…"), as Mercury does with "Command".

### 16.8 The toast is the library toast
M: 34 px dark pill, radius 8, 13 px white text, **Undo as #00fd74 text**, centred under the table in the content column (`v2-vs-toast.png`). The brand green used as link text on near-black is the brightest pixel on the page, and it is not a button.
*Correction:* Linear's anatomy: bottom-left or bottom-right of the viewport, white surface, 1 px border, radius 12, 44 px high, 16 px leading icon, message 13/500, **Undo as a 24 px bordered button**, × close, 6–8 s timeout paused on hover.

### 16.9 The drawer is a flush column whose actions are not pinned
The drawer's Confirm / Needs info / Dismiss buttons are not pinned, so longer content would push them off screen (`evidence/review/v2-fold-artboard-artefact.png`). They are absent from the 1440×900 render only because the mockup artboard is `min-height:1000px` (they sit at y 938); the actions use `margin-top:auto`, so at 100vh they sit at 838–876 and show (`v2-vs-drawer.png`, caption corrected and regenerated). The fault is that nothing pins them. The drawer is a full-height column with a 1 px border and a −16 px shadow, and its header holds four 28 px icon buttons. Mercury floats a 394 px card (was 372) 7 px (was 8) inside the viewport, with only close in the header. Ramp keeps the decision bar sticky.
*Correction:* floating panel 400–440 wide (contested, see visual-taste.md), 8 px inset, radius 12, shadow `0 8px 24px rgb(0 0 0 / .08), 0 0 0 1px rgb(0 0 0 / .06)` (contested, see visual-taste.md); header 48 with "1 of 9" + ↑↓ on the left and expand + close on the right; **sticky footer 64** with the one primary action.

### 16.10 Native controls left as-is
The drawer's Quick check uses native `<input type=checkbox>` at 16 px with `accent-color:#171717` (M: 16 px, 32 img). Every reference draws its own checkbox (Mercury grey-filled 18, Linear 15 on hover, Stripe ~19 with a 1 px border; were ~19, 14 and ~18).
*Correction:* custom 14 px checkbox, radius 4, 1 px border, checked = ink fill with a 1.5 px white check.

### 16.11 Icons: right weight, wrong system
Measured above: V2's rendered stroke (1.2) matches the references. What is generic:
- **Sizes vary at random**: SVG boxes of 10, 11, 12, 13, 14, 15 and 16 px and stroke attributes 1.8, 2 and 2.2 → rendered strokes 0.83 (10 px at 2) to 1.33 (16 px at 2) and 1.1 (12 px at 2.2). References hold one rendered weight.
- **Lucide-style geometry with ad hoc meanings**: a magnifier means *Findings* (and is not used for search, where the sparkle is), a rotate-arrow means *Recoveries*, a building means *Vendors*, a banknote means *Payments*. Each is the stock icon for a word, not a drawn family.
- **Too dark and too low**: #525252 at 1.3× cap height, sitting 0.75 px below the cap centre (`v2-vs-nav-icons.png`).
*Correction:* one Reclaim set on a 16 px grid, 1.25 px stroke at 16 px (`stroke-width` 1.25 in a 16 viewBox), round caps and joins, 2 px corner radius on rectangles, live area 12–13 px; inactive #737480-ish from Reclaim's own neutral, active = ink; nudge the glyph 0.5 px up (or align on cap height) so its centre meets the label's cap centre; gap 8 in nav, 6 in buttons.

### 16.12 Buttons and chart
Buttons: V2's green #00fd74 fill with black 13/500 text is used both for "Start" (28) and "Confirm" (38), so the primary has two heights; outline buttons use `rgba(23,23,23,.12)`, the shadcn default. The chart uses three greys + black to encode three things with no legend (section 10).
*Correction:* button heights 28 (in rows and toolbars) and 32 (page and panel actions) only; one filled button per view. (The Ramp heights cited for this pairing were 28/40 at an assumed 2x; calibrated they are 32/46, so Ramp supports 32 for rows, not 28.) Chart: one series in ink-grey, the exception (November) in the risk or brand ink, values on hover, figure and comparison above.

---

## 17. Rules for Reclaim V3 components (DRAFT)

**Draft. To be checked by the Phase 4 recreations and the Phase 5 fidelity checks before they become principles in `06-design-principles/`.** CSS px at 1x.

**Foundations**
- Own neutral ramp of 9 steps (no Tailwind values). Text: primary, secondary (~#6b6b70), tertiary (~#9a9aa0) (contested, see visual-taste.md). Hairline ≈ #ececef. Hover fill ≈ #f6f6f7. Selected fill ≈ #f1f1f3.
- Radii: 6 controls, 12 surfaces, full for avatars, dots and the 20 px tags (contested, see visual-taste.md).
- Numbers: `font-variant-numeric: tabular-nums` everywhere money or counts appear.

**Tables**
- Row 44 (single line) or 56 (vendor + grey sub-line; **unconfirmed**: Ramp's two-line row is 64 at the calibrated scale, Linear's two-line inbox 57, was 54 at an assumed 1.333). Header 36, 12/500, secondary ink (contested, see visual-taste.md), sentence case, no uppercase.
- 1 px hairline between rows; no zebra, no outer border, no vertical rules; the canvas edge is the frame.
- Column order for Findings: [checkbox on hover] · monogram 20 + vendor · finding type · amount (right) · Reclaim's read (grey phrase) (contested, see visual-taste.md) · proof ("2 of 3") · date (grey, right).
- Amounts 13/500 (contested, see visual-taste.md), right edge shared with the header label. Cents: same size, tertiary ink (contested, see visual-taste.md).
- Status: plain text; exceptions get a 20 px tag. At most one tag per row.
- Hover row fill; selected row fill plus a 2 px left inset bar in ink (D4 triage needs a strong "current") (contested, see visual-taste.md).
- Footer: "9 findings" in 12 grey. *Corrected:* the earlier "9 findings · $3,962.00 flagged" pairs nine rows with a figure that includes Bayview ($460.00, not in the list) and omits the list's Payments-to-verify and Prevention rows, so it reads as a wrong total (D2; review §2.2). Money in a footer only as one figure per track with the track named, wording for the founder (contested, see visual-taste.md).

**Side panel**
- Floating, 420 wide (contested, see visual-taste.md), 8 inset, radius 12, shadow as in 16.9 (contested, see visual-taste.md). Header 48: counter + ↑↓ left, expand + close right (28 icon buttons, 16 glyphs). Body sections separated by 24 px space and 13/500 section titles, no boxes. Sticky footer 64 (contested, see visual-taste.md): one filled primary + secondary outline + text action.

**Tabs and segmented controls**
- Page sections: underline tabs, 13/500 active, 13/400 secondary inactive, 2 px ink underline, grey tabular counts, 20 px gaps.
- View switches inside a page: segmented control 28 high, track #f1f1f3, selected thumb white + 1 px hairline + radius 6.

**Filters**
- Toolbar buttons 28. Applied filters become chips 24 high: field (secondary) · value (primary) · ×. "N hidden by filters · Clear" line when filtering hides rows. "Save view" appears only after a change.

**Menus and palette**
- Menu width 220–260, radius 12, 4 px padding, items 30 high, radius 6 hover fill, 16 icon box, 13 label, shortcut 11 tertiary right. Destructive action last, same colour, confirmed in a dialog.
- Palette 640 wide, input 44 with magnifier, scope chips 24, results 36–40 grouped under 11/500 tertiary labels, keyboard footer. "Ask Reclaim" is a labelled hand-off row, never the default.

**Buttons**
- Heights 28 and 32 (Ramp, recalibrated, uses 32 and 46). Padding 10 / 12. Label 13/500. Primary: brand green fill, black label, one per view, used for the action that moves money forward (Confirm, Send request, Record return). Secondary: white + 1 px hairline. Ghost: no border, hover fill. Danger: text in risk ink, outline only. Icon buttons 28 square, 16 glyph.

**Inputs and search**
- Inputs 32, white, 1 px hairline, radius 6, label above 12/500 secondary, focus ring 2 px of ink at 15%. Search 32 with magnifier and keycaps; no AI glyph (contested, see visual-taste.md): the AI study calls the "Search or ask" entry point fine (review C10).

**Tags, status, avatars**
- Tag 20 high, 12/500, radius full (contested, see visual-taste.md) (§16.6 says radius 6), tint fill 6–8%, no border. At most three tag colours in the product: risk, needs attention, success (returned).
- Status dot 6 px + word for list states.
- Vendor monogram 20 (tables) / 32 (headers): 2 letters, 10/600 (contested, see visual-taste.md), neutral tint background, radius 6.

**Charts**
- Figure first (24–28, 500 (contested, see visual-taste.md), tabular), comparison in secondary 13, chart below. One series; the exception in brand or risk ink; 3–4 gridlines at hairline colour, no y-axis line, x labels 11 tertiary, values on hover in a 12 px tooltip with right-aligned numbers.

**Timelines**
- 7 px dot (hollow past, filled current) on a 1 px hairline; actor + verb 13/500, detail 13 secondary, time 12 tertiary right-aligned; AI events say "Reclaim drafted…" in words; old → new diffs indented and collapsible.

**Toasts and bulk bars**
- Toast: bottom-left, white (contested, see visual-taste.md), 1 px border, radius 12, 44 high, icon 16, 13/500 message, 24 px bordered Undo, ×. Bulk bar: floating 40 high, "N selected", actions, ×.

**Empty states**
- Keep the header and columns; one 14/500 line (contested, see visual-taste.md), one 13 secondary instruction, one action. No illustrations.

**Icons**
- One drawn set, 16 grid, 1.25 stroke, round caps and joins, 12–13 live area, 2 px rectangle corners, secondary ink, active = primary ink, centred on cap height, gap 8 (nav) / 6 (buttons). No icons in data cells except the vendor monogram and status dots. AI mark: Reclaim's own glyph, 12 px, only on AI-filled values and on the Ask Reclaim entry point (contested, see visual-taste.md): the AI study forbids the mark on entry points and inputs (review C9).

---

## 18. Open questions

1. **Cents.** Mercury's raised 73% cents are the most crafted table detail found. Do they suit Reclaim, where every figure ends in .00 more often than not? Test raised cents, tertiary-ink cents, and plain in the recreation.
2. **Button shape.** Pills (Mercury, Linear) or 6 px (Stripe, Attio)? The draft says 6. A pill would be more distinctive next to Geist. Decide with Phase 4 renders.
3. **Primary colour.** D9 says green is the primary action, and that is settled. #00fd74 is extremely bright; as a fill it dominates any view (Ramp's chartreuse does the same on purpose). An ink-black primary would reopen D9, so it is **not a V3 option**; it can only go to the founder as an explicit question (review §4).
4. **Reclaim's AI mark.** It needs a drawn glyph that is not the generic four-point star. Who draws it, and does it need to work at 12 px?
5. **Vendor marks.** Monograms only, or fetch logos when QuickBooks or the domain provides one? Logos add recognition but break the neutral palette.
6. **Ramp measurement quality: scale settled.** The video frames are 1.73x, not 2x (`evidence/corrections/ramp-scale-calibration.png`); corrected Ramp numbers are row 64, buttons 32/46, verdict badge 25, logo 32, icons ~10/1.0. Compression still leaves them ±1–2 px.
