# mercury-25-insights

Reference: `01-reference-library/mercury/25-insights-cashflow-ai-trends.jpg` (1920×1325). `ref.png` = top 1920×1205 (Mobbin band from y 1205 cropped off; cropped with Pillow because ffmpeg rounds odd heights down to 1204).

## Scale and viewport
- **Current: 1.2698 → viewport 1512×949** (1205 ÷ 1.2698 = 949.0), render 1920×1205. `node tools/shoot.mjs 04-coded-recreations/mercury-25-insights/index.html 04-coded-recreations/mercury-25-insights/render.png 1512 949 1.2698413`
- **Scale re-check (after `01-reference-library/SCALES.md`): 1.2698 wins; the 1.3333 test below was wrong.**
  - `tools/autoscale.py`: 10 rules (9 h, 1 v): **1.2698 → 0.053 / 0.084** (abs / pair, half-px grid) vs 1.3333 → 0.120 / 0.137 (random 0.125). The 0.05 level is what the true-scale control scores.
  - `tools/scalematch.py` against Mercury 01's sidebar: the default ±14 px search misses (nav shifted, no Banking/Books toggle). With a ±90 px search: **k = 1.000, NCC 0.966** (box 20,150–260,600; shift 66 px), 0.769 and 0.724 on two lower boxes, vs 0.38 / 0.31 / 0.42 at k = 1.05. Identical geometry to Mercury 01, which is 1.2698.
  - Rebuild check: the sidebar re-fits to **220** CSS (border centre 219.5), the value the independent `mercury-01-table` recreation found; the toolbar's left border lands on 244.
  - Why my `scaletest.py` result was wrong: same spec error as on 24 (bordered toolbar buttons, cards and menu scored as fill edges at `n`).
- Old (superseded) 1.3333 build: 1440×904; scores kept in `05-fidelity-validation/comparisons/mercury-25-insights/report-1.3333.json`.
- **Superseded scale test** (`tools/scaletest.py`, 18 sub-pixel edges: sidebar edge, both sidebar rules, brush rule, section rule, toolbar top/bottom, four toolbar button left edges, both lower-card left edges and top, bookmark pill top/bottom, menu left and bottom): mean distance to the CSS grid **1.3333 → 0.188**, 1.30 → 0.212, **1.2698 → 0.257** (random = 0.25), 1.25 → 0.271. Kept 1.3333. Same result on Mercury 24 (0.183 vs 0.246).
- `regions.json` = `03-targeted-references/regions/25-insights-cashflow-ai-trends.json` unchanged.

## Font
Inter (self-hosted `inter.woff2`), the same stand-in and fit as `mercury-24-home-shell/notes.md` (`tools/fontfit.mjs`). Inter sizes fitted to this screen's ink widths: nav 13.4–13.9, search 13.7, title 23.2, trend body 13.8–13.9 (three long lines agree within 0.1), disclaimer 11.3, tick labels 11.5–12.2, lower card titles 21.0. Rounded to whole px in the tokens with tracking corrections.

## Shell reuse
This capture is Mercury's **older shell** (no 60 px top band, 209 px sidebar, plain rows with no pill, bookmarks group), so the 24 shell geometry could not be reused as is. Reused from 24: the font, the type/ink/surface/control tokens (body 14/24, small 12, fill `#eff0f4`, sidebar `#fafbfd`, sidebar edge `#f0eff1`, rule `#edeef0`, control radius 8, card radius 12, raised-figure handling) and the flex row/icon conventions. Re-measured: sidebar width, row height, top row, page padding.

## Tokens at 1.2698 (current)
Converted from the 1.3333 tokens below: each px value became the whole px it lands on (round(v × 1.05), half-to-even), font sizes rounded with tracking re-fitted to keep the ink widths (`scratchpad/convert.py`), then re-fitted on measured edges. Chart and timeline SVGs keep their data coordinates and scale through `width`/`height` (1293 × 47 and 820 × 462, `preserveAspectRatio="none"`); `--fs-tick` stays 12 because it sits inside those scaled SVGs (effective 12.6). The `:root` block of `index.html` is the source of truth.
- Type: title 24/32, figure 29/38, figure-2 21/29, body 15/25 (−.021em), reading 15/24 (−.016em), head 15 (−.023em), name 14 (−.014em), small 13 (−.027em), chip 13 (−.046em), tick 12 (in SVG), note 12 (−.006em), card title 22/29.
- Shell: sidebar **220** (re-fit; = Mercury 01), side-pad 8, ws 48, mark 24, row 36, row-pad **8** (re-fit), icon 15, icon-gap 9, bookmark 32 / gap 6, top 48, icon button 36, avatar 32, second nav group padding-top **9** (re-fit).
- Page: padding **24** left (re-fit: toolbar left border on 244) / **25** right (re-fit: avatar edge), title-top 28, toolbar-top 35, brush-top 23, brush 47, control 32, control gap 8, widths saved 148 · filters 86 · date 141 · cash **133** (re-fit) · compare 148, separator margin **0** (re-fit), round button 32, fig-top 29, fig-indent **23** (re-fit), fig columns 378 / 301, reading column 422, reading-top **35** (re-fit) with chart margin-top **−2** (keeps the chart where it was), item gap 24, section gap 25, card gap 17, card pad 25, FAB 57 at 34, note margin-bottom **5** (re-fit), menu offset **3** (re-fit).
- Toolbar border centres (CSS at 1.2698): ref 244.5 / 391.8 · vsep 401.2 · 409.9 / 494.9 · 504.0 / 644.6 · 653.2 / 784.7; render 244.5 / 391.8 · 400.4 · — / 494.2 · 503.6 / 643.8 · 652.4 / ~784 (all within 0.8).

## Tokens at 1.3333 (superseded; all layout from these + flex/grid; positioned layers: popover menu, command FAB, notification dot)
| Token | Value | Evidence (M: ÷1.3333) |
|---|---|---|
| `--sidebar-w` / `--side-pad` | 209 / 8 | M: edge at img 278 (208.5); bookmark pill 7.9–200.5 |
| `--ws-h` / `--mark` | 46 / 23 | M: mark 10–33 × 11.25–34.5, centre 22.9 |
| `--row-h` / `--row-pad` / `--icon` / `--icon-gap` | 34 / 7 / 14 / 9 | M: cap-top pitch 34.3 over 7 rows; icon ink 15–27.8; text 39.0 |
| group padding | 5 top (10 after a rule), 9 bottom + 1 rule | M: rules at 162 and 454.5 |
| `--bm-h` / `--bm-gap` | 30 / 6 | M: pill 500.9–531.4; row centres 516 / 552 / 588 |
| `--top-h` / `--icon-btn` / `--avatar-d` | 46 / 34 / 30 | M: avatar 30.5 centred on 23; icon centres 34.5–37 apart |
| page padding | 24 left / 23 right | M: title 233.2; Export, avatar, menu end 1416.75–1417.5 |
| `--title-top` / `--round-btn` | 27 / 30 | M: bookmark circle 72.75–102.75 |
| `--toolbar-top` / `--ctl-h` / `--ctl-gap` / `--ctl-r` | 33 / 30 / 9 / 8 | M: buttons 136.4–166.4; gaps 9.75 |
| `--brush-top` / `--brush-h` | 22 / 45 + rule | M: brush 188.6–233.25, rule 233 |
| `--fig-top` / `--fig-indent` / `--fig-col-1` / `--fig-col-2` | 28 / 21 / 360 / 287 | M: labels at x 254.2 / 614.4 / 901.6; Net label baseline 275.6 |
| `--reading-col` / `--mark-col` / `--reading-top` | 402 / 20 / 31 | M: y labels at 635.6; headings x 254.2, icons 232.5 |
| reading type | 14 / 23 w380, headings 14 w500, `--item-gap` 23 | M: line pitch 22.9; item pitch 114.5 = 5 lines |
| `--section-gap` / `--card-gap` / `--card-pad` | 24 / 16 / 24 | M: rule 819, cards 843, 233–817 and 833–1417 |
| `--fab` / `--fab-inset` | 54 / 32 | M: 1353.75–1407.75 × 817.5–871.5 |
| `--menu-r` / menu | 12, 173 wide, rows 38 | M: 1245–1417.5 × 170.25–255.5, border `#e5e5e7` |
| chart | dot grid 13.32 × 14.59 from (693.75, 385.5); darker every 6th row; zero 560.6; bars 45 wide at 103.5 pitch | M: 55 dot columns 925–1884 img, 25 rows 514–981 img |

The two charts (timeline brush, cash-flow chart) are SVG with data coordinates measured from the reference (month centres, bar tops and bottoms, line points); that is data, not layout, and is the one place with fractional coordinates.

**Findings (system value kept over pixel):** the active sub-item "Insights" sits 2.6 px higher in its row than the other rows (kept as `padding-bottom: 6px` on that row); Net cashflow, Money in and Money out are bottom-aligned with a larger Net figure, so their labels do not share a baseline; the three figure columns are 360 / 287 wide (no shared unit found); the toolbar gaps measure 9.75 (9 kept).

## Content substitutions
- Masked values ("$•••", "$•K") kept as masked bullets, since the reference shows them that way. "Uphold" and "Amazon" are text, not logos, and are kept. "Mobbin Pte Ltd", "CL", "Checking ••2502" are Mobbin placeholders.

## Iteration log (per-region SSIM / % pixels off >24)
- R1 (traced, absolute positioning; source kept outside the repo): sidebar .941/3.94 · title .728/13.73 · toolbar .828/5.16 · brush .900/7.21 · figures .879/5.73 · trends .683/16.0 · chart .961/1.21 · disclaimer .634/18.7 · menu .831/9.04 (global .924/3.71).
- R2 (real layout, first): global .772/6.85; the main column's flex items shrank to fit 904 px (fixed with `flex: none`), and the CSS `stroke` on `svg` outlined every chart shape.
- R3: global .887/4.26 after those two fixes.
- R4: bookmark icon gap, menu padding 4, figure alignment, chip padding, reading top 31, heading tracking. global .908/3.96.
- R5: masked bullets at .72em with .25em tracking (Mercury's mask dots are small), `$` kept full size, line-height 0 on inline chips and masks so they do not grow the line box, reading weight 380.
- **R6 (current, real layout):** sidebar 0.931/4.18 · page-title 0.716/12.9 · toolbar 0.740/6.25 · timeline-brush 0.872/8.08 · figures 0.873/5.72 · trend-sentences 0.715/15.49 · chart 0.927/1.65 · disclaimer 0.684/16.89 · settings-menu 0.833/9.53 (global 0.911/3.88). Text ink boxes: 53 of 76 measured items within 2 image px (1.5 CSS) on every edge; the other 23 are within 3–7 image px (mostly line ends of masked-value lines, the masked figures, the toolbar control edges and the brush label).

- **R7 (Phase 5 fixes, final, greyscale text via the updated `shoot.mjs`):**
  - Dot grid: dots r 0.72 → 1.35 (`#cdcdd3`), grid-line dots r 0.8 → 1.35 (`#bdbdc4`). Ink Σ(255−L) in three empty 80×80 img patches (940/880, 1180/880, 1700/520): ref 2628 / 2168 / 2597, before 424 / 333 / 421, after 2448 / 1959 / 2449 (−7 to −10%). The reviewer's own patches read ref 4072 / 2197 / 2361; not re-measured on those.
  - Toolbar widths as whole-px tokens fitted to border centroids at mid-height: `--ctl-w-saved` 141, `-filters` 82, `-date` 134, `-cash` 125, `-compare` 141, `--ctl-gap` 8 (was 9; measured 7.6–7.9), separator −1 right margin, settings button +1. Border centroids (CSS) ref 232.9 / 373.3 · 390.5 / 471.3 · 480.2 / 613.8 · 622.4 / 747.1 · 1237.1 / 1376.6; now 233.5 / 373.5 · 390.5 / 471.5 · 480.5 / 613.5 · 622.5 / 746.5 · 1237.5 / 1377.4, all within 0.8. The settings button's left centroid reads 1.7 off, but its fill skews the centroid there; its right edge is within 0.4.
  - Masked figures: `$` in its own element at `--fw-currency` 500; Money in/out dots at `--dot-size` .78em, `--dot-track` .37em, raised .2em (ink boxes now 820–925 / 1203–1269 img vs ref 820–924 / 1204–1269). The Net value keeps full-size dots.
  - Before (R6, LCD text) → after: toolbar .740/6.25 → **.800/4.93**; figures .873/5.72 → **.889/4.54**; chart .927/1.65 → **.917/1.81** (larger dots trade SSIM for matching ink). All regions now: sidebar 0.932/3.69 · page-title 0.723/11.91 · toolbar 0.800/4.93 · timeline-brush 0.874/7.12 · figures 0.889/4.54 · trend-sentences 0.715/13.59 · chart 0.917/1.81 · disclaimer 0.712/13.93 · settings-menu 0.834/7.97 (global 0.910/3.47).

- **R8 (rebuild at 1.2698, greyscale text):** first conversion pass global .899/3.82; after re-fits: sidebar 0.943/3.53 · page-title 0.709/12.30 · toolbar 0.856/5.14 · timeline-brush 0.875/7.51 · figures 0.889/4.68 · trend-sentences 0.713/14.07 · chart 0.928/1.73 · disclaimer 0.767/12.69 · settings-menu 0.845/7.88 (**global 0.918/3.50**, vs 0.910/3.47 at 1.3333). 54 of 76 text boxes within 2 img px; the misses are mostly reading lines whose ink width differs by 2–7 img px (Inter vs Mercury's face) and the title's taller cap height.

## Remaining differences and causes
- **Trend sentences, title, disclaimer (SSIM .68–.72):** font substitution; Mercury's face is lighter and narrower in the bowls, and these regions are mostly text. Line ends drift 3–7 image px on lines with masked bullets because the bullet glyph and spacing are approximations.
- **Toolbar (.80 vs .83 traced):** control widths are now fitted tokens (edges within 0.8 CSS). The earlier note said the drift was 2–4 image px, but the reviewer measured up to 6. What remains is glyph shape.
- **Chart (.927 vs .961 traced):** bars, dots and line are measured data, but the gradients (bar fill, area under the net line) are approximations of a two-layer fill measured at a few points.
- **Below the fold:** the lower "Money in / Money out" cards are cut at the viewport like the reference; their content is not reconstructed beyond the visible "$".
- JPEG and Mobbin downsampling smear hairlines and the dot grid by 1–2 image px.

**Source (added by orchestrator):** `index.html` is generated from `src.html` (copied from the builder scratchpad); converter is `tools/scale_convert.py`.
