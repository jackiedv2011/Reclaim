# mercury-01-table: notes

Internal exercise only (never publish). Reference: `01-reference-library/mercury/01-transactions-table-banking-ai-category.jpg` (1920×1325, Mercury old shell, Banking › Transactions).

## Scale and viewport
- `ref.png` = reference rows 0–1199 (M: the Mobbin band starts at y 1205, luminance 242 → 45). No x shift, so `regions.json` is the Phase 3 file unchanged.
- **Scale 1.2698 (1920/1512), viewport 1512×945**:
  `node tools/shoot.mjs 04-coded-recreations/mercury-01-table/index.html 04-coded-recreations/mercury-01-table/render.png 1512 945 1.2698413`
- Compare: `py -3 tools/compare.py 04-coded-recreations/mercury-01-table/ref.png 04-coded-recreations/mercury-01-table/render.png 05-fidelity-validation/comparisons/mercury-01-table 04-coded-recreations/mercury-01-table/regions.json`. Offsets per element: `py -3 tools/bandsdiff.py ref.png render.png x0 y0 x1 y1` (new tool, nearest text-block dx/dy in image px).

### Scale test (1.3333 vs 1.2698)
- First pass (naive: 18 raw edge positions, no border accounting): mean distance to a whole CSS px 0.247 at 1.3333 vs 0.253 at 1.2698, a tie. I first kept 1.3333 on that basis.
- Second pass, border-aware (an edge measured to the outside of a 1 px border, a width measured between rule centres). Image px → CSS at 1.2698 | at 1.3333:

| Edge (refs 01/02) | img px | 1.2698 | 1.3333 |
|---|---|---|---|
| Row pitch, 12 rows (01) / 10 rows (02) | 63.5 | **50.0** / **50.0** | 47.63 |
| Sidebar 01 (219 + 1 border) | 279.5 | **220.1** | 209.6 |
| Sidebar 02 | 274 | **215.8** (216) | 205.5 |
| Header row (rule to rule) | 52 | **41.0** | 39.0 |
| Top band 02 (to the hairline) | 81 | **63.8** (64) | 60.8 |
| Drawer width 02 (edge lines) | 500 | **393.8** (394) | 375.0 |
| Drawer inset (band→top, right, bottom) | 9 / 9 / 10 | 7.1 / 7.1 / 7.9 | 6.75 / 6.75 / 7.5 |
| Category select | 264 × 51 | **207.9 × 40.2** (208 × 40) | 198 × 38.3 |
| Checkbox | 23 | **18.1** | 17.25 |
| Drawer content inset (24 + 1 border) | 32 | **25.2** | 24.0 |
| Drawer field width 02 | 434 | **341.8** = 394 − 2 − 50 | 325.5 |

- **1.2698 wins**: 10 of 11 independent edges land within 0.2 CSS of a whole px, including the two strongest (row pitch over 12 and 10 rows = 50.0 exactly). At 1.3333 only the drawer width and header row are whole. The proof: the whole-px layout below places all 15 horizontal rules of this screen on the reference's rows (±1 img px) with no fractional value. The studies' "~48 CSS row pitch" and "374 px drawer, 8 px inset" are the 1.333 readings of these same edges.
- The earlier 1.333 traced build lives outside the recreation, in `05-fidelity-validation/comparisons/mercury-01-table-traced/traced-index.html` (+ `traced-render.png`), moved there after Phase 5 review.
- Renders since the Phase 5 fix round use `tools/shoot.mjs` with `--disable-lcd-text` (greyscale text like the references); scores before/after that round are both taken with it.

## Font substitution
Mercury's face is proprietary. Candidates ranked with the new `tools/fontfit.py` (one size fitted per style by ink width, then width residual and predicted cap height) on 23 strings in five styles (`font-samples.json`), 20 Google faces.
- **DM Sans (static 400/500, opsz 14), self-hosted in `fonts/`.** Best total 6.9: width rms cell 3.0%, nav 1.0%, header 1.7%, strip label 1.2%; cap height within 0.4 img px in cell, nav, label and title. Runners-up: Instrument Sans 7.1 (caps 2–4% tall), Albert Sans 7.5, Wix Madefor Text 8.2, Inter 9.8, Geist 11.0. At 1.2698 the fitted sizes become whole: 15 / 14 / 12 / 20 / 25 px.
- **Misfit.** DM Sans has **no `tnum`** and a narrow `1` (0.312 em); Mercury's figures are tabular and wide. Emulated: each digit in a fixed box (`--tnum` 0.62 em, `--tnum-fig` 0.58 em for strip figures), minus in `--minus` 0.66 em. This took the amount column's left edges from +9…+17 to +3…+5 img px. Glyph shapes differ (`y`, `g`, `$`, round `.`); Mercury's bullets are smaller and wider spaced; the title cut is narrower with taller caps (27 px with −.04em tracking was tried and scored worse: page-title 0.723 → 0.705).
- **Finding: Mercury's title is heavier and taller than DM Sans 400 at 25 px.** The real-layout build first faked the weight with a 0.3 px text stroke; that was a fractional px outside the token block (Phase 5 integrity fail) and is removed. The title is now plain DM Sans 400/25; its ink is lighter and its caps about 1.6 CSS shorter than the reference. (Mercury 02 sets its title at 500/26/−.03em instead, per its review; 01 keeps 400 as instructed.)

## Tokens (`:root` in index.html) with evidence
Type
- `--fs-body 15/20, −.01em` (cells, nav, chips, search). M: fontfit cell/nav 14.6 at 1.2698 by width; cap height matches 15.
- `--fs-label 14/20` (strip labels, org name, segmented control). M: label fit 13.65; cap top y 253.
- `--fs-fig 20/28` (strip figures). M: ink y 277–302; fit 19.4 by width, 19.1 by cap → 20 with tabular boxes.
- `--fs-meta 12/16` (column headers, tags, bookmarks). M: header ink y 345–358.
- `--fs-title 25/32`. M: title ink y 104–129, x 310–497; fit 25.0 by width.
- `--fs-mark 10` (monograms). E.
- `--cents .73em`, `--cents-raise .36em`. M: cents "00" 11 img vs "1" 15 img, tops aligned (typography study: 73%).
- `--tnum .62em`, `--tnum-fig .58em`, `--minus .66em`. M: Mercury digit advance from the amount column (e.g. "$4,225.00" ink width); E: fitted.
- `--tr-mask 3px` (letter-spacing on the "••" of masked numbers, `.bl`, with `margin-right: calc(-1 * var(--tr-mask))` so only the gap between the bullets grows). M: bullet pitch 10–11 img in the reference vs 6 in DM Sans (account x 1138/1148, method 1424/1434, names 748/759); after the fix 10–11 img.

Greys and surfaces (M: mode or darkest-3% sampling of JPEG ink, then rounded)
- `--canvas #fff`, `--sidebar #fbfcfe` (mode), `--fill #f0f1f5` (Match receipts pill, plus circle), `--nav-active #edeef2` (active pill + segmented track), `--input #fbfcfe` (chips, select, checkbox).
- `--line #ececef` (rule ink #f2f2f2 + #fbfbfb over 2 img rows → 1 px), `--line-input #e6e6e9` (chip border), `--line-check #e3e4e7`.
- Inks: `--ink #1f1e23`, `--ink-title #111116`, `--ink-name #2a292e`, `--ink-2 #4c4c50`, `--ink-nav #46474c`, `--ink-label #504f54` (sampled #56565a), `--ink-fig #3d3c42`, `--ink-head #78777c`, `--ink-icon #6a6b70`, `--ink-muted #67686d`.
- `--green #266149`, `--green-fig #1a5c41` (money in figures, sampled #18583f), `--pink #b04a73` / `--pink-line #ecdfe4` (Failed badge; JPEG of 12 px text, so the sampled pink is an upper bound on lightness), `--redact #c1c1c1` (the reference's own redaction bars in Method).

Spacing
- `--gutter 24`. M: title / chips / strip / header text start x 310–311 = sidebar 220 + 24 (+1).
- `--side-pad 9`. M: seg control x 12–268 inside the 220 sidebar.
- `--chip-gap 8`. M: chip edges 497 → 509 (divider) → 520, 628 → 640, 738 → 749.
- `--strip-gap 47`. M: strip columns x 311 / 551 / 723 less DM Sans column widths. **Finding:** with DM Sans figures (narrower than Mercury's) the measured 47 leaves the 2nd/3rd columns 2–3 img px right; 45 scored better (summary-strip 0.913 vs 0.893) but would be a magic number compensating the font, so the system value is kept.

Sizes
- `--sidebar-w 220` (vline x 278–279, border included), `--top-h 48` (M: search/icons text band y 21–40 centred on 24 CSS; no hairline in this old shell).
- `--row 50` (pitch 63.5 img over 12 rows), `--head-row 41` (rules 326.5 → 378.5; header text sits 3 px above centre, `padding-bottom: 3px`, M: header ink top 345 img, was 347), `--strip-h 75` (rules 231.5 → 326.5, incl. 1 px border; stat columns `padding-top: 13px`, M: label ink top 254 img, was 252).
- `--nav-item 30`, `--nav-gap 6` (M: cap-top pitch 45.5 img = 36 CSS; active pill y 344–382 = 30 CSS), `--bm-gap 8`.
- `--control 32` (chips y 166–207 = 32 CSS; Match receipts pill 96–137), `--select-h 40`, `--select-w 208` (select 1513–1776 × 384–435).
- `--check 18`, `--logo 28` (circle 37 img = 29 incl. antialias → 28), `--avatar 32`, `--org-mark 24`, `--fab 56` (E: terminal FAB).
- `--cols: 21 18 20 94 28 18 298 80 34 175 186 208 1fr` = inset, checkbox, gap, date, logo, gap, name, amount, gap, account, method, category, attachment. M: column starts (img) checkbox 306, date 354, logo 474, name 531.5, **amount right edge 1012 = header "Amount" right edge**, account 1055, method 1277, select 1513, plus 1823–1863. Each track is the whole-px difference of consecutive starts ÷ 1.2698; the amount column right-aligns its cell and header text in the same track, so both sit on the same edge by construction.

Radii
- `--r-tag 3`, `--r-check 4` (M: checkbox corners), `--r-org 6`, `--r-control 8` (chips, select, seg control), `--r-full`.

## Layout (README step 7)
- `body`: grid `var(--sidebar-w) 1fr`. Sidebar: flex column (org row → segmented control → nav sections with border-bottom → bookmarks, two-line items). Main: flow of `.top` (flex) → `.head` (title row + toolbar, flex, padding 27/24/19, gap 24) → `.strip` (flex columns) → `.thead` and `.row` (grid on `--cols`, 50 high, border-bottom).
- Positioned elements: `.fab` (`position: fixed`, the floating terminal button) and the bell's unread `.dot` (absolute badge inside a relative icon button). No `top:`/`left:` layout.
- **Correction:** an earlier version of these notes claimed "0 matches for `\d\.\dpx`". That pattern cannot match a leading-dot value, and the title had `-webkit-text-stroke: .3px`. The stroke is removed; the check is now `grep -E "(^|[^0-9])\.[0-9]+px|[0-9]\.[0-9]+px"` over everything outside `:root`: 0 matches. The only negative margin is `.navs { margin: 0 calc(-1 * var(--side-pad)) }`, which lets the section dividers run full width across the sidebar padding.
- The strip chevron (`.more`) is centred on the strip by `align-self: center` (no offset margin): the strip has no top padding and the stat columns carry `padding-top: 13px`.
- `.main` clips its overflow (`overflow: hidden`, children `flex: none`): the 13th row ends at 949 CSS, below the 945 window, as the table scrolls in the product. Before this, the main column's 949 px content stretched the body grid row, so the sidebar also measured 949 (the review read this as a bookmark overflow; the bookmark stack itself ends at 727).
- Odd paddings (27/19 in `.head`, 11 strip top padding) are measured distances between whole-px edges, kept as they are.
- Rows are generated in JS from an array (`R`); `num()` wraps digits in the tabular boxes.

## Deviations (deliberate)
- Apple logos → dark `#414141` circles with a neutral light dot; Mercury transfer logos → neutral grey concentric-ring marks of the same 28 px; monograms kept (letters only). Demo text kept. Icons are hand-drawn inline SVG symbols.
- Method-column grey bars are the reference's own redaction.

## Iteration log (SSIM / % pixels off per region)
Traced build (1.3333, absolute positions; archived in `traced/`):
1. First build: global 0.866/4.58; sidebar 0.918/4.71, top-band 0.950/3.10, page-title 0.607/19.5, toolbar 0.835/5.08, summary-strip 0.888/5.30, table-header 0.921/3.37, first-rows 0.819/4.82, logo-and-name 0.788/8.03, amount 0.798/7.35, ai-category-chip 0.763/5.20, failed-badges 0.651/10.4. (`comparisons/mercury-01-table-iter1/`)
2. Tabular-digit boxes, account/method 14 px, strip 19 px, rows +0.75.
3. Chevrons, date tracking, bullets, title stroke, Failed weight.
4. Tabular boxes on account/method tried and reverted.
5. Missing header-bottom rule added; name cell flex bug fixed (digits were flex items).
- Traced final: global 0.904/4.27; sidebar 0.928/4.52, top-band 0.933/3.39, page-title 0.790/15.4, toolbar 0.834/5.05, summary-strip 0.923/4.61, table-header 0.927/3.37, first-rows 0.899/4.31, logo-and-name 0.868/7.03, amount 0.841/6.82, ai-chip 0.836/4.98, failed-badges 0.793/9.54. (`comparisons/mercury-01-table-traced/`)

Real layout (1.2698, tokens + grid/flex):
6. First real-layout render: global 0.904/4.58. All 15 rules on the reference rows (±1 img px) from whole-px tokens alone.
7. bandsdiff pass: head padding, strip top padding, chip paddings, Export all padding, category select inset, attachment column; global 0.911/4.50.
8. Title 27 px −.04em tried (page-title 0.705, worse), reverted to 25 px.
9. `--strip-gap` 45 → measured 47 (summary-strip 0.913 → 0.893, kept; see tokens).
- Real-layout pre-review: global 0.910/4.52; sidebar 0.924/4.79, top-band 0.944/3.13, page-title 0.723/17.6, toolbar 0.869/5.14, summary-strip 0.893/5.28, table-header 0.911/4.07, first-rows 0.889/4.67, logo-and-name 0.871/7.22, amount 0.875/6.74, ai-category-chip 0.792/5.30, failed-badges 0.740/9.03. (`comparisons/mercury-01-table/`)
10. Phase 5 fixes: title stroke removed; header text up 3 px in its row; strip label padding 13; `••` letter-spaced; sidebar/main height clipped to 945; chevron centred without a negative margin; traced build moved out. Before/after, both with the greyscale renderer:
   - global 0.9105/4.05 → **0.9087/4.09**; page-title 0.721/16.65 → 0.714/15.43 (stroke removed); table-header 0.911/3.54 → **0.926/3.16**; summary-strip 0.894/4.74 → 0.894/4.86; first-rows 0.890/4.25 → 0.886/4.36; logo-and-name 0.874/6.37 → 0.874/6.37; sidebar 0.923/4.19 → 0.922/4.21; other regions unchanged.
11. Round-2 review: `.bl` letter-spacing also followed the second bullet, pushing the digits 3–4 img right. Added `margin-right: calc(-1 * var(--tr-mask))`. Render minus reference, img px (from the first bullet to the line end, which isolates the bullets from the word before): account +2…+6 → **−2…+2**; method line ends +4…+5 → **0…+2**; transfer names +2…+8 → **−2…+4** (the +4 is "••7127", tabular digit boxes). Whole account line ends are now +2…+6 img, all of it the word before ("Checking"/"Savings" end +5/+6 img in DM Sans); transfer-name line ends moved from −1…+4 to −5…0, since the overshoot had been hiding DM Sans's narrower "From/To Mercury …" words. Scores: global 0.9087/4.09 → **0.9103/4.04**, first-rows 0.886/4.36 → **0.892/4.20**, sidebar 0.922 → 0.922, others unchanged.
- **Real-layout final:** global **0.910/4.04**; sidebar 0.922/4.21, top-band 0.943/2.83, page-title 0.714/15.4, toolbar 0.870/4.64, summary-strip 0.894/4.86, table-header 0.926/3.16, first-rows 0.892/4.20, logo-and-name 0.874/6.37, amount 0.877/6.11, ai-category-chip 0.795/5.01, failed-badges 0.743/8.64. (`comparisons/mercury-01-table/`)

## Remaining differences and causes
- Glyph shapes and word widths (±1–5 img px): DM Sans vs Mercury's face; worst in figures (tabular emulation spaces digits evenly) and the title (page-title 0.71: Mercury's title is heavier, narrower and taller-capped than DM Sans 400/25; no stroke or fractional size is used to hide it).
- Masked numbers: bullet pitch and the bullet-to-digit gap match within 2 img px; whole line ends differ by the width of the word before (DM Sans "Checking"/"Savings" +5/+6 img, "From/To Mercury …" −2…−3 img).
- AI chip and Failed badges lower than traced (0.79 vs 0.84, 0.74 vs 0.79): the traced build placed these at fractional offsets; the real build keeps the whole-px select/badge sizes, so text inside sits up to 1 img px off. Pink badge ink is from JPEG'd 12 px text.
- Summary strip: measured 47 px column gap with narrower DM Sans figures (above).
- Logos (neutral by rule) and icons (hand-drawn) differ inside their boxes.
