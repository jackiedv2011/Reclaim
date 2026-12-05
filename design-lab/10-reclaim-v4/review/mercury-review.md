# Reclaim V4: independent fidelity review of the Mercury screens

Reviewer: independent (did not build V4). Date: 2026-12-04.

## Method
- Fresh shots of the running V4 server (http://localhost:5543) taken with Playwright at **1512×945, DPR 1.2698** (1920×1200 px), the Mercury capture scale from `SCALES.md`. The builders' screenshots were not reused.
- The references were cropped to 1920×1200 to remove the Mobbin band. Side-by-sides are 3860×1200, with the reference on the left and V4 on the right, neither rescaled. Zoom crops were taken at 1:1 or larger.
- Sizes below are in **CSS px** (img px ÷ 1.2698). "Display" values read off the side-by-sides were converted by ×1.18.
- DOM probes: computed fonts, `getBoundingClientRect` on the money figures, the drawer's scroll height, the disabled Confirm's styles, a clipped-text scan on every screen, and click tests (row → drawer, J, Esc, ×, row → payment panel, row → vendor preview, Home chip filter, Insights Mark reviewed → Undo).
- Images are in `review/mercury/`:

| File | What |
|---|---|
| `sbs-shell-home-vs24.png` | shell + #/home top vs Mercury 24 |
| `sbs-home-vs48.png` | #/home scrolled to the money cards vs Mercury 48 |
| `sbs-findings-vs01.png` | #/findings vs Mercury 01 |
| `sbs-drawer-vs02.png` | #/findings?open=f-pp-dup vs Mercury 02 |
| `sbs-findingpage-vs02.png` | #/findings/f-sc-unusual vs Mercury 02 |
| `sbs-payments-vs03.png` | #/payments?open=18-4410-2288 vs Mercury 03 |
| `sbs-vendors-vs01.png` | #/vendors vs Mercury 01 |
| `sbs-insights-vs25.png`, `sbs-insights-vs21.png`, `insights-lower.png` | #/insights vs Mercury 25 / 21, and its lower half |
| `z-*.png` | zoom crops (reference on top or left) |
| `ref-*.png` | the reference crops used |
| `*.png` (bare route names) | my V4 shots |

## Summary

| Screen | Verdict |
|---|---|
| Shell (every page) | **VERBATIM** |
| #/home | **CLOSE** |
| #/findings | **CLOSE** |
| Drawer #/findings?open=… | **CLOSE** |
| Page #/findings/:id | **NOT A COPY** (no Mercury layout behind it) |
| #/payments + panel | **VERBATIM** |
| #/vendors | **VERBATIM** |
| #/insights | **CLOSE** |

**Broken or defective, across screens:**
1. **The decimal point collides with the last whole digit on every findings figure** (strip, rows, drawer amount, finding page). This comes from `Fig.tsx`, the DM Sans tabular emulation. Measured on "$3,502.00": the last digit's box ends at x 301.3, the "." runs from 301.3 to 304.1, and the first cent starts at 304.1. The gap is zero on both sides, so at reading size "$2,180.00" reads as "$2,18000" (`z-amounts.png`, `z-amounts2.png`). Vendors and Payments use the shared `.amt` and do not have this problem.
2. **The disabled Confirm button is practically invisible** in the drawer and on the finding page: `opacity .55` on `#f5f6f9`, with `#bdbdc1` text (about 1.3:1). The decision bar looks as if it has no primary action.
3. **The floating Command button (>_) sits over content.** On #/payments it covers the bottom-right corner of the panel's "QuickBooks Online record" card (button at 1421–1478 × 858–915 CSS). On #/insights it covers the "%" column of the "Paid to vendors" card. Mercury's sits over the list column, not over a card.
4. **Two typefaces on one screen.** The shell is Inter. Findings, drawer, payments and vendors are DM Sans ("DM Sans R" computed). This is visible in the sidebar against the table, for example in the `y`, `a` and figures. Insights and Home are Inter.
5. Nothing else was broken. There were **no console errors or warnings** on any route. The clipped-text scan was clean on all seven screens. All click tests passed: row → `?open=f-nl-dup`, J → next, Esc → closed, × → closed, payment row → `?open=18-4410-2288`, vendor row → `?open=sierra`, Home "On Marco" chip filters, and Insights Mark reviewed shows the Undo toast.

---

## 1. Shell (`mercury/24`): VERBATIM
The sidebar (216 wide), switcher row, nav pitch, active fill, indigo active icon, group label, band search well with ⌘K keycaps, outlined pill, 40 circles with the pink dot and the teal avatar all line up within 1–2 px (`z-shell-sidebar.png`, `z-shell-band.png`). A person would say it is Mercury with different nav items.

Differences, ranked:
1. **Floating help button:** 24 has a white "?" circle (about 40 CSS) at x≈1050, y≈760. V4 has 48's ">_" rounded square at the far right of the window. This is acceptable as 48's variant. **Fix:** none needed for 24. See defect 3 for the overlap it causes elsewhere.
2. **Nav counts instead of chevrons** (8 / 2 / 1 right-aligned, 12 px grey). Mercury 24 has chevrons on Payments, Accounts and Invoicing; 48 shows counts ("Tasks 1"). This is legitimate. **Fix:** none.
3. **Avatar initials** are darker teal in V4 ("DM") than in 24 ("JL", lighter #4a8f8a-ish). The difference is about 1 tone. **Fix:** lighten the avatar text by one step.

## 2. #/home (`mercury/48` + 24): CLOSE
The scrolled half (Money coming back pair, Waiting table) is near-verbatim with 48. Card x 323 vs 324 (display), card height 282 vs 281, row pitch 50, chip tabs with the lavender active fill, list rows and View all are all the same. The top half does not copy 24's composition.

Differences, ranked:
1. **24's balance-chart card and Accounts card are gone.** In 24 these are two 472×423 CSS cards: an area chart with a date axis, a chart/table toggle, a big figure and a "Last 30 days ⌄" select; then a ring-logo account list with a gradient "Automate transfers" footer. They are the dominant shape above the fold. V4 puts a 58-tall banner strip (from mercury/41, which 24 does not have) and two 235-tall Bill-Pay-style cards there. The page therefore reads as "list of cards", not as Mercury home. **Fix:** restore the two-card row at 24's size.
   - Left card: chart card with "Paid this year" (or "Flagged for review") as the figure, the monthly series that Insights already computes as the area chart, and Jan…Nov on the axis.
   - Right card: an "Accounts"-style list of the vendors with open items (monogram, name, amount).
   - Put the prepared finding (the current banner) in the card's gradient "Automate transfers" footer slot: title, one line, and the → circle.
   - Then move "Found in November / Leaks to watch" down into 24's Bill Pay / Invoicing slot, as they already match that card.
2. **Mini bar charts missing in the money cards' bottom panels.** 48 has three small bars, about 70×45 CSS, right-aligned in "Last 3 months average". V4 shows grey text ("Harbor Dairy and Bayview"), or nothing on the right card. **Fix:** draw three month bars (Sep/Oct/Nov) of returned and outstanding amounts in 48's pale-indigo gradient bar style. If the data truly has no months, leave the right side empty rather than adding text.
3. **The Waiting table's last column is a blue action link** ("Nudge Marco ›", "Review draft ›"), and there is no Date column. 48's table is Date ↓ / To-From / Amount / Account / Method, all ink or grey, with no blue links in rows. **Fix:** add a "Since ↓" date column first (94 CSS, as in 01). Show "Waiting on" in 48's grey Account style, and drop the link text: make the row clickable, or show the action only on hover.
4. **Card headers lack the kebab.** 24's Bill Pay and Invoicing cards have a 32 circle button **plus** a "⋮" at 16 CSS. V4 has only the ↗ circle. **Fix:** add the kebab, or accept it.

## 3. #/findings (`mercury/01`): CLOSE
The grid is right. Date, name, amount right edge, the Finding column on Account's x (703 display), the check chip on Category's x (1008 vs 1009), the attachment circle, 41 header, 50 rows, the 75 strip and the title/pill row all line up (`sbs-findings-vs01.png`, `z-findings-head.png`). The toolbar and the group bands are what give it away.

Differences, ranked:
1. **The toolbar is a grey segmented control, not Mercury's chips.** 01 has five white 32-tall bordered chips with carets ("Saved views ⌄ | Filters · Date ⌄ · Keyword ⌄ · Amount ⌄", with a 1 px divider after the first). V4 has one grey-filled 6-segment control about 522 CSS wide, then Track ⌄ and Vendor ⌄. On the right, 01 has three bare 20 px icon tools plus "Export all". V4 has one icon in a 32 grey-filled square plus "Run checks". **Fix:** do what #/vendors already did.
   - Make the first chip a bookmark-icon chip reading "To review · 8 ⌄" that opens a menu of the six D2 tabs (keep the 1–6 keys). Add the divider, then Track ⌄ and Vendor ⌄ as 01 chips.
   - On the right, show the group toggle as a bare icon tool (no fill; active = ink #1e1e2a), and put "Run checks" in the "Export all" text-button slot.
2. **Three tinted group-band rows** ("Recoverable / Risk / Prevention", 50 CSS each, #fbfcfe fill, 500 label, count in the amount column). Mercury 01 has none, and they break the even 50 px rhythm that makes 01 recognisable. **Fix:** start with grouping **off** (the toggle exists), so the first view is 01's flat table. When grouping is on, use 05's white rows (no tint).
3. **The Method column is empty on every row,** leaving a blank band about 185 CSS wide between Finding and Reclaim's check. In 01 that band is the densest part of the row: a card icon, a grey redaction bar and "••6962". **Fix:** fill it with the linked payment's method from `sample.ts` (`ACH`, `Check 1047`, `Card ••0917`), using Mercury's 16 px method icon and 14 px #5c5c66 text. This is data, not decoration.
4. **The decimal point collides with the last digit** (defect 1) in rows and strip. **Fix (Fig.tsx/CSS):** give the "." its own box, for example `<span class="pt">.</span>` with `.mf-fig .pt { display:inline-block; width:.26em; text-align:center }`. Alternatively give `.mf-fig sup` `margin-left:.05em` and the dot `margin-right:.04em`.
5. **The strip figures have raised cents.** 01's strip is flat ("−$24.24", "$1,794.44"; Phase 4 `.stat b` is flat at 20/28). **Fix:** `.v4-findings .mf-strip sup { font-size:1em; vertical-align:0 }`, or render the strip with a flat figure.
6. **The verdict chips have no trailing glyph.** 01's select shows "⌄" (empty) or "×" (filled) about 16 CSS from its right edge. V4's 208×40 chip ends in blank space. **Fix:** add a 14 px "⌄" in #6a6b70, inset 16, to every verdict chip.
7. **The strip's collapse chevron is missing** (01: "⌄" at the strip's right edge, centred vertically). **Fix:** add it, even if inert, or accept it.
8. **Typeface mix:** Inter in the shell, DM Sans in the content (defect 4). **Fix:** the lead should pick one Mercury substitute for the whole shell and content (Phase 4's fit favours DM Sans).

## 4. Drawer, #/findings?open=f-pp-dup (`mercury/02`): CLOSE
Position and box are exact: left 1111, top 71, width 394, height 867 CSS; radius, border and inset all match 02 (`z-drawer.png`). The head, amount, step rail and section rule are copied. The body is a different object: dense prose and tables where 02 has three airy field groups.

Differences, ranked:
1. **The body is text-heavy and scrolls.** Below the timeline, 02 has three field groups, each a 12 px label, a 40 px bordered field and a 12 px help line, with generous white space. Everything fits without scrolling. V4 has the verdict field, then a 15/22 paragraph, three bullets with record chips, a link, and then a bordered proof table. The drawer's scroll area is **1144 tall against 676 visible**, so 468 CSS (the proof rows and the whole checklist) is below the fold, and a proof row is cut by the decision bar. **Fix:** use 02's field-group rhythm.
   - "Reclaim's check" field (as now) with the one-line verdict as its 12 px #727276 help line, in the "Review and sync on your Accounting Page" slot. Move the bullets behind "What Reclaim checked: 3 of 3 ›".
   - "Proof" as 02's Attachments field: 40 px rows, one per compared fact.
   - "Checklist" in the Notes slot.
   - Target: the first two groups visible without scrolling at 945.
2. **The disabled Confirm reads as missing** (defect 2). **Fix:** render the disabled primary as Mercury's blue (#4a5aeb) at `opacity:.4` with white text, so the slot still reads as the primary button. Do not use grey-on-grey.
3. **The head carries "1 of 8 ↑ ↓ ⤢"** (about 130 CSS of controls) where 02 has only the separator and ×. The 15/24 title wraps where 02's wraps at a similar width, but the controls make the head busy. **Fix:** keep ↑ ↓ and expand as 24 px icon-only buttons in #6a6b70 and drop the "1 of 8" text. Alternatively move position and arrows to the footer line beside the keycaps.
4. **The extra status line under the amount** ("○ Needs review · Recoverable", about 20 CSS) has no 02 equivalent. **Fix:** show it as a 03-style grey chip right of the amount ("Needs review"), the way 03 puts "Money out" beside "$1.00".
5. **Step names are in 400 with only the actor in 500.** 02's step names ("Google Workspace", "'s Card ••9932") are 500 throughout, and the meta line is 13 px grey. **Fix:** use 500 for the whole name line and move the sentence part to the meta line.
6. **The amount's decimal point collides** with the last digit (defect 1).

## 5. Page #/findings/f-sc-unusual (`mercury/02`): NOT A COPY
This is the drawer's parts placed in a two-card layout: a body card about 560 CSS wide and a facts rail about 320 wide, with **about 360 CSS of empty main on the right**, a Back pill row, and a decision bar pinned along the bottom. Mercury has no such page. It is built in Mercury's components, but the layout is invented.

Differences, ranked:
1. **No reference layout.** **Fix:** copy `mercury/34-payment-review-invoice-preview.jpg`, which is Mercury's own full-page review.
   - Left column (about 755 CSS): "Review"-size title; the bordered card with an eyebrow ("ACH to …" becomes "Sierra Coffee Supply · Unusual amount"), the 36 px amount and a "Needs info" chip top-right; a help sentence (the verdict); ruled label/value groups (the facts, then the reasons).
   - Footer: "‹ Back" grey pill plus the blue primary (Confirm), with the decision keys in the help slot.
   - Right half: the lavender pane (#ebeaf3-ish) with a white document card, which holds the proof comparison as Mercury's invoice table, and the 32 px pill toolbar at the bottom.
   - This gives proof the "document" treatment it needs, and it fills the width.
2. **Disabled Confirm is invisible** (defect 2). The same fix applies.
3. **"Can't tell" is set in amber ink (#8a5a12) with a dashed underline.** Mercury has no amber ink. **Fix:** use Mercury's grey chip text (#5c5c66). If the state needs colour, use 01's pink "Failed" badge treatment for risk only.

## 6. #/payments with a payment open (`mercury/03`, `?open=<payment id>`): VERBATIM
Relative to the main column's top, every structure lines up with 03: title row, chip, split button, All/In-a-finding tabs with the 2 px underline, explainer card, filter chips, the bordered ledger (header 35, rows 36, column rules, row numbers, selected fill #edeffc), the 584 panel on the lavender gradient, the 512 card, eyebrow, tabs, fact grid, line-items table and metadata card (`z-pay-ledger.png`, `z-pay-panel.png`). A person would say it is Mercury Books with different data.

Differences, ranked:
1. **The panel starts under the 63 band instead of at the window top.** 03 has no band, and its panel and gradient run from y 0 with the toolbar at y≈31. In V4 the panel and the whole page sit about 64 CSS lower. **Fix:** on #/payments with the panel open, run the panel full height (`top:0`, above the band, z-index over it), as 03 does. The band's right-hand controls are then covered exactly as in 03, where the avatar sits in the list's title row.
2. **The panel amount is about 15% too large.** In 03, "$1.00" has a cap height of 23 img = 18.1 CSS, so about 26 px. V4's `.sp-amount` is `400 30px/36px`. **Fix:** set 26px/32px and keep the −.02em tracking.
3. **The Command button overlaps the panel card** (defect 3). **Fix:** when the side panel is open, offset the button left of the panel (`right: 584 + 16`), or hide it as the drawer does.
4. **Small ones:**
   - The filter chips lack 03's leading icons and the divider after the first chip ("☰ Review ⌄ | ⚲ Filters"). **Fix:** add a 16 px icon to the first two chips and a 1 px divider.
   - The ledger sits 4 CSS left of 03's.
   - The "Finding" header's info icon is at the column's right edge; 03 puts it 4 px after the label. **Fix:** inline it after the text.
   - The metadata card header ("QuickBooks Online record") is 400 weight on white. 03's is 500 weight on a #f9f9fb header band. **Fix:** 500 weight plus that fill.
   - The "In findings" table has no left border; 03's line-items table is boxed. **Fix:** add the 1 px left and right borders.

## 7. #/vendors (`mercury/01` table system): VERBATIM
This is the best of the 01 copies. The title row and pill, the bookmark chip with a divider and the Filters chip, the icon tools plus "Export all", the 75 strip, the 41 header, 50 rows (row pitch 64 img in both), the amount right edge on 01's line, Account/Method/Category starting on 01's x, the AI chip, the pink tag and the round end button all match (`z-vendors-head.png`).

Differences, ranked:
1. **10 rows and then white space.** The table ends at about 600 CSS, and the pager and roughly 230 CSS of blank page follow. 01 fills the window with rows. **Fix:** show 15 per page (the data has 61 vendors), so the window fills as in 01.
2. **"Open items" and "Bank changed" are caret-less grey toggle chips.** 01's chips all carry "⌄" and ink text. **Fix:** use 01's chip (ink #1e1e2a label and caret). Show an active toggle as 01's filled chip.
3. **The AI chips lack the trailing "⌄" / "×"**, and rows with nothing open leave the cell blank where 01 shows an empty select. **Fix:** add the trailing glyph. Show an empty 208×40 bordered select with "⌄" on rows with nothing open, as 01 does.
4. **The strip collapse chevron is missing**, and the strip holds counts rather than money. The counts are legitimate. **Fix:** add the chevron or accept it.

## 8. #/insights (`mercury/25` + 21): CLOSE
The token work is right: title row with chip, the 378/301 figure columns, the 422 trends column with ↗/✳ marks, the dot-grid chart with gradient bars and line, and the r13 lower cards with 21's contents. The top of the page and the balance between the columns differ visibly.

Differences, ranked:
1. **The trends column runs about 1,030 CSS against a 300 CSS chart.** That leaves a blank area about 640×700 CSS to the right of the trends (visible in `insights-lower.png`, left half). 25 has three trends whose height matches the chart's, followed by the disclaimer and then the cards. **Fix:** show three trends (the unreviewed top three) at 25's height, and put the remainder behind a "View all 7 ›" link in the disclaimer slot. Alternatively make the chart column `position: sticky` so it stays beside the list.
2. **The 25 toolbar row is missing.** 25 has "Saved views ⌄ | Filters · Mar 14–Today ⌄ · All Cashflow ⌄" plus "Compare to ⌄" and a settings icon, 32 tall at y≈134 (display). It also has the "Month ⌄" select and the four-icon chart-type switch right of the figures. V4 has none of these, so the brush, figures and trends sit about 65 CSS high and the right of the figure row is empty. **Fix:** add the row with Reclaim-real controls: a vendor chip ("Sierra Coffee Supply ⌄", which picks whose reading is shown), a date chip ("Jan 1 – Nov 27 ⌄"), and the Month ⌄ select. If the chart-type switch would be inert, render it in its disabled state rather than leaving the gap.
3. **The brush selection spans the whole width.** In 25 the indigo box covers only part of the timeline (Mar–Jul, about 330 CSS), with faded months either side, and the label pill sits on the box's left edge. V4's box runs about 655 CSS (Jan–Nov), so it reads as a bordered strip. **Fix:** show 25's look by drawing the timeline from the previous year (Jun 2025 …), so the selected Jan–Nov box covers about half the width with faded months before it.
4. **Links under every trend** ("Open finding  Mark reviewed" in blue). 25's trends end in prose with grey record chips and no links. **Fix:** show those two actions on hover or focus only (Mercury's row-action pattern), or as a single grey "⋯".
5. **Extra caption above the chart** ("Paid to Sierra Coffee Supply each month, 2026"). 25 has none. The chart is also about 37 CSS narrower on the right (it ends at x≈1227 vs 1260 display). **Fix:** move the caption into the label of the brush or vendor chip, and run the chart to the 24 gutter.

---
Not checked: dark mode; the 1440×900 @1.333 variants; the palette, toast and Ask panel (other reviewers); keyboard paths beyond J and Esc.
