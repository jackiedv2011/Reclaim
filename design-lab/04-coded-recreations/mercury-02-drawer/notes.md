# mercury-02-drawer: notes

Internal exercise only (never publish). Reference: `01-reference-library/mercury/02-transactions-detail-drawer.jpg` (1920×1320, Mercury new shell, transaction drawer floating over the Transactions table).

## Scale and viewport
- `ref.png` = reference rows 0–1199 (M: Mobbin band starts at y 1200). `regions.json` is the Phase 3 file unchanged.
- **Scale 1.2698, viewport 1512×945**:
  `node tools/shoot.mjs 04-coded-recreations/mercury-02-drawer/index.html 04-coded-recreations/mercury-02-drawer/render.png 1512 945 1.2698413`
- Compare: `py -3 tools/compare.py 04-coded-recreations/mercury-02-drawer/ref.png 04-coded-recreations/mercury-02-drawer/render.png 05-fidelity-validation/comparisons/mercury-02-drawer 04-coded-recreations/mercury-02-drawer/regions.json`.
- Scale test: see `../mercury-01-table/notes.md` (one table covers both references). For this screen: row pitch 63.5 img over 10 rows = **50.0**, sidebar 274 img = **216**, top band to its hairline 81 = **64**, drawer edge lines 1410 → 1910 = **394**, inset 9 img = **7**, drawer content inset 32 = 24 + 1 border, field width 434 = **342** = 394 − 2 − 2×25. All whole at 1.2698; at 1.333 they are 47.6 / 205.5 / 60.8 / 375 / 6.75 / 24 / 325.5. The studies' "374 drawer, 8 inset" are 1.333 readings of the same edges.
- The earlier 1.333 traced build lives outside the recreation, in `05-fidelity-validation/comparisons/mercury-02-drawer-traced/traced-index.html` (+ `traced-render.png`).
- Renders since the Phase 5 fix round use `tools/shoot.mjs` with `--disable-lcd-text` (greyscale text like the references).

## Font substitution
DM Sans 400/500 (static, opsz 14), self-hosted, chosen on reference 01 with `tools/fontfit.py` (20 faces; see 01 notes). Re-fitted here (`font-samples.json`): nav and chips 14.1 at 1.333 = 14.8 → 15 at 1.2698 (rms 0.4–0.6%), cells 15, header 12, drawer title/step/file 15, field labels 12, help 12, footer 13. Same tabular emulation (no `tnum` in DM Sans): 0.62 em digit boxes, 0.58 em in the drawer amount and strip figures. The new-shell title does not fit one size (width says 25, cap height says 28). At 400/25 its ink was 20% light (sum 257k vs 321k over the word). Phase 5 fix: tried 500/25 (ink 299k, x 306–494), 500/26/−.01em (325k, 306–498), **500/26/−.03em (324k = +1%, x 306–491 vs ref 305–492)**; the last is kept (`--fw-title 500`, `--fs-title 26`, `--tr-title −.03em`). Caps stay ~3 img px short (DM Sans proportions).

## Table reuse
The table is mercury-01-table's: same `--row 50`, `--head-row 41`, `--cols` track list, cell classes and tabular boxes. Only the shell differs (sidebar 216 vs 220; every column moves by the same −5 img px in the reference, which the 4 px narrower sidebar gives). New here: selected-row fill, "10 Transactions ‹ ›" footer, 64 px top band with search, and the drawer.

## Tokens (`:root` in index.html) with evidence
Type (shared with 01 unless listed)
- `--fs-body 15/20`, `--fs-label 14/20`, `--fs-fig 20/28`, `--fs-meta 12/16`, `--fs-title 25/32`, `--fs-mark 10`, `--cents .73em`, `--cents-raise .36em`, `--tnum .62em`, `--tnum-fig .58em`, `--minus .66em`: see 01.
- `--fs-title 26/32, 500, −.03em` (see font substitution).
- `--fs-amount 28/36`. M: "−$2.55" ink y 232–260, x 1443–1539; cents top-aligned.
- `--fs-step 15/22`. M: timeline step lines y 301 / 330 (pitch 29 img = 22.8).
- `--fs-small 13/20` (timeline meta, footer). M: footer ink 1100–1124.
- `--lh-field-label 18`. M: label "Xero GL Code" cap top 520 → field top 544.

Greys and surfaces
- `--nav-active #f3f4f8` (M: active pill fill), `--selected #f7f7f9` (M: mode of the selected row), `--line-float #ebebeb` (drawer border), `--ink-title #18171d`, `--ink-icon #55565b`, `--ink-muted #6a6a6e`, `--ink-field #727276` (field labels), `--ink-ph #95969a` (placeholders), `--link #4f54ac` (help link ink), `--accent #4c6aee` (blue timeline pin), `--redact #f3f3f5` (the reference's own redaction box). Others as 01.

Spacing
- `--gutter 24` (M: content x 305–307 = 216 + 24 + border), `--side-pad 17` (M: nav icon x 31 → pill x 22 inside 216), `--chip-gap 12` (M: chip edges 481 → 508 incl. lead icon), `--strip-gap 47` (M: strip x 306 / 546 / 678), `--pad 24` (drawer content inset, M: x 1443 − 1411 = 32 img = 24 + 1 border), `--group-gap 26` (M: field group pitch: select bottom 593 → "Notes" label 665 less label height).

Sizes
- `--sidebar-w 216`, `--band 64` (one hairline y 80–81 across sidebar and main), `--row 50`, `--head-row 41`, `--strip-h 76` (rules 238.5 → 334.5), `--foot-row 44`.
- `--nav-item 36`, `--nav-gap 4` (M: cap-top pitch 51 img = 40 CSS; active pill y 213–259 = 36), `--control 32` (chips y 178–217.5), `--well 40` (search 646 × 40: x 304–1124, y 14.5–64.5), `--field 40` (select 544–593), `--circle 40` (eye/bell/avatar 51 img), `--check 18`, `--logo 28`, `--org-mark 28`, `--dot 8` (timeline dot 10 img), `--fab 48`.
- **Drawer:** `--drawer-w 394`, `--drawer-inset 7` (edge lines x 1411/1910, y 90/1190, the same in reference and render), `--drawer-title-w 240` (title wraps before "Card”" like the reference), `--composer-h 139` (M: composer rule at 1013.5 img; at 140 it rendered at 1012, at 139 it renders at 1013–1014).
- `--pager-btn 28`, `--ink-off #bdbdc1`: footer pager. M: chevrons x 445–453 and 482–490 (37 img = 29 CSS pitch), both light grey (min level 192). Each chevron is centred in a 28 px button, 1 px apart; gap from the count to the pager 6. Render: 446–451 and 482–488.
- `--tr-mask 3px`: letter-spacing on the "••" of masked numbers, `.bl`, with `margin-right: calc(-1 * var(--tr-mask))` so only the gap between the bullets grows (shared table fix from Mercury 01: bullet pitch 10–11 img in the reference vs 6 in DM Sans).
- `--cols` identical to 01.

Radii and elevation
- `--r-tag 3`, `--r-key 4` (⌘ K caps), `--r-check 4`, `--r-org 7`, `--r-control 8`, `--r-drawer 12` (colour study 12.4 img at 1.333 → 12), `--r-full`.
- `--shadow-drawer 0 1px 5px rgba(20,20,40,.05)`. M: ≈5 img px ramp left of the drawer edge, peak ≈4%.

## Layout (README step 7)
- `body` grid `var(--sidebar-w) 1fr`; sidebar flex column (org row 64 + border, nav sections, Workflows group); main column flow: `.top` (flex, 64, border-bottom, gap 16) → `.head` (padding 27/24/15, gap 17) → `.strip` → `.thead` + rows (grid on `--cols`) → `.foot` (margin-top 48).
- **Drawer** is the one genuinely floating layer: `position: fixed; top: calc(var(--band) + var(--drawer-inset)); right/bottom: var(--drawer-inset); width: var(--drawer-w)`, then a flex column inside: `.dhead` (padding 20 20 20 24) → `.dbody` with `.sect` blocks separated by `border-top` (the **two full-width section rules**, after the timeline and above the composer, land at img y 481 and 1013–1014 vs ref 481.5 and 1013.5) → `.composer` (`--composer-h` 139, border-top). Timeline steps are a grid `8px 1fr`, gap 17. Field groups are flow with `--group-gap`.
- Other positioned element: the help `.fab` (`position: fixed`, floating). No `top:`/`left:` layout elsewhere, no fractional px outside tokens.
- The table does not reflow under the drawer (rules run to x 1410–1412 under its edge in the reference), so the main column keeps its full width.

## Deviations (deliberate)
- The reference's redactions stay redactions: owner name in the drawer title as blank space (synthetic name in transparent ink keeps the width), a light grey box in the timeline, blank method text in rows 1 and 8.
- Google "G" logo → neutral grey dot in a white circle; Mercury transfer logos → neutral grey ring marks; monograms kept. Icons hand-drawn inline SVG. "receipts@mercury.com" kept as product text.

## Iteration log (SSIM / % pixels off per region)
Traced build (1.3333, absolute positions; archived in `traced/`):
1. First build (table from 01): global 0.882/4.95; sidebar 0.940/3.61, top-band 0.940/2.87, page-title 0.692/19.9, toolbar 0.655/10.9, summary-strip 0.678/14.7, table-header 0.908/3.19, selected-row 0.852/6.74, rows 0.854/7.23, list-footer 0.655/11.1, drawer 0.813/5.91, drawer-header 0.818/6.30, drawer-amount 0.680/13.5, drawer-timeline 0.726/11.7, drawer-fields 0.812/5.37, drawer-composer 0.705/7.38. (`comparisons/mercury-02-drawer-iter1/`)
2. Timeline text 30 img left (CSS override), close × right, amount low and wide, labels low; name-cell flex bug (shared with 01).
3. Title stroke removed, footer, cents, title wrap width, timeline meta, select caret, drop zone.
- Traced final: global 0.897/4.61; sidebar 0.951/3.32, top-band 0.940/2.87, page-title 0.829/14.8, toolbar 0.686/10.4, summary-strip 0.693/14.4, table-header 0.908/3.19, selected-row 0.852/6.77, rows 0.862/7.16, list-footer 0.836/8.61, drawer 0.855/5.01, drawer-header 0.921/4.87, drawer-amount 0.763/11.4, drawer-timeline 0.791/10.1, drawer-fields 0.850/4.95, drawer-composer 0.802/5.81. (`comparisons/mercury-02-drawer-traced/`)

Real layout (1.2698, tokens + grid/flex, fixed drawer):
4. First real-layout render: global 0.877/5.19 (`comparisons/mercury-02-drawer-layout1/`); the amount had a stray negative margin, pushing the drawer body 22 CSS high.
5. Amount margin 15, step gaps, field-group gap 26, composer padding, chip paddings (`.chip.lead` for icon chips), strip padding.
6. Title 27 px −.04em tried (page-title 0.670, worse), reverted.
- Real-layout pre-review: global 0.903/4.70; sidebar 0.948/3.48, top-band 0.916/2.96, page-title 0.677/19.1, toolbar 0.722/10.9, summary-strip 0.640/15.6, table-header 0.917/3.83, selected-row 0.877/6.53, rows 0.877/7.25, list-footer 0.737/10.1, drawer 0.865/4.81, drawer-header 0.914/4.63, drawer-amount 0.776/10.3, drawer-timeline 0.800/9.36, drawer-fields 0.867/4.85, drawer-composer 0.775/5.84. (`comparisons/mercury-02-drawer/`)
- Rendered edges vs reference (img px): sidebar vline 273 (273), band 80 (80–81), drawer edge lines 1411/1910 (1411/1910), drawer top 90 (90), bottom 1190 (1190) (corrected: an earlier version gave 89/1189), composer rule 1013–1014 (1013.5), main rules 237 (238.5), 334 (334.5), 386 (386), rows 449 … 1021 (450 … 1021), section rule 481 (481.5).

7. Phase 5 fixes: footer pager rebuilt (two 28 px buttons, 29 px pitch, both `--ink-off`); title 500/26/−.03em; composer 139 so its rule lands at 1013–1014; traced build moved out. Shared table fixes from Mercury 01 also applied: header text 3 px above centre, `••` letter-spaced. Before/after, both with the greyscale renderer:
   - global 0.9037/4.30 → **0.9056/4.32**; page-title 0.674/17.75 → **0.757/15.73**; list-footer 0.735/8.93 → **0.783/8.10**; drawer-composer 0.775/5.84 → **0.814/5.91**; drawer 0.865/4.81 → **0.877/4.82**; table-header 0.917/3.34 → **0.937/2.82**; selected-row 0.879/5.85 → 0.869/6.04; rows 0.879/6.35 → 0.873/6.50 (digits after the spaced bullets sit ~1 img right); other regions unchanged.
   - The optional amount drop (2 CSS) was not applied: the final report no longer lists it.
8. Round-2 fix shared with 01: `.bl` gets `margin-right: calc(-1 * var(--tr-mask))`. Render minus reference, img px, first bullet to line end: account +4…+6 → **0…+2**, transfer names +3…+4 → **−1…0**; whole account line ends +8…+10 → +4…+6 (the rest is the DM Sans word before, +5/+6). Scores: global 0.9056/4.32 → 0.9051/4.33, rows 0.873/6.50 → 0.868/6.58, selected-row 0.869 → 0.869, others unchanged.
- **Real-layout final:** global **0.905/4.33**; sidebar 0.949/3.08, top-band 0.917/2.71, page-title 0.757/15.7, toolbar 0.722/9.99, summary-strip 0.644/13.6, table-header 0.937/2.82, selected-row 0.869/6.03, rows 0.868/6.58, list-footer 0.783/8.10, drawer 0.877/4.82, drawer-header 0.914/4.63, drawer-amount 0.776/10.3, drawer-timeline 0.800/9.36, drawer-fields 0.867/4.85, drawer-composer 0.814/5.91. (`comparisons/mercury-02-drawer/`)

## Remaining differences and causes
- Toolbar, strip, amount (0.64–0.78) and page title (0.76, now 500/26/−.03em, ink within 1%, caps ~3 img short): boxes and text blocks sit within 1–3 img px, but these regions are mostly glyphs; DM Sans letterforms and figure widths differ (tabular emulation spreads digits evenly; Mercury's `$` and minus are wider; the title cut is narrower and taller). The traced build hid part of this with fractional sizes (title 25.5 px −0.5 tracking scored 0.83).
- Strip 0.64 vs traced 0.69: figure glyph widths (text tops dy 0; right ends +3/+4 img). The footer loss the review traced to the pager component is fixed (0.78).
- Drawer amount 3 img high and 2 img taller (font + top-aligned cents), left as is.
- Timeline: step 1's text ends 15 img short (font widths); the redaction box is an approximation.
- Logos neutral by rule; icons and the AI sparkle on "Google.pdf" hand-drawn.
