# Phase 2 corrections to component-craftsmanship.md (review-phase2.md fixes + new Payments list section). Run from design-lab/.
import sys; sys.path.insert(0, '02-design-studies/evidence/corrections/scripts')
from patch_util import patch
C = '(contested, see visual-taste.md)'
FOLD = 'not pinned, so longer content would push them off screen (`evidence/review/v2-fold-artboard-artefact.png`)'
PAY = """
---

## 1a. Payments list (payment records)

Added in the Phase 2 corrections pass (review §5.1 and §9 item 8). Reclaim's Payments page holds the company's 1,284 QuickBooks payments (sample data): a ledger that Dana searches, filters and checks findings against, not a queue she triages. Measured at Mobbin scale (1.333 img px per CSS px) with `evidence/corrections/scripts/payments_measure.py` (row rules over 6–13 rows); evidence: `payments-1-mercury.png`, `payments-2-stripe.png`, `payments-3-grouping.png`.

| | Mercury 01 Banking | Mercury 03 Books grid | Mercury 05 grouped | Stripe 12 balance ledger | Stripe 32 Payments | Stripe 09 Payments |
|---|---|---|---|---|---|---|
| Header row | M: 39 | E: ~34 (selected first row hides the rule) | none; summary strip M: 72.8 above | M: 34.1 | M: 34.5 | (spacing §4) |
| Row pitch | M: **47.6** (12 rules, 63.5 img) | M: **34.1–34.5** (10 rules) | M: 46.5–48 per group row | M: **33.8–34.5** one line; **53.2–53.6** where the description wraps | M: **34.5–34.9** | M: 41.6–42.0 |
| Rows at 1440×900 | 13 | 11 under an intro card | — | 12 (5 wrapped) | 6 (all) | 13 |
| Columns | checkbox · date · logo + To/From · amount · account · method · category select · attachment | row number · checkbox · date (MM/DD/YYYY) · account · ledger account · amount · chevron | chevron · merchant · count · money in · money out | amount · fees · total · type · balance type · description · txn ID (mono) | checkbox · amount + currency + status tag · method · description · customer · date · refunded date | amount first |
| Amount | right-aligned beside To/From, raised cents; failed = struck through + "Failed" tag | right, no `$`, true minus | per group, green for money in | the first three columns, bold, signed | first, bold, currency code after | first |
| Toolbar | Saved views · Filters · Date · Keyword · Amount; group, sort, columns icons; Export all | Review · Filters · Categorization method | as 01 | "+" add-filter chips: Currency, Type, Balance type, Created, Available on | count tabs (All 6, Succeeded 1, Failed 3…) · "+" chips · Export · Edit columns | status pills |
| Footer | (cut by the Mobbin band) | — | "1–8 of 8 Groups · 4 Transactions ‹ ›" | "12 items" | "6 results" | "1 – 13 of 13 results" |
| Column settings | columns icon in the toolbar | — | group by merchant | — | **Edit columns** menu: M: ~238 wide, item pitch 26.8; "Fixed columns: Amount", then active columns with a checkbox and a drag handle each | — |

**Why it works.**
- **Two densities for two jobs.** Mercury's Banking list runs 48 because each row carries a 38 px category select and a logo, and the reader is reading a statement. The same product's Books grid, built for an accountant, drops to 34 with row numbers, numeric dates, no `$` and a sort control on every header. Stripe's payments and balance ledger run 34.5 and let a row grow to 53 only when its description wraps, so the pitch follows the content instead of reserving a second line on every row. Reclaim's Payments page is the Books case: a bookkeeper matching `INV-88213` paid Nov 6 against Nov 13. Typography's dense 36 fits it.
- **The amount sits with the identity.** Stripe puts it first, Mercury puts it right after To/From. No ledger here puts money in the last column.
- **The footer is a count, never a sum.** "12 items", "6 results", "1–8 of 8 Groups · 4 Transactions ‹ ›". None of these ledgers totals the money (Ramp's Bill Pay is the only reference that does, on a bills list). For Reclaim a payments total would be a ninth money figure, against D2. Count and pager only.
- **Column choice is a menu, not a settings page.** Stripe separates fixed columns (Amount) from optional ones you tick and drag. QuickBooks brings memo, class, location and reference fields that most companies never use, so Reclaim needs the same control.
- **Grouping is a row type at the same pitch.** Mercury's merchant groups are 48 like its transaction rows, with a count and money in/out per group, and the footer counts both groups and transactions.
- **Filters are added, not pre-drawn.** Stripe shows dashed "+ field" chips that become filled chips when set (Linear §4 shows the set state). Nothing is shown for filters nobody uses.
- **Paging, not endless scroll.** Every capture pages with a count and ‹ › or Previous / Next.

**Draft rules for Reclaim's Payments page** (CSS px at 1440; part of §17):
- Dense one-line row **36**, growing only when a memo wraps; header 36; no avatars (an optional 20 px vendor monogram); rules as in §17 Tables.
- Default columns: date · vendor · amount (right, tabular, full-size cents (contested, see visual-taste.md)) · method ("ACH", "Check 1031") · bill number · memo · status. Status is empty for ordinary payments and a text link ("In finding: Duplicate payment") only where a finding uses the payment.
- Toolbar: search, "+" filter chips (Vendor, Date, Amount, Method, Import, In a finding), group by (none / vendor / month), Edit columns (date, vendor and amount fixed), Export.
- Footer: "1–50 of 1,284 payments ‹ ›". No money total (D2).
- Group rows at the row pitch with count and paid amount per vendor; the footer counts groups and payments.
"""
patch('02-design-studies/component-craftsmanship.md', [
 ("Ramp frames 27–30 are 2560×1322 video frames at **2x**.",
  "Ramp frames 27–30 are 2560×1322 video frames, first assumed **2x**; the corrections pass calibrated them at **1.73x** against Ramp 06 (2.00x docs PNG), see `evidence/corrections/ramp-scale-calibration.png`. Ramp values below are corrected, with the 2x reading in brackets where it changed."),
 ("| `table-ramp-annotated.png` | Ramp approvals: two-line rows, verdict column, row button |", "| `table-ramp-annotated.png` | Ramp approvals: two-line rows (64), verdict column, row button (regenerated at the 1.73x scale) |"),
 ("| `empty-mercury-annotated.png` | Mercury empty inbox |", "| `empty-mercury-annotated.png` | Mercury empty inbox |\n| `payments-1-mercury.png`, `payments-2-stripe.png`, `payments-3-grouping.png` | Payments ledgers: density, columns, column settings, grouping, footers (§1a) |"),
 ("| | Mercury 01 | Linear 02 | Attio 02 | Stripe 09 | Ramp 29 (2x) | **V2 Findings** |", "| | Mercury 01 | Linear 02 | Attio 02 | Stripe 09 | Ramp 29 (1.73x) | **V2 Findings** |"),
 ("| M: **56**, two-line (111.6 img) |", "| M: **64.5**, two-line (111.6 img; was 56 at 2x) |"),
 ("| E: ~40 | E: ~44 | source 32 |", "| E: ~40 | E: ~51 (was ~44 at 2x) | source 32 |"),
 ("| 28 px logo + two lines | none |", "| 32 px logo (was 28 at 2x) + two lines | none |"),
 ("| 76×20 badge (M) | verdict badge 22 high, fill only |", "| 76×20 badge (M) | verdict badge 25 high (was 22), fill only |"),
 ("**Ramp** uses **two-line rows (56)**: vendor name on top, \"owner · date\" in grey underneath, a 28 px logo to the left.",
  "**Ramp** uses **two-line rows (64; first read as 56 at an assumed 2x)**: vendor name on top, \"owner · date\" in grey underneath, a 32 px logo to the left."),
 ("of **filled, borderless 22 px badges**", "of **filled, borderless 25 px badges**"),
 ("Ramp is 56 because of two text lines.", "Ramp is 64 because of two text lines."),
 ("Evidence: `table-mercury-annotated.png`, `table-linear-annotated.png`, `table-attio-annotated.png`, `table-stripe-annotated.png`, `table-ramp-annotated.png`, `v2-vs-table.png`.\n\n### Why each one works",
  "Evidence: `table-mercury-annotated.png`, `table-linear-annotated.png`, `table-attio-annotated.png`, `table-stripe-annotated.png`, `table-ramp-annotated.png`, `v2-vs-table.png`.\n\n### Why each one works"),
 ("No coloured text for normal values: Mercury colours only money in (green #2e6e55-ish, from the index) and failure (pink). Headers are never uppercase in the five main references (Airwallex does uppercase; see section 15).\n",
  "No coloured text for normal values: Mercury colours only money in (green #2e6e55-ish, from the index) and failure (pink). Headers are never uppercase in the five main references (Airwallex does uppercase; see section 15).\n" + PAY),
 ("| Form | **floating card**: M: edges at ~1412–1908 img → **372 wide**, ~8 inset from viewport right and from the top bar, shadow 8 img px wide, rounded | three panes: queue 330 / detail / document | full page with right Details column | flush full-height column, 1 px left border + `box-shadow: -16px 0 40px -24px`, 400–558 wide (flex) |",
  "| Form | **floating card**: M: edges at ~1412–1908 img → **372 wide**, ~8 inset from viewport right and from the top bar, shadow 8 img px wide, rounded | three panes: queue 380 (330 img at 2x was misread; 657 img at 1.73x) / detail / document | full page with right Details column | flush full-height column, 1 px left border + `box-shadow: -16px 0 40px -24px`, **400 wide = 27.8% of 1440** (M: Playwright `aside` box 400 at 1280, 1440 and 1920; `flex: 1 1 400px` does not grow here. *Corrected:* first written as \"400–558 (flex)\"; `evidence/corrections/scripts/v2_drawer_width.cjs`) |"),
 ("| Header | context title (\"Debit Card ••9932 …\") + **close only** (M: 8 px glyph, 1.3 stroke, #797880) |",
  "| Header | context title (\"Debit Card ••9932 …\") + **close only in 02** (M: 8 px glyph, 1.3 stroke, #797880); Mercury 03's Books panel header carries ↑ ↓, edit, comment, delete, link, open, expand and close, so \"close only\" is one screen, not Mercury's rule (review C11) |"),
 ("| Footer | comment composer 40, pinned, with key hints | sticky action bar: Edit · ⋮ · Reject (outline red) · **Approve** (filled green) | n/a | actions at `margin-top:auto`, **below the fold at 1440×900** (render shows none) |",
  "| Footer | comment composer 40, pinned, with key hints | sticky action bar: Edit · ⋮ · Reject (outline red) · **Approve** (filled green) | n/a | actions at `margin-top:auto`, " + FOLD + ". The 1440×900 render shows none only because the artboard is `min-height:1000px` (y 938); at 100vh they sit at 838–876 |"),
 ("The header carries only what you need to orient (which object) and to leave (close). Prev/next and expand live elsewhere (the list itself, or the header of the full-page Books panel in M03).",
  "In 02 the header carries only what you need to orient (which object) and to leave (close); Mercury 03's panel adds prev/next, expand and record actions, so the header's contents vary by context (contested, see visual-taste.md)."),
 ("Let the footer flow with content (V2) and on a 900 px screen the decision buttons vanish.", "Let the footer flow with content (V2) and, as soon as the content is taller than the screen, the decision buttons scroll away."),
 ("- **Ramp**: text tabs, M: **2–2.5 px black underline** (5 img rows at 2x),", "- **Ramp**: text tabs, M: **2.5–2.9 px black underline** (5 img rows; 2.5 at 2x, 2.9 at the calibrated 1.73x),"),
 ("| Ramp New bill | **40** (79 img at 2x) |", "| Ramp New bill | **46** (79 img at 1.73x; was 40 at 2x; review ~48 at 1.65x) |"),
 ("| Ramp row Approve | **28** (56 img at 2x) |", "| Ramp row Approve | **32** (56 img at 1.73x; was 28 at 2x; review ~34 at 1.65x) |"),
 ("Mercury 31 for toolbars and 36–39 for page actions; Ramp 28 for rows and 40 for page actions.", "Mercury 31 for toolbars and 36–39 for page actions; Ramp 32 for rows and 46 for page actions (corrected scale)."),
 ("| Ramp | E: 32 at 2x | grey fill, full top-bar width |", "| Ramp | E: 37 at 1.73x (was 32 at 2x) | grey fill, full top-bar width |"),
 ("| Ramp verdict | 22 high | fill, no border |", "| Ramp verdict | 25 high (was 22 at 2x) | fill, no border |"),
 ("| Ramp approvals | 22 high | grey fill + 12 px clock glyph | grey |", "| Ramp approvals | 25 high | grey fill + 14 px clock glyph | grey |"),
 ("- Ramp: **28 px circles** at 2x, real logos,", "- Ramp: **32 px circles** (56 img at 1.73x; were 28 at 2x), real logos,"),
 ("Every finance reference uses a 28 px mark as the row anchor,", "Every finance reference uses a 28–32 px mark as the row anchor,"),
 ("| Ramp nav (2x) | M: ~9 | M: **~0.9** | #5a5859 | 1.05 | M: 9 | |", "| Ramp nav (1.73x) | M: ~10.4 (was 9 at 2x) | M: **~1.0** (was 0.9) | #5a5859 | 1.05 | M: 10.4 | |"),
 ("*Corrections:* row **44 single-line** (or 52–56 if a grey sub-line is added under the vendor);", "*Corrections:* row **44 single-line** (or a two-line row if a grey sub-line is added under the vendor; references give Linear 54 and Ramp 64, the earlier \"52–56\" leaned on the Ramp 2x misreading);"),
 ("### 16.9 The drawer is a flush column whose actions fall off the screen\nAt 1440×900 the drawer's Confirm / Needs info / Dismiss buttons are **not visible** in the render: the page is `min-height:1000px` and the actions use `margin-top:auto` (`v2-vs-drawer.png`).",
  "### 16.9 The drawer is a flush column whose actions are not pinned\nThe drawer's Confirm / Needs info / Dismiss buttons are " + FOLD + ". They are absent from the 1440×900 render only because the mockup artboard is `min-height:1000px` (they sit at y 938); the actions use `margin-top:auto`, so at 100vh they sit at 838–876 and show (`v2-vs-drawer.png`, caption corrected and regenerated). The fault is that nothing pins them."),
 ("*Correction:* floating panel 400–440 wide, 8 px inset, radius 12, shadow `0 8px 24px rgb(0 0 0 / .08), 0 0 0 1px rgb(0 0 0 / .06)`;", "*Correction:* floating panel 400–440 wide " + C + ", 8 px inset, radius 12, shadow `0 8px 24px rgb(0 0 0 / .08), 0 0 0 1px rgb(0 0 0 / .06)` " + C + ";"),
 ("*Correction:* button heights 28 (in rows and toolbars) and 32 (page and panel actions) only; one filled button per view.", "*Correction:* button heights 28 (in rows and toolbars) and 32 (page and panel actions) only; one filled button per view. (The Ramp heights cited for this pairing were 28/40 at an assumed 2x; calibrated they are 32/46, so Ramp supports 32 for rows, not 28.)"),
 ("- Own neutral ramp of 9 steps (no Tailwind values). Text: primary, secondary (~#6b6b70), tertiary (~#9a9aa0).", "- Own neutral ramp of 9 steps (no Tailwind values). Text: primary, secondary (~#6b6b70), tertiary (~#9a9aa0) " + C + "."),
 ("- Radii: 6 controls, 12 surfaces, full for avatars, dots and the 20 px tags.", "- Radii: 6 controls, 12 surfaces, full for avatars, dots and the 20 px tags " + C + "."),
 ("- Row 44 (single line) or 56 (vendor + grey sub-line). Header 36, 12/500, secondary ink, sentence case, no uppercase.",
  "- Row 44 (single line) or 56 (vendor + grey sub-line; **unconfirmed**: Ramp's two-line row is 64 at the calibrated scale, Linear's two-line inbox 54). Header 36, 12/500, secondary ink " + C + ", sentence case, no uppercase."),
 ("- Column order for Findings: [checkbox on hover] · monogram 20 + vendor · finding type · amount (right) · Reclaim's read (grey phrase) · proof (\"2 of 3\") · date (grey, right).",
  "- Column order for Findings: [checkbox on hover] · monogram 20 + vendor · finding type · amount (right) · Reclaim's read (grey phrase) " + C + " · proof (\"2 of 3\") · date (grey, right)."),
 ("- Amounts 13/500, right edge shared with the header label. Cents: same size, tertiary ink (open question below).", "- Amounts 13/500 " + C + ", right edge shared with the header label. Cents: same size, tertiary ink " + C + "."),
 ("- Hover row fill; selected row fill plus a 2 px left inset bar in ink (D4 triage needs a strong \"current\").", "- Hover row fill; selected row fill plus a 2 px left inset bar in ink (D4 triage needs a strong \"current\") " + C + "."),
 ("- Footer: \"9 findings · $3,962.00 flagged\" in 12 grey, never a summed money figure across different figures (D2).",
  "- Footer: \"9 findings\" in 12 grey. *Corrected:* the earlier \"9 findings · $3,962.00 flagged\" pairs nine rows with a figure that includes Bayview ($460.00, not in the list) and omits the list's Payments-to-verify and Prevention rows, so it reads as a wrong total (D2; review §2.2). Money in a footer only as one figure per track with the track named, wording for the founder " + C + "."),
 ("- Floating, 420 wide, 8 inset, radius 12, shadow as in 16.9. Header 48: counter + ↑↓ left, expand + close right (28 icon buttons, 16 glyphs). Body sections separated by 24 px space and 13/500 section titles, no boxes. Sticky footer 64: one filled primary + secondary outline + text action.",
  "- Floating, 420 wide " + C + ", 8 inset, radius 12, shadow as in 16.9 " + C + ". Header 48: counter + ↑↓ left, expand + close right (28 icon buttons, 16 glyphs). Body sections separated by 24 px space and 13/500 section titles, no boxes. Sticky footer 64 " + C + ": one filled primary + secondary outline + text action."),
 ("- Heights 28 and 32. Padding 10 / 12. Label 13/500.", "- Heights 28 and 32 (Ramp, recalibrated, uses 32 and 46). Padding 10 / 12. Label 13/500."),
 ("- Inputs 32, white, 1 px hairline, radius 6, label above 12/500 secondary, focus ring 2 px of ink at 15%. Search 32 with magnifier and keycaps; no AI glyph.", "- Inputs 32, white, 1 px hairline, radius 6, label above 12/500 secondary, focus ring 2 px of ink at 15%. Search 32 with magnifier and keycaps; no AI glyph " + C + ": the AI study calls the \"Search or ask\" entry point fine (review C10)."),
 ("- Tag 20 high, 12/500, radius full, tint fill 6–8%, no border.", "- Tag 20 high, 12/500, radius full " + C + " (§16.6 says radius 6), tint fill 6–8%, no border."),
 ("- Vendor monogram 20 (tables) / 32 (headers): 2 letters, 10/600, neutral tint background, radius 6.", "- Vendor monogram 20 (tables) / 32 (headers): 2 letters, 10/600 " + C + ", neutral tint background, radius 6."),
 ("- Figure first (24–28, 500, tabular),", "- Figure first (24–28, 500 " + C + ", tabular),"),
 ("- Toast: bottom-left, white, 1 px border, radius 12, 44 high, icon 16, 13/500 message, 24 px bordered Undo, ×.", "- Toast: bottom-left, white " + C + ", 1 px border, radius 12, 44 high, icon 16, 13/500 message, 24 px bordered Undo, ×."),
 ("- Keep the header and columns; one 14/500 line, one 13 secondary instruction, one action. No illustrations.", "- Keep the header and columns; one 14/500 line " + C + ", one 13 secondary instruction, one action. No illustrations."),
 ("AI mark: Reclaim's own glyph, 12 px, only on AI-filled values and on the Ask Reclaim entry point.", "AI mark: Reclaim's own glyph, 12 px, only on AI-filled values and on the Ask Reclaim entry point " + C + ": the AI study forbids the mark on entry points and inputs (review C9)."),
 ("3. **Primary colour.** D9 says green is the primary action. #00fd74 is extremely bright; as a fill it dominates any view (Ramp's chartreuse does the same on purpose). Check whether the ink-green #00803a or an ink-black primary with green reserved for money returned reads better.",
  "3. **Primary colour.** D9 says green is the primary action, and that is settled. #00fd74 is extremely bright; as a fill it dominates any view (Ramp's chartreuse does the same on purpose). An ink-black primary would reopen D9, so it is **not a V3 option**; it can only go to the founder as an explicit question (review §4)."),
 ("6. **Ramp measurement quality.** Ramp frames are video frames at 2x with compression; Ramp numbers (row 56, buttons 28/40, icons 9/0.9) are ±1–2 px. Re-measure if a higher-quality Ramp source appears.",
  "6. **Ramp measurement quality: scale settled.** The video frames are 1.73x, not 2x (`evidence/corrections/ramp-scale-calibration.png`); corrected Ramp numbers are row 64, buttons 32/46, verdict badge 25, logo 32, icons ~10/1.0. Compression still leaves them ±1–2 px."),
])
