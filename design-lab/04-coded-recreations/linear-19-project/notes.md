# linear-19-project: notes

Reference: `01-reference-library/linear/19-project-overview-update-progress.jpg` (1920×1320); `ref.png` = top 1920×1200 (Mobbin band cropped). Regions: `regions.json` (unchanged from `03-targeted-references/regions/`, no shift needed: crop starts at 0,0).

## Scale and viewport

- **M: scale 1.26984 (1920/1512), CSS viewport 1512×945**, not the default E: 1.333. Method: Chromium advance widths of Inter (`tools/chromefit.mjs`) against reference ink widths of 13 strings. At 1.2698 every UI string lands on an integer size within 0.5%: nav "Connect GitHub" 124 img → 97.6 CSS vs Inter 13 px 98.0; "Import issues" 82.7 vs 82.6; "My issues" 61.4 vs 61.8; breadcrumb title 275.6 vs 274.2; "Properties" 63.0 vs 63.3; "In Progress" 69.3 vs 69.6; "Latest update" 83.5 vs 83.8; diff rows at 12 px: "Discovery & Alignment" 128.4 vs 128.2, "Progress since Mar 30" 127.6 vs 127.9, "No priority" 59.9 vs 60.2. At 1.333 the same strings imply 12.3 px and 11.45 px (non-integer). Supporting: diff/milestone row pitch 35.5 img = 28.0 CSS; tab pills 35 img = 27.6 ≈ 28; header 56 img = 44. 1512 is a MacBook 14" default width. Phase 5 should note that other Linear Mobbin shots may also be 1.27, not 1.333.
- **Edge test, 1.2698 vs 1.3333** (coordinator request; CSS px at each scale):

  | Edge (image px) | @1.2698 | @1.3333 |
  |---|---|---|
  | Sidebar width / canvas left edge, 310 | 244.13 | 232.50 |
  | Canvas top inset, 10.5 | 8.27 | 7.88 |
  | Header height (66 − 10.5), 55.5 | 43.71 | 41.63 |
  | Tab pill height, 35.5 | **27.96** | 26.63 |
  | Diff/milestone row pitch (5 rows), 35.25 | **27.76** | 26.44 |
  | Main card width, 1010 | 795.38 | 757.50 |
  | Rail card width, 494 | **389.03** | 370.50 |
  | Rail card gap, 10 | **7.88** | 7.50 |
  | (36) settings column width, 812 | 639.45 | **609.00** |
  | (36) row pitch, 83 | 65.36 | 62.25 |

  At 1.2698, 7 of 10 edges land within 0.3 px of a whole number (28, 28, 8, 8, 389, 44, 244); at 1.3333 only the column width does. Together with the text-width fit, **1.2698 is used**. Values are still ±1 image px (JPEG, anti-aliasing).
- Render: `node tools/shoot.mjs linear-19-project/index.html linear-19-project/render.png 1512 945 1.26984` → 1920×1200, same as ref.png.

## Fonts

Inter variable with optical size axis (`fonts/inter-latin-opsz-normal.woff2`, fontsource, self-hosted), `font-optical-sizing:auto`. No substitution needed (Linear uses Inter / Inter Display).
- UI 13 px / 400 (property values, diff values, milestone and activity names E: 450); diff and activity 12 px; tabs 12 px.
- Prose (description, update body) M: 15 px with E: −0.0035 em tracking (final): ink widths 952 and 849 img = 749.7 and 668.6 CSS vs Inter 15 px 758.0 and 676.1 (−1.1%); cap height 14 img = 11.0 CSS (15 px Inter = 10.9).
- Title M: 23 px, E: 570 weight (final) (cap 21 img = 16.5 CSS → 22.7 px; width 473.7 CSS vs 23 px/550 475.7; darkness 0.433 between 500 and 600).

## Measurements used (image px → CSS at 1.26984)

- M: frame `#f3f3f3`; canvas `#fcfcfc`, x 310–1909, y 10.5–1153.5 → left 244.1, top 8.3, right inset 8, bottom 908.4 (status bar 37 below). Canvas edge 1 px ≈ `#ebebeb`, faint shadow below.
- M: header hairline y 66 → 52 CSS (header 44). Tabs y 76.5–111.5 (28 tall), x 320/424/520/600; selected fill `#f0f0f0`.
- M: sidebar nav ink x 29 (icon) / 54 (text) → 22.8 / 42.5; sub-items 48 / 72 → 37.8 / 56.7; nav pitch 37.25 img = 29.3 CSS.
- M: main card x 351–1360 → 276.4–1071 (796 wide), top 493 → 388.2, border `#e8e8e8`; text inset 16 (x 373 → 293.7). Diff bar x 375, y 735–1088. Diff/milestone pitch 28.
- M: rail cards x 1406–1899 → 1107.2–1495.5 (389 wide), white on `#fcfcfc`, edge `#efefef`; gaps 8; card 2 y 233–791, card 3 y 803–1143. Rail clipped at y ≈ 116 img (scrolled panel).
- Colours (darkest-4% ink, JPEG reads light): title `#101010`, prose `#2d2d2d`, labels `#5e5e5e`, nav `#555555`, On track `#4c9161`, urgent `#eb6d37`, avatar `#674192`, In Progress `#d1b944`.
- These coordinates are kept in the retired `gen.py` / `shell.py` (traced build, now writes `traced.html` only).

## Content substitutions

- Demo email `alexsmith.mobbin@gmail.com` → `jordanmoss.sample@email.co` (26 chars, width 183.5 vs 183.7 CSS at 13 px), avatar letters "JM". Its ink differs from the reference by design.
- Slack logo beside "#new-channel" → neutral grey rounded square of the same size. Project and breadcrumb doc icons → grey document tiles. Team globe icon → plain blue dot. "AS Mobbin" (demo workspace name) kept as placeholder text. All icons are hand-drawn SVG strokes: source sprite `icons/linear.svg`, inlined into index.html by `py -3 tools/inline_icons.py linear-19-project` (file:// pages cannot `<use>` an external sprite).

## Traced build, iteration log (history; superseded by the real-layout rebuild below) (per-region SSIM; `05-fidelity-validation/comparisons/linear-19-project/report-iter1.json`, `report-final.json`)

1. v1 from measurements. Global 0.893 · sidebar 0.956 · header 0.920 · tabs 0.767 · title-block 0.662 · properties 0.833 · latest-update 0.869 · update-diff 0.800 · right-rail 0.829 · progress-chart 0.894 · activity 0.754.
2. Title 23/600 → 570 and no tracking, prose tracking −0.006 → −0.0035 em, description line 2 and Resources/Latest update caps −2 img, body p2/p3 +1/+2 img; synthetic email width-matched (jordanmoss.sample@email.co, 183.5 vs 183.7 CSS). title-block 0.662 → 0.782.
3. Ink colours matched to darkest-4% samples (prose #2d2d2d, values #2b2b2b, nav #555); inactive tabs white with a 1 px bottom shadow and 28 px tall. tabs 0.767 → 0.814, title-block 0.824.
4. Diff values, milestone names and activity names at weight 450 (darker than 400, narrower than 500); thicker diff icons and diamonds. update-diff 0.799 → 0.823.
5. Property values and rail names at 450. properties 0.855 → 0.869.
6. Added the outline tick column left of the card (13 ticks, x 315–325 img). Refactored shell into `shell.py` (output byte-identical after whitespace).
Final: global 0.910 · sidebar 0.957 · header 0.920 · tabs 0.814 · title-block 0.824 · properties 0.869 · latest-update 0.900 · update-diff 0.823 · right-rail 0.822 · progress-chart 0.894 · activity 0.733.

Edge check (final, `tools/bandcmp.py`, image px): every text line in the main column within ±1 vertically and ±1 at the left edge; right ends −2…+1 except the title (+1). Sidebar lines ±1 vertical, right ends −1…−3 (nav text ~1% narrow). Rail lines ±1 vertical, left ±1, right −2…−4 on activity lines. Canvas, header hairline, card and rail-card edges within 1 image px.

### Traced build: remaining differences

- **Activity and email lines** (activity 0.733, lowest region): the synthetic email has different glyphs from the reference email on every activity line, lead line and assignee row; widths match, shapes cannot. Not a layout difference.
- **Tabs and title-block** (0.81–0.82): JPEG ringing around the 23 px title and the pill edges; title descender depth differs by 3 img px (Inter opsz instance vs Linear's Inter Display build). Edges are within 1 px.
- **Icons**: all hand-drawn approximations of Linear's set (strokes, sizes within ±2 img px); the workspace/team globe is a plain blue dot, Slack and doc icons are grey placeholders by rule.
- **Chart**: drawn by eye from the reference; the completed bar in the reference is dashed and the area fill lighter; dot radii slightly larger.
- **Font weight**: Linear evidently uses ~450 for values; 450 is an estimate (E:) from darkness, between the 400 width fit and the 500 darkness.
- **Prose tracking** −0.0035 em is a fit (E:), could equally be 14.8 px; cause unknown.

## Real-layout rebuild (2026-12-03, method step 7)

`index.html` is now hand-written: a `:root` token block, then grid/flex/flow. Positions come out of the layout. `position:absolute` is used only for three floating layers: the help button, the heading outline ("minimap") in the doc gutter and the chart's hover tooltip. There are no fractional px values outside the token block.

### Tokens and evidence (CSS px at 1.2698)

| Token | Value | Evidence |
|---|---|---|
| `--sidebar-w` | 244 | M: canvas left edge 310 img = 244.1 |
| `--inset` | 8 | M: canvas top 10.5 img = 8.3, right gap 8, rail-card gap 10 img = 7.9, rail bottom gap 8 |
| `--statusbar-h` | 37 | M: canvas bottom 1153.5 img = 908.4 → 945 − 908 |
| `--header-h` | 44 | M: hairline 66 img = 52 = 8 + 44; crumbs and sidebar workspace row both centre on 30 |
| `--tabrow-h` / tab pill | 44 / 28 | M: pills 76.5–111.5 img = 60.2–87.8; rail clip at 120.5 img = 95 ≈ 52 + 44 |
| `--rail-w` | 389 | M: rail cards 1406–1899 img = 389.0 |
| `--doc-max` / `--doc-pad` | 796 / 32 | M: update card 351–1360 img = 276.4–1071.4: 32 from the canvas, 796 wide |
| card bleed | card-pad 16 + 1 border | M: title, description and card text all start at 293 (373 img); the card sits 17 to the left of the text column |
| `--row` | 28 | M: diff/milestone pitch 35.25 img = 27.8; tab pills 28; chips 28 |
| `--row-gap` | 1 (nav pitch 29) | M: nav pitch 37.25 img = 29.3 (see findings) |
| `--section-gap` | 18 | M: My issues → Workspace label 46 CSS = 29 + 17; More → Your teams 45 |
| `--icon` / `--icon-gap` | 16 / 6 | M: nav text 42.5 = 20 + 16 + 6; diamond → milestone name 6 |
| `--chip-inner` | 8 | M: icon → label inside property chips, diff values, meta row, status bar (13–14 img gaps) |
| `--chip-pad` / `--chip-gap` | 6 / 4 | M: chip-to-chip ink gap 23 img = 18 = 6 + 4 + 6 + bearings |
| `--label-w` / `--value-x` | 82 / 88 | M: property and diff values both start 88 from the text edge (icon box 381/397 CSS); 82 + chip-pad 6 = 88, and diff label 80 + gap 8 = 88 |
| `--card-head` / `--meta-row` | 40 / 32 | M: "Latest update" centre 409.5 = card top + 20; meta row centre 445.7 |
| `--rail-head` | 36 | M: "Activity" centre 652 = card top + 19.6; "Progress" + 19.4 |
| `--rail-pad` | 14 | M: rail text 1425 img = 1122.2 = card 1107.2 + 1 + 14 |
| radii | canvas 12, card 8, rail card 10, tile 6, pills full | E: canvas from color study (12.9 at 1.333 → ~13); others by eye |
| type | title 23/28/570 · prose 15/24, −0.0035 em · UI 13/16 · small 12 · workspace 14/500 · activity 12/17 | M: width fits in "Fonts" above; prose line pitch 30 img = 23.6; activity line pitch 22 img = 17.3 |
| weights | 400 · 450 values · 500 tabs/headers · 570 title | M: width at 400, darkness above 400 for values (E: 450) |
| greys | frame #f3f3f3, canvas #fcfcfc, cards #fff, fill #f0f0f0; inks #111 / #1c1c1c / #2b2b2b / #2d2d2d / #555 / #5d5d5d / #666 | M: colour samples above (pure neutral, R−B 0) |
| page rhythm | doc-top 30, title 17, desc 7, props 18, res 12, card 18, p 12, para 16, block 16, legend 6, chart 29, seg 28, nav-top 7, team-end 4 | M: whole-px fits of measured gaps; see findings |

### Scores: traced → real layout (per-region SSIM; `report-traced.json` → `report-final.json`)

| Region | Traced | Real layout |
|---|---|---|
| sidebar | 0.957 | 0.940 |
| header | 0.920 | 0.852 |
| tabs | 0.814 | 0.786 |
| title-block | 0.824 | 0.703 |
| properties | 0.869 | 0.824 |
| latest-update | 0.900 | 0.870 |
| update-diff | 0.823 | 0.783 |
| right-rail | 0.822 | 0.769 |
| progress-chart | 0.894 | 0.803 |
| activity | 0.733 | 0.692 |
| global | 0.910 | 0.870 |

Edges after the rebuild (`tools/bandcmp.py`, `tools/segs.py`, image px): main-column lines ±1 at the left edge and −3…+2 vertically; property chips within 1 horizontally; diff and meta rows within 2; header crumbs within 1 except the title (0) and star/dots (±1); sidebar −1…+2 except "Try" section (+1…+3); rail lines −3…+1. The SSIM drop is mostly whole-pixel snapping: the traced build placed text at sub-pixel positions (e.g. 293.7), the layout puts it at 293, which moves every glyph ~0.9 img px and costs SSIM in 8-px windows without changing any edge by more than 1 CSS px.

### Findings: where the system cannot hit the reference

1. **Sidebar pitch is 29.3, not 29.** Rows are 28 (+1 gap) in every other count, but the measured nav pitch is 37.25 img = 29.3 CSS (and the 36 settings sidebar measures 29.0). At 1.333 the same rows would be exactly 28. Either the app nav uses a non-integer row (e.g. 28 + 1.33) or this one region was captured at a different zoom. Kept 29; the error grows to −2.3 CSS by the last item.
2. **The "Your teams" block has extra space below it** (≈ 4 CSS before "Try") that the other sections do not. Kept as `--team-end: 4`.
3. **Vertical rhythm is not on a 4/8 scale.** Measured gaps of 17 (icon → title), 7 (title → description), 18 (description → properties, resources → card), 29 (legend → chart) only fit as whole px close to those values; 16/8/16/32 would move the title block 1–3 CSS. Linear's rhythm here seems to come from line boxes (e.g. a 28 px title line, 24 px prose lines) plus round margins, not from a spacing scale.
4. **Two header heights in the rail**: Progress and Activity cards use a ~36 header, while the main update card uses 40. One token does not fit both.
5. **Paragraph gap 16 vs measured 16.9** and description line pitch 24 vs 23.6: second prose lines land 1–2 img low.
6. **The segmented control is uneven** (Assignees 184 vs Labels 161 CSS, gap 7). An equal-halves grid (used) misses the divider by ~10 CSS; nothing in the system explains unequal halves (probably sized to labels with a min width).
7. **Value column at 88**: property labels (82 + chip padding 6) and diff labels (80 + gap 8) share one value edge at 88 from the text edge, a real alignment in Linear's system that the trace hid.
8. **Inline gaps are two-tier**: 6 between an icon and its label in navigation, 8 inside chips, diff values, meta rows and the status bar.
9. **Scrolled panels are reproducible without numbers**: the rail is scrolled to its end, so `justify-content:flex-end` + `overflow:hidden` gives the exact clip (card 3 bottom 900 = 908 − 8).
10. The heading outline ("minimap") is a floating element whose top (355) has no layout source; kept as a token.

## Phase 5 fix round (2026-12-03)

The harness changed: `tools/shoot.mjs` now runs Chromium with `--disable-lcd-text`, so text is greyscale like the reference. I first re-rendered the unchanged layout build as a baseline (`comparisons/linear-19-project/report-greyscale-before-fixes.json`), then applied the review fixes. The result is in `report-review-fixes.json` and `report.json`. Line offsets were measured with ink bands in image px (ref → render).

| Review fix | Change | Check |
|---|---|---|
| 1. Diamond colour | `svg.diam,.diff .row > svg.diam` grey `#cbcbcb`; `.on` `#e8cf56`. Matching the specificity of `.diff .row > svg.i` (0,3,1) lets the later rule win. This also covers the rail list. | Grey diamond median 201 (ref) vs 203. Yellow median (240,211,103) ref. I used the reviewer's sampled `#e8cf56` rather than `#e0b818`, because the ref median is lighter. |
| 2. Name weight | `.diff .ms span:first-of-type, .mrow .n` at `--fw-medium` 500 and `--ink-1`. The ref's darkest name pixels are 13–30, against 51 with `#333`. | Name widths now match to 1 img (e.g. 421–583 vs 422–584). Ink is −9…−14%, the same as the normal JPEG prose gap (−11%). Setting the % values to 500 as well scored lower, so I left them at 450. |
| 3. Rail rhythm | `--rail-head` 36 → 38 and `.rcard` bottom padding 12 → 10. Both cards keep their height, so the bottom-anchored card tops stay at 233/803. | Progress −1, legend 0/+1, chart top +2, seg 0, who rows 0/+1, activity header 0, entries 0/−1/0/+1/+1. Before the fix, every rail line was −2…−5. |
| 3b. Activity icons | `--act-ic` 14 + `--act-gap` 8 (was 16 + 6). The text start stays at 1453; the icon centre moves −1 CSS (flex centring, so the 16 icon overflows evenly). | Icons are +0…+2 img (were +2…+3). |
| 4. Segmented split | `grid-template-columns: var(--seg-a) var(--seg-b)` = 182px 161px, gap 8 (351 = ref 1424–1870). The labels are `--fs-small` 12: at 13 they ran 7–10% wide. | Assignees text 1503–1577 (ref 1504–1577), Labels 1746–1790 (ref 1745–1790). |
| 5. −6px nudge | Removed. `.diff .ms{gap:var(--icon-gap)}` plus `span + span{margin-left:var(--icon-gap)}` gives 6 after the icon and 12 between the values. | Name x 422 vs ref 421. |
| 6. Header/canvas 1 img high (optional) | **Not done.** The ref top edge sits at about 8.2 CSS. Changing the box-shadow ring to a border would put the top right but move the left edge +1 img and the whole canvas content +1.27 img. | Recorded as a whole-px limit. |

Scores, greyscale harness (before = unchanged layout build re-rendered):

| Region | Before fixes | After fixes |
|---|---|---|
| global | 0.8707 | 0.8786 |
| update-diff | 0.7862 | 0.7874 |
| right-rail | 0.7692 | 0.7950 |
| progress-chart | 0.8030 | 0.8289 |
| activity | 0.6917 | 0.7599 |
| others (sidebar, header, tabs, title-block, properties, latest-update) | unchanged | unchanged (±0.0002) |

What's left in update-diff is not position: every diff line is within 0…+2 img. It is the diamond glyph, which is 19 img wide against 16 in the ref (the sprite path plus a 2.2 stroke), and the Target/Start date icon shapes. I left the sprite alone because the chart's diamonds share it.
