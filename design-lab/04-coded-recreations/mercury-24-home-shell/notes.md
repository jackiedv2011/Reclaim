# mercury-24-home-shell

Reference: `01-reference-library/mercury/24-home-new-shell.jpg` (1920×1320). `ref.png` = top 1920×1200 (Mobbin band at y ≥ 1200 cropped off).

## Scale and viewport
- **Current: 1.2698 (viewport 1512×945, `render.png` 1920×1200).** `node tools/shoot.mjs 04-coded-recreations/mercury-24-home-shell/index.html 04-coded-recreations/mercury-24-home-shell/render.png 1512 945 1.2698413`
- **Scale re-check (after `01-reference-library/SCALES.md`): 1.2698 wins; the 1.3333 test below was wrong.**
  - `tools/scalematch.py` (Mercury 02 sidebar 20,20–260,700 as anchor): 24 matches at **k = 1.000, NCC 0.958** vs 0.239 at k = 1.05. The sidebar is pixel-identical to Mercury 02, which is 1.2698 on its 50.0 CSS row pitch.
  - `tools/autoscale.py`: 13 rules (7 h, 6 v); half-px grid ties (0.119/0.122 at 1.3333 vs 0.120/0.106 at 1.2698), whole-px grid favours 1.2698 (0.153/0.222 vs 0.271/0.274). Inconclusive alone, consistent with 1.2698.
  - Rebuild check: the sidebar re-fits to **216** CSS at 1.2698, the value the independent `mercury-02-drawer` recreation found. Nav pitch 39.9 (36 + 4).
  - Why my `scaletest.py` result was wrong: the spec scored the search box, cards and pills (1 px bordered or shadow-ringed boxes) as fill edges at `n` instead of border centres at `n+0.5`, so 1.3333 won on a mis-specified grid. The "clean values" I quoted at 1.3333 (pitch 38.0, switcher 60) were partly fitted by eye; at 1.2698 they are 39.9 and 63.
- Old (superseded) 1.3333 build: 1440×900; its scores are kept in `05-fidelity-validation/comparisons/mercury-24-home-shell/report-1.3333.json`.
- **Superseded scale test (1.3333 vs 1.2698).** `tools/scaletest.py` (new) measures 21 sub-pixel edges (sidebar edge, switcher rule, search box 4 sides, card edges, lower-card top, divider, pill and nav-pill top/bottom/left/right, Send left, workspace mark) and reports the mean distance to the CSS pixel grid (hairlines at n+0.5, fill edges at n; random = 0.25). Result: **1.3333 → 0.183**, 1.30 → 0.184, 1.2698 → 0.246 (no better than random), 1.25 → 0.237, 1.35 → 0.256. At 1.3333 the shell also lands on clean values (switcher rule 60, nav pitch 38.0, nav pill 34.1, circles 38, content column 922.5 centred); at 1.2698 they become 63.6, 39.9, 35.8, 40.2. **Kept 1.3333 (1440×900).** Spec: scratchpad `sc24.json` (edges listed above). Same test on Mercury 25 (18 edges): 1.3333 → 0.188, 1.2698 → 0.257.
- `regions.json` = `03-targeted-references/regions/24-home-new-shell.json` unchanged (no top crop, so no shift).

## Font
- Mercury's face is proprietary. Fitted with `tools/fontfit.mjs` (new: Chromium canvas ink widths of 19 reference strings, 30 free faces).
- **Inter** chosen (self-hosted `inter.woff2`, variable, from fontsource). Fit: size spread within one style 0.14 px (13 px grey body), 0.29 (nav), 0.50 (14 px mixed); cap-height error −0.15 to −0.27 CSS px; x/cap 0.753 vs reference M: ~0.77 (coarse). Hanken Grotesk had a slightly better cap error but x/cap 0.714 (too low); Instrument Sans 0.708. Inter is also the typography study's pick ("closest width").
- Sizes are the Inter sizes that reproduce the reference ink widths (so they are not Mercury's design sizes): nav 13.75, body 13.8, grey paragraph 12.15, labels 12.4, group label 11.8, axis 11.2, workspace name 13.2, title 24.2.

## Measurements (CSS px, M: from pixels of ref.png ÷ 1.3333 unless E:)
- Sidebar: M: 205 wide incl. 1 px edge at x 204 (`#f0eff1`); fill M: `#fafbfd` (mode). Switcher hairline M: y 60, sidebar only (`#edeef0`); no hairline across main.
- Workspace mark M: 31.5 square at 14.25/14.25, fill `#cbe3f4`, E: radius 8. Name x 54, baseline 34.5.
- Nav: active pill M: x 11.25–193.5, y 84–117.75 (33.75 tall), fill `#f2f3f7`. Row pitch M: 38.0 (50.67 img px over 7 rows). Baselines M: 106.5 + 38n; Workflows group rows from baseline 423.8. Group label M: baseline 384, x 19.5, ink `#707175`. Icons 16 box at x 22.5 (ink 23.2–37.5). Chevrons M: x 171–181.5.
- Search M: x 361.5–939, y 11.25–49.5, border `#eeeeee`. Placeholder x 403.5, baseline 36, `#9c9b9e`. ⌘ K keys M: ink x 894.8–918.8.
- Move Money M: x 954–1123.5, same y; text x 990 `#545fb4`. Circles M: 38 dia at x 1139.5 / 1192.5 / 1245.5, fill `#eff0f4`, avatar `#cce6ea`.
- Content column M: 361.5–1284 (922.5), centred in main (centre 822.75 vs 822.5).
- Title M: x 362.2, baseline 112.5. Name mask M: x 477–534, y 84–120.8, `#f1f2f4`.
- Action pills M: top 140.6, height 30.75; boxes Send 361.5–440.25 (`#5165e5`), Transfer 451–550.5, Deposit 562–656, Request 668–765, Upload Bill 776.6–888, Create Invoice 899–1036.5, fill `#eff0f4`; baselines 161.2. Customize text x 1200.
- Cards M: balance 360.75–811.5 × 193–597; accounts 833–1284.5; lower 633.5–855.5. Border top `#efeef0`, bottom shows a short shadow (`#e5e4e6`). Padding E: 24.
- Balance chart M: flat line at y 345 to x 799 then down to the card edge, line `#8091ec` (AA), fill `#e3e6fb` → `#fbfafe`. Axis labels baseline 582.8, centres 436.5 + 75n.
- Segmented toggle M: 708.75–789 × 213–251.
- Accounts: circle buttons M: 30.25 at 1188.75/213.4; rows baselines 281.2 / 323.2; amounts right edge 1260. Automate band M: top 507.4, gradient `#eeedef` → `#f1e1e0`/`#f2dcdb`; arrow button 31.5 at 1237.5/535.5 (`#e3d6d9`).
- Lower cards: labels baseline 724.5, values 746.2, divider y 766.5 (x 384.5–787.5), Inbox 804, items 826.5, View baseline 816.8 (`#6365b8`).
- Help button M: 48 dia at 1366.5/834.75.

## Tokens at 1.2698 (current)
Converted from the 1.3333 tokens below: each px value became the whole px it lands on (round(v × 1.05)), font sizes rounded with tracking re-fitted to keep Mercury's ink widths (`scratchpad/convert.py`), then re-fitted on measured edges. The `:root` block of `index.html` is the source of truth.
- Type: title 25/34 (.012em), figure **28**/34, body 15/25 (−.021em), name 14 (−.003em), sub 14/21, small 13/21, para lh 20 (label .002em, para −.011em), group 13 (−.027em), axis 12 (−.010em, axis text lh **15**), kbd 9, help 23.
- Shell: sidebar **216** (re-fit; = Mercury 02), band 63, side-pad **12** (re-fit), nav-top 24, nav-h 36, nav-gap 4, nav-pad 10, icon 17, icon-gap 17, mark **33** (re-fit), mark-pad 15, column **969** (re-fit; centred, left edge 379.5 as in the reference), control 40, band-gap 16, Move Money 178.
- Page: title-top 29, actions-top 22, cards-top 23, pill 32, pill-gap 12, pill padding 0 **16** 0 12 (re-fit), Upload icon **8** (re-fit), card gap 23 × 38, card-pad 25, card 424, lower 233, btn 32, account row 44, account rows margin **11** (re-fit), group margin-top **16** (re-fit), help 50 at right 27 / bottom 19.
- Radii: kbd 3, nav 8, input 9, mark 8, card 13, seg 10, seg-in 9 (x.5 values rounded half-to-even).
- Pill edges (mid-height, CSS at 1.2698): ref 379.6–463.0 · 473.3–578.0 · 589.8–689.1 · 700.9–803.2 · 815.1–932.4 · 943.4–1088.3; render 379.6–463.0 · 474.1–578.0 · 589.8–688.3 · 700.1–802.5 · 813.5–930.8 · 942.6–1086.7 (all within 1.6).

## Tokens at 1.3333 (superseded build, method step 7)
All layout comes from these custom properties plus flex/grid; the only positioned layer is the floating help button (fixed, right 26 / bottom 18) and the notification dot inside its circle.

| Token | Value | Evidence |
|---|---|---|
| `--sidebar-w` | 205 (incl. 1 px edge) | M: edge centroid 205.1 (`scaletest`) |
| `--band-h` | 60 (+1 rule) | M: switcher rule centroid 60.55; search centred on 30 |
| `--side-pad` / `--nav-pad` / `--icon-gap` | 12 / 10 / 16 | M: pill x 11.9–192.8; icon ink 23.2; label x 53.8 |
| `--nav-top` | 23 | M: first pill top 83.9 (61 + 23) |
| `--nav-h` / `--nav-gap` | 34 / 4 | M: pill 83.9–118.0; pitch 38.0 over 7 rows |
| group label | margin 16 + row 28 + 4 | M: baseline 384, Workflows rows from 402 |
| `--mark` / `--mark-pad` | 32 / 14 | M: 31.5 square at 14.25 |
| `--column` | 922, centred in main | M: search 361.8–939.0, cards 361–1284.5 (cards drawn with a 1 px outer ring) |
| `--control-h` / `--band-gap` / `--mm-w` | 38 / 15 / 170 | M: search 37.5 tall, circles 38, gaps 15–16, Move Money 169.5 |
| `--title-top` / `--actions-top` / `--cards-top` | 28 / 21 / 22 | M: title baseline 112.5, pill box 141–171.5, card top 193.9 |
| `--pill-h` / `--pill-gap` / pill padding | 30 / 11 / 11 + 16, icon 11 (9 + 1 for small glyphs, 7 + 1 for Upload), gap 8 | M: pill 141–171.5; mid-height extents (`runs.py`, row img 208) ref 361.5–441 · 450.8–550.5 · 561.8–656.2 · 667.5–765 · 776.2–888 · 898.5–1036.5 |
| `--card-gap-x` / `--card-gap-y` | 22 / 36 | M: 811.5 → 833.5; 597 → 633.5 |
| `--card-h` / `--lower-h` / `--card-pad` | 404 / 222 / 24 | M: 193–597, 633.5–855.5; text x 386.2 |
| `--btn` / `--row-acc` / `--help` | 30 / 42 / 48 | M: circle buttons 30.25–30.75; account rows 281→323; help 48 |
| radii | nav 8, input 9, card 12, seg 10/9, pills full | E: from 2× crops; colour study card 9.8–12 |
| type | title 24/32, figure 26/32 w370, body 14/24, sub 13/20, small 12/20 (para 12/19), group 12, axis 11 | Inter sizes rounded to whole px from `fontfit` (13.75→14, 24.2→24, 12.15→12, 11.2→11); tracking tokens (−.01em body, +.02em labels, +.006em paragraph, +.011em axis) restore Mercury's ink widths |
| cents | .66em raised .37em (balance .70em raised .31em) | M: crops of `$1,987.85`, `−$14.15` |
| inks | #0d0d14 / #2b2b31 / #3a393e / #6f6e73 / axis #767577 / placeholder #9c9b9e | M: darkest-3% ink sampling, calibrated against the render |
| surfaces | sidebar #fafbfd, segmented-toggle off half #f5f6f8 (reviewer sample), nav active #f2f3f7, fill #eff0f4, lines #f0eff1 / #edeef0 / #eeeeee / #ebebef / #f0f0f2 | M: mode sampling |

**Findings where the system value was kept over the pixel:** the Accounts card header puts 12 between its two buttons but the lower cards use 8 (measured, both kept); the Bill Pay card's bottom padding is 23 not 24 (kept, so the card ends at 855); the action pills' gaps measure 11.2–11.3 CSS at mid-height except Send → Transfer (9.8); system 11 with the primary pill taking −1 px. **Correction (Phase 5 review):** the earlier claim that gap 10 kept the drift under 1.5 CSS px was wrong; the reviewer measured up to 4.5 CSS px, and my own mid-height measurement after R7 showed 2.3; `--nav-top` 23 and `--actions-top` 21 are odd numbers because Mercury's rule sits below the 60 band.

## Content substitutions
- Mercury account logos (two 26 px circles) → neutral grey ring mark of the same size.
- Masked user name kept as a flat grey box of the same size. "Mobbin", "JL" are Mobbin's placeholder data, kept.

## Iteration log (per-region SSIM / % pixels off >24)
- R1 (traced): sidebar .951/3.33 · switcher .932/4.45 · nav .910/6.07 · top-band .938/2.35 · search .885/3.74 · title .948/6.92 · pills .803/11.04 · balance .924/3.17 · accounts .910/5.75 · lower .951/2.01 (global .949/2.54). First build from measurements.
- R2 (traced): sidebar .956/3.26 · switcher .941/4.20 · nav .917/5.96 · top-band .943/2.21 · search .905/3.41 · title .948/6.92 · pills .909/9.05 · balance .961/2.08 · accounts .924/5.40 · lower .961/1.96 (global .964/2.26). Fixed CSS stroke overriding SVG fill paths (chart outline), +0.75 px baseline offset, pills +1.2, smaller raised cents, balance 26.6/370.
- R3 (traced): sidebar 0.956/3.29 · workspace-switcher 0.941/4.21 · nav-items 0.917/6.02 · top-band 0.943/2.21 · search 0.905/3.41 · page-title 0.948/6.92 · action-pills 0.909/9.05 · balance-card 0.963/2.04 · accounts-card 0.928/5.32 · lower-cards 0.961/1.96 (global 0.965/2.24). Tabular figures for small amounts (Mercury digits are wider than Inter's proportional ones), balance 26.4/370 with 70% cents, label ink darker, active nav 450, sidebar icon stroke 1.4.
- R4 (traced, last traced build; source kept outside the repo, not shipped): sidebar 0.956/3.29 · workspace-switcher 0.940/4.26 · nav-items 0.917/6.02 · top-band 0.943/2.21 · search 0.905/3.41 · page-title 0.948/6.92 · action-pills 0.909/9.05 · balance-card 0.963/2.04 · accounts-card 0.928/5.32 · lower-cards 0.961/1.96 (global 0.965/2.24). Lighter switcher chevron, workspace name 450.
- R5 (real layout, first build from tokens): sidebar .927/3.89 · switcher .934/4.27 · nav .856/7.21 · top-band .913/2.59 · search .862/4.35 · title .919/7.06 · pills .750/11.79 · balance .893/4.20 · accounts .914/5.42 · lower .944/2.05 (global .939/2.75). Flex gaps added 4 px around the group label; raised cents grew the figure's line box.
- R6 (real layout): cents line-height 0, group margins, search padding, pill model 11/11/8/15, card-head gaps 12 vs 8, View −1. sidebar .937/3.69 · switcher .970/3.68 · nav .874/6.91 · pills .851/10.23 · balance .939/2.58 (global .951/2.43).
- R7 (real layout, current): sidebar 0.958/3.25 · switcher 0.970/3.68 · nav 0.916/6.02 · top-band 0.926/2.31 · search 0.909/3.44 · title 0.946/7.06 · pills 0.809/10.68 · balance 0.941/2.53 · accounts 0.914/5.41 · lower 0.948/1.98 (global 0.953/2.37). Text ink boxes: 75 of 79 measured items within 2 image px (1.5 CSS) on every edge; Tasks and Request right ends 4 img px (Inter word width), segmented toggle and Automate arrow 3 img px.

- **R8 (Phase 5 fixes, current):** pill gap 11 (+ primary −1), pill right padding 16, small-icon boxes 10 and Upload 8; Move Money weight 500 with grey chevron (`--ink-chev`); toggle off half `#f5f6f8`, table icon stroke 1.05. Affected regions before → after: action-pills .809/10.68 → **.851/10.03**; top-band .926/2.31 → **.927/2.31**; balance-card .941/2.53 → **.941/2.51**. Global .953/2.37 → **.954/2.35**. Pill edges (mid-height, CSS) ren 361.5–441 · 450.8–551.2 · 561.8–657 · 668.2–765.8 · 777–888.8 · 900–1038.
- **R9 (final, greyscale text):** re-rendered after `tools/shoot.mjs` switched to `--disable-lcd-text`. sidebar 0.959/2.82 · switcher 0.972/3.15 · nav 0.918/5.23 · top-band 0.928/1.98 · search 0.909/2.58 · title 0.945/6.35 · pills 0.856/9.02 · balance 0.941/2.28 · accounts 0.915/4.56 · lower 0.949/1.64 (global 0.955/2.03).

- **R10 (rebuild at 1.2698, greyscale text):** first conversion pass (round ×1.05 only) global .945/2.35; after re-fits above: sidebar 0.956/2.88 · switcher 0.970/2.83 · nav 0.913/5.38 · top-band 0.945/2.36 · search 0.908/3.36 · title 0.934/6.57 · pills 0.911/7.89 · balance 0.948/2.37 · accounts 0.903/5.06 · lower 0.967/1.46 (**global 0.958/2.09**, vs 0.955/2.03 at 1.3333). 73 of 79 text boxes within 2 img px (75 at 1.3333).

## Remaining differences and causes
- **Type texture (nav, title, pills, accounts):** Inter is not Mercury's face; letter shapes differ (rounder bowls, `y`, `g`, figures) even where ink widths match. This is the bulk of the remaining % off in nav-items and page-title.
- **Action pills (SSIM .85 vs .91 traced):** after the Phase 5 fix, mid-height pill edges are within 0.8 CSS px of the reference except Create Invoice (+1.5). R7 drifted up to 2.3 CSS px by my measure and 4.5 by the reviewer's (gap token 10 was wrong, not word widths). Remaining SSIM gap is glyph shape inside the pills.
- **Account logos:** neutral grey ring mark by rule (step 5), not the Mercury logo.
- **Chart drop at the right edge:** hand-drawn path; the end of the line differs by ~1 CSS px.
- **JPEG and Mobbin downsampling:** hairlines in the reference are smeared over 2 image px.
