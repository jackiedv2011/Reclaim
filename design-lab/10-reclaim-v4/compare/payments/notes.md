# #/payments and its side panel vs mercury/03-books-transactions-drawer

Evidence: `v4.png` (`#/payments?open=18-4410-2288`, 1512×945 @1.2698, the reference's calibrated scale), `v4-closed.png` (no panel, wide table), `side-by-side.png` (reference left, V4 right, rows 0–1199). Screenshots were taken after builder A's `shell.css` changed to Mercury 24 values (file time 09:47), so the shell in them is the V4 shell, not Mercury 03's.

## What was copied
- **Fonts and tokens:** DM Sans 400/500 (Phase 4's Mercury substitute, self-hosted as `public/fonts/dmsans-*.ttf`), with the mercury-01/02 colour, rule and radius tokens, scoped under `.v4-m` / `.v4-sp` in `src/styles/records.css`.
- **List column:** a title row 31 px below the main top (M: title centre 47 CSS), a grey chip after the title (Mercury's "Feedback", here "QuickBooks · synced 6:00 AM"), the pill split button (Import payments plus caret) and 32 px round buttons. Then the All/Bank tabs (here "All payments" and "In a finding", which drive the `?finding=1` filter) with Mercury's 2 px indigo underline (sampled #5c61c9). Then the dismissible explainer card (12 radius, faint lavender glow, sparkle title, three items behind a left rule), a rule, and the 32 px filter chips (`ChipMenu`, restyled only under `.v4-m`).
- **Ledger:** Mercury 03's bordered table. Header 35, rows 36 (M: 11 rules over 503.5 img = 36.0 CSS). It has column rules, a row number in the first cell, an 18 px checkbox in the header, sort and info icons in the header cells, the selected row fill #edeffc (sampled), a chevron column, and the dashed "Uncategorized" chip, which here holds the finding that uses the payment. Column widths are 34 / 125 / 209 / 139 / 120 / 31, from the measured rules at x 311, 354.5, 513.5, 778.5, 955, 1108 and 1147 img.
- **Panel:** 584 px wide (M: 1178 → 1920 img) on Mercury's vertical gradient (sampled #eeedf2 at the top, pinkish at the middle, #e1e0ee at the bottom), with 32 px round buttons on a 40 px pitch, a separator, and actions on the right. The white card is 512 wide with a 24 inset, 24 below the tool row. Inside it are the uppercase eyebrow with its icon, the amount with a grey chip (the method), two tabs with the indigo underline, the two-column fact grid (256 px first column, matched pitch), the "Line items" bordered table (here "In findings": Finding / Amount / Status), and the bordered metadata card with a header row and info icon (here the QuickBooks record: paid to, import, QuickBooks id with Open).
- Measured offsets on the side-by-side, relative to each layout's own origin: the list's right edge (764 vs 765, half-scale px) and the panel edge (786 vs 785) match. The card top, eyebrow, amount and fact pitch match within 1–2 px. The tab row and "Line items" spacing were adjusted in round 3.

## What could not be copied, and why
- **No band in Mercury 03.** The V4 shell (builder A) has a 63 px band, so the whole page sits 63 px lower, and the panel starts under the band (`top: var(--band)`) instead of at the window top.
- **Reclaim content in Mercury's slots.** The finding takes the "Ledger account" slot. Vendor monograms take the logo slot. Amounts stay positive with a `$`, because Reclaim's figures are not signed and Mercury's "−1.00" convention would change them. Mercury's "Line items" total row is left out (D2: no sums).
- **Mercury's pencil and trash buttons** have no Reclaim action, so the toolbar has two middle buttons (Ask, Copy link) instead of four. The expand button is not shown for a payment, which has no page.
- **Mercury 50's chart:** V3's Payments has no chart, so none was added.
- **No avatar in the title row:** the shell band already carries the avatar.

## Remaining differences (honest)
1. **The vertical offset from the band** (63 px), plus the explainer card. Reclaim's copy is three short items, so the card is a similar height but its line breaks differ. The ledger therefore starts about 50 px lower than the reference's, and two fewer rows show above the fold.
2. **Type is DM Sans, not Mercury's face.** The title is 18/500 by width fit (M: "Transactions" 103 CSS wide, caps 13.4). Mercury's caps are taller, its figures are tabular and its bullets wider. The amount column uses DM Sans's proportional figures, because builder A's shared `Amount` now always splits the cents and I flatten them here.
3. **Panel colours and depth.** The gradient is a three-stop approximation of Mercury's soft radial wash, and the card shadow is lighter than the reference's. The selected-row border that Mercury draws faintly above and below the row is not reproduced.

## Fix round 1 (after the independent review, VERBATIM)
- **Face:** DM Sans → Inter (the shell's `@font-face "Inter"`), so the shell and content use one face. Sizes and tracking are re-fitted with a Chromium canvas ink-width fit of 30 strings from mercury/01 and /03 (the same method as `tools/fontfit.mjs`):
  - body / values / chips 14 +.02em (03 "Origin Financial" 104.0 CSS, implied 14.46 at 0);
  - 03 title 17/500 ("Transactions" 103.2, implied 16.95);
  - tabs and explainer body 13 +.015em;
  - metadata labels 13 −.01em;
  - badge and chip 12;
  - eyebrow 11/500 +.36em ("TRANSACTION" 118.1, caps 7.9 = Inter 11);
  - amount 26/32 −.02em (review: caps 18.1 CSS).
- **Figures:** amounts and ledger dates use Inter's `tnum`. No digit emulation was in my files to drop.
- **Panel:** fixed from `top: 0` over the band (z 40), as in 03. Measured on `side-by-side.png` (half-scale px): tool row 79, card top 113, eyebrow 143, amount 183, tabs 229, first fact 276 and "In findings" 469, all equal to 03.
- **Small items from the review:**
  - the first two filter chips get 03's leading icons (CSS, since `ChipMenu` is shared) and a 1 px divider;
  - the info icon now sits 4 px after "Finding";
  - the metadata header is 500 weight on #f9f9fb;
  - the "In findings" table is boxed on all four sides.
- **Remaining:**
  - The list column still sits 63 px lower than 03's (the band), and about 4 px left (216 vs 220 sidebar).
  - Inter's letterforms are not Mercury's (rounder bowls, different `y`, `g` and figures), although the widths match.
  - The panel gradient is still a three-stop approximation.
