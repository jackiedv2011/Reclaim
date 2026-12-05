# linear-36-settings: notes

Reference: `01-reference-library/linear/36-settings-team-ai-section-danger-zone.jpg` (1920×1320); `ref.png` = top 1920×1200 (Mobbin band cropped). Regions: `regions.json` (unchanged; crop starts at 0,0).

## Scale, viewport, shell

- **M: scale 1.26984, CSS viewport 1512×945** (same capture setup as linear-19; see the edge test and text-width fit in `../linear-19-project/notes.md`). Text widths here confirm it: row title "Discussion summaries" 176 img = 138.6 CSS vs Inter 13 px 137.8; description "Automatically generate summaries…" 343.4 vs 12 px 341.9; "Team hierarchy" 110.3 vs 15 px/500 110.4; "Customer requests" 117.3 vs 13 px 116.8; explanation line 545.0 vs 13 px 544.1; value "Every 4 weeks, 1 week cooldown" 186.6 vs 12 px 187.2; trial pill "Business trial ends" 98.4 vs 11 px/500 (E).
- Render: `node tools/shoot.mjs linear-36-settings/index.html linear-36-settings/render.png 1512 945 1.26984` → 1920×1200.
- **Shell reused**: same shell tokens and CSS as `linear-19-project/index.html` (sidebar 244, inset 8, status bar 37, canvas radius 12, frame `#f3f3f3`, canvas `#fcfcfc`); same canvas edges measured here (x 309/310, y 10, bottom 1153–1154). The traced build imported `../linear-19-project/shell.py`; that generator is retired (writes `traced.html` only).
- Font: Inter opsz variable, self-hosted copy in `fonts/`.

## Measurements used (image px → CSS)

- M: settings column (row groups) x 703–1516 → 553.6–1194 (640 wide incl. border); groups white `#fff` on canvas `#fcfcfc`, border `#f0f0f0` (240–241), radius E: 10, 1–2 px soft shadow below.
- M: row pitch 83 img = 65.4 CSS (rules at y 46, 129; 405.5; 906, 989). Rules are **inset**: x 726–1495 (16 CSS in from the group edge), `#f2f2f2`-ish (244 on 255).
- M: icon tile x 724–765, 41 img = 32 CSS square, fill `#eeeeee`, radius E: 7 img; row title x 781 (13 px / E: 450, `#040404`), description cap +24.5 img below (12 px / 400, `#555555`).
- M: values right-aligned before the chevron (chevron x 1481–1488): "Off" x 1438, "Every 4 weeks…" x 1222, 12 px `#575757`. Danger actions "Leave team..." x 1382, "Retire..." 1427, "Delete..." 1422, 13 px / 450 `#181818`, cap 11 img below the title cap.
- M: section headings x 724, caps AI 281, Team hierarchy 559, Danger zone 782; 15 px / 500. Groups: AI 323–489, Parent team 630–712, Danger 823–1072. Select pill x 1324–1495, y 652–690 (30 CSS), white with 1 px bottom shadow.
- M: settings sidebar text x 57 (icons x 29–46), headings x 28, 13 px, `#474747`; pitch 36.8 img = 29 CSS; selected row "AS Mobbin" fill `#e5e5e5`, x 16–294, y 1058–1093, radius E: 6.

## Content substitutions

- Team names "SLMobbin" / "AS Mobbin" are demo placeholders and kept. No people or emails on this screen. Team globe → blue dot; all icons hand-drawn SVG strokes (inline).

## Traced build, iteration log (history) (per-region SSIM; `05-fidelity-validation/comparisons/linear-36-settings/report-iter1.json`, `report-final.json`)

1. v1 from measurements, shell from linear-19. Global 0.941 · settings-sidebar 0.915 · back-link 0.870 · column 0.888 · row-with-value 0.835 · section-heading-ai 0.941 · ai-group 0.876 · select-row 0.966 · danger-zone 0.854.
2. Values 13 → 12 px (width fit), trial pill 12 → 11 px, descriptions cap +23 → +24.5 img, Team hierarchy +2, Danger zone +1, Back to app −2, sidebar text −0.7 img, sidebar icons enlarged to the reference ink box. row-with-value 0.835 → 0.876, danger-zone 0.854 → 0.889.
3. SLMobbin icon as pink outline tile, lock icon lighter and larger; title ink `#040404`, value ink `#565656`.
Final: global 0.948 · settings-sidebar 0.919 · back-link 0.870 · column 0.905 · row-with-value 0.876 · section-heading-ai 0.941 · ai-group 0.881 · select-row 0.966 · danger-zone 0.889.

Edge check (final, image px): group borders and inset rules within 1 (e.g. rules 129→130, 405→405, 906→905/906, 989→989; group edges x 703 and 1516 exact); row title/description/value/action lines ±1 vertical, left edges ±1, right ends −3…0 (descriptions ~0.7% narrow); sidebar lines ±1.

### Traced build: remaining differences

- **back-link** (0.870): a 120×35 img box holding only "‹ Teams"; anti-aliasing and JPEG ringing dominate such a small region; its text is within 1 px.
- **Icons** are hand-drawn approximations (sidebar set and row tiles), within ±2 img px of the reference ink boxes; this is most of what remains in settings-sidebar and ai-group.
- **Descriptions** ~0.7% narrower than the reference (3 img px over 440): unexplained; the same small shortfall appears on linear-19 nav text.
- Row titles at weight E: 450 (darker than 400, width matches 13 px); not measured beyond darkness.

## Real-layout rebuild (2026-12-03, method step 7)

`index.html` is hand-written: `:root` tokens, then grid/flex/flow. `position:absolute` only for the floating "‹ Teams" back link (it stays put while the settings column scrolls under the canvas top). The canvas is a scroll area shown scrolled to its end (`justify-content:flex-end`, `overflow:hidden`), so the clipped first group comes from content height, not an offset. The column is centred with `margin:0 auto`. One half-pixel value: the 1.5 px pink outline of the SLMobbin team icon.

### Tokens and evidence (CSS px at 1.2698)

| Token | Value | Evidence |
|---|---|---|
| shell | sidebar 244, inset 8, status bar 37, canvas r 12 | M: same canvas edges as linear-19 |
| `--col-w` | 640 | M: groups 703–1516 img = 553.6–1194 = 640.4; centred in the 1260 canvas (244 + 310 = 554) |
| `--page-end` | 64 | M: last group bottom 1072 img = 844.2; canvas bottom 908 → 64 |
| `--section-gap` | 48 | M: group bottom → next heading line top 47.8 CSS (three sections) with a 24 px heading line |
| `--head-gap` | 16 | M: heading/explanation line bottom → group top 15.6 |
| heading | 15 / 24 / 500 | M: "Team hierarchy" 110.3 vs Inter 15/500 110.4 |
| explanation | 13 / 24 | M: width 545.0 vs 544.1; sits directly under the heading line |
| `--group-pad` | 16 | M: tile/title x 724 img = 570.2 = 554 + 16; headings and explanation also at 570 (padded 16 to the row text, not to the group edge) |
| row | padding 14, title 13/20/450, description 12/16, min 62 | M: rule pitch 83 img = 65.4 = 64 + 1; rule → title cap 24 img |
| row rule | 1 px `#f2f2f2`, inset 16 both sides | M: rule x 726–1495 img = 571.7–1177.4 |
| `--tile` / `--tile-gap` | 32 / 12 | M: tile 724–765 img = 32.3; title at 615 = 602.5 + 12 |
| value / chevron | value 12 px `#565656`, gap 12, chevron 16 | M: "Every 4 weeks…" 186.6 vs 12 px 187.2; value end → chevron box 12 |
| select | 30 high, padding 12 / 8, gap 12 | M: pill 652–690 img = 29.9; text inset 12 |
| text button | padding 0 8 inside the row padding | M: "Leave team..." ends 1486 img = 1170 = 1177 − 8 |
| group | `#fff`, 1 px `#f0f0f0`, r 10, 1–2 px shadow | M: border 240–241 on 252 |
| settings sidebar | top 16, item pad 10, icon gap 6, row 28 + 1, section 8, selected `#e5e5e5` r 6 | M: pitch 36.8 img = 29.0; section extra 38.6–39.4 − 29 ≈ 10 (8 used, see findings); text x 57 img = 44.9 = 12 + 10 + 16 + 6 |
| trial pill | 11 / 500, 26 high | M: "Business trial ends" 98.4 vs 11/500 |

### Scores: traced → real layout (per-region SSIM; `report-traced.json` → `report-final.json`)

| Region | Traced | Real layout |
|---|---|---|
| settings-sidebar | 0.919 | 0.870 |
| back-link | 0.870 | 0.787 |
| column | 0.905 | 0.874 |
| row-with-value | 0.876 | 0.767 |
| section-heading-ai | 0.941 | 0.890 |
| ai-group | 0.881 | 0.833 |
| select-row | 0.966 | 0.924 |
| danger-zone | 0.889 | 0.909 |
| global | 0.948 | 0.927 |

Edges after the rebuild (image px): Danger zone and the Parent team group within ±1; group 2 and its rows −2…−3; group 1 −3…−4 (the error accumulates upward because the page is bottom-anchored); headings −1…−3; sidebar −3…0; "Teams" link −2.

### Findings: where the system cannot hit the reference

1. **The single-control row is 62.6, not 62 or 64.** Text rows are 64 (14 + 20 + 16 + 14); the Parent team row with a 30 px select measures 62.6 (82 img incl. borders). Neither `min-height:62` nor content + 16 padding hits it; 62 is used (−0.6).
2. **Accumulated 2–3 px drift above the Team hierarchy section.** Heading + explanation + gaps measure 111.0 CSS, the system gives 112 (48 + 24 + 24 + 16). Because the page is scrolled to its end, every block above shifts up, so row-with-value (group 1) is 3–4 img high and its SSIM falls most (0.876 → 0.767).
3. **Section spacing in the settings sidebar is ~9.6, between the 8 and 10 steps.** With 10 the list ran 8 img long by the bottom; with 8 it runs 2–3 img short.
4. **Sidebar icon/text spacing differs between app and settings navs** (text at 42.5 vs 44.9 with icons at the same x): the settings nav adds 2 px to the item padding. A shared token can't express both, so the two pages use different `--item-pad`/gap values.
5. **The back link sits in a 48 band** (centre 24 inside the canvas), not the 44 header of the app pages.
6. **Headings align to the row text (16 in), not to the group edge**: the column's real text edge is 570, which the trace reproduced but never named.

## Phase 5 fix round (2026-12-03)

The harness now uses `--disable-lcd-text`. The baseline is the unchanged layout build re-rendered with it (`comparisons/linear-36-settings/report-greyscale-before-fixes.json`). The result is in `report-review-fixes.json` and `report.json`.

| Review fix | Change | Check (image px, ref → render) |
|---|---|---|
| 1. Sections 1 CSS too tall | `--head-gap` 16 → 15. The Danger zone group keeps 16 (`--head-gap-danger`): with 15 everywhere, Parent team and every group above it sat +1…+2 img low, because the measured 15.6 rounds the bottom section the other way. | Group rules 46/46, 129/130, 212/211, 323/324, 489/488, 630/630, 712/710–711, 823/823, 906/906. "AI" heading region 0.8901 → 0.9967. |
| 2. Sidebar section gaps | Fitted one at a time: `--sec-projects` 9, `--sec-features` 8, `--sec-admin` 9, `--sec-teams` 10, applied as `.h-*` classes on the four heads. One value of 10 for all ran +4…+7 img by Administration. | All rows within −2…+2, most within ±1. Join or create a team 1106/1107. |
| 3. Chevrons | Row chevron `transform:scale(var(--row-chev))` .75 with `--ink-chev` #4a4a4a. The back link uses `--crumb-chev` .75. Scaling keeps the 16 box, so the value text and "Teams" don't move. | Row chevron 12×6, min 74 (ref 12×7, min 67–70). Back chevron 11 tall at <200 (ref 11) and at <150 11 vs 10. .67 gave 9; .75 ties the ref and scores the same (0.8024 vs 0.8026). |
| 4. Select 5.5 CSS wide | `--select-gap` 12 → 6. | Pill left edge 1324 (ref 1324), right edge 1493 (ref 1493). Text starts 1339 vs ref 1341. |

Scores, greyscale harness:

| Region | Before fixes | After fixes |
|---|---|---|
| global | 0.9269 | 0.9520 |
| settings-sidebar | 0.8697 | 0.9099 |
| back-link | 0.7797 | 0.8024 |
| column | 0.8739 | 0.9233 |
| row-with-value | 0.7667 | 0.9236 |
| section-heading-ai | 0.8901 | 0.9967 |
| ai-group | 0.8334 | 0.9242 |
| select-row | 0.9245 | 0.9227 |
| danger-zone | 0.9094 | 0.9094 |

Select-row is flat: its text sits +1…+2 img against a reference that was 0 before. That comes from rounding the bottom-anchored sections to whole px, not from the pill.
