# attio-27-ask-panel

Reference: `01-reference-library/attio/27-workflow-built-by-ask-attio.jpg` (1920×1325 Mobbin JPEG). `ref.png` = rows 0–1205 (the 120 px Mobbin band starts at y 1205 and is cropped). `regions.json` = the Phase 3 regions unchanged (crop is at the bottom only).

## Scale test (method step 3)

| Edge (img px) | at 1.333 (1440 viewport) | at 1.2698 (1512 viewport) |
|---|---|---|
| sidebar rule x 348 | 261.0 | 274.1 |
| panel rule x 1463 / panel width 457 | 1097.25 / 342.75 | 1152.1 / 359.9 |
| header rule y 61 | 45.75 | 48.0 |
| tabs rule y 123.5 | 92.6 | 97.3 |
| canvas dot pitch 12.67 | 9.5 | 10.0 |
| panel line pitch 25.4 | 19.05 | 20.0 |
| Inter body width fit | 13.2 px | 13.9 px |

At 1.2698 five of six edges land within 0.3 of a whole CSS px (48 bar, 360 panel, 10 grid, 20 line, 14 px text); at 1.333 only the sidebar does. **Scale 1.2698, viewport 1512×949** (render 1920×1205). The panel is therefore **360 CSS**, not 343 as `ai-layer.md` §2a states at 1.333; the earlier figure should be corrected.

## Font

Inter (Google Fonts, wght + opsz axes), as the method specifies. Width fits (`scripts/fontfit.mjs`): body strings fit 13.21 at 1.333 = **13.87 at 1.2698** with spread ≤0.34% across four lines; labels 11.86; titles 15.8. Used 14 / 12 / 16 with −0.006em tracking on everything so Inter 14 matches the measured 13.87 widths; after that every panel line ends within 1–2 img px of the reference. Weights were chosen by region SSIM: UI labels 400 (500 scored lower everywhere: sidebar .916 vs .897), bold 500 (600 scored .864 vs .893 on the answer), titles 600. Visually the reference labels read heavier than 400; Mobbin's JPEG downsample thickens strokes (finding).

## Tokens (CSS px at 1.2698; evidence)

- Type: body 400 14/20 −0.006em (M: pitch 25.4 img); small 400 12/16 (M: fit 11.86); title 16/20 at 500–600 (workspace name fit 15.8, object card 15.8); strong 500.
- Colour (Mobbin JPEG, medians over flat patches; text inks lifted from the darkest 3%, so approximate): ink #1a1b1e, ink-2 #5d5f64, ink-3 #7d7f84, info ink #2f55a4; page #fff, sidebar/canvas #fbfbfb, selected row #f1f1f1, bubble #f5f5f5, chip #f6f8f7, dashed well #f6f6f6; lines #ededed / #e6e6e6 / #e3e3e3, grid dot #dcdcdc; blue #276def, banner #e5eeff / #d6e2fb, send #abc7f9; tiles red #feebeb, blue #e3edff, yellow #fff2c7, cyan #ddf6ff.
- Shell: sidebar 275 incl. rule (M: 274.1), top bars 48 + 1 rule (M: 48.0, 97.3), panel 360 (M: 359.9), canvas grid 10 (M: 9.98).
- Rows: nav 28 with 1 gap (M: pitch 28.9, selected fill 27.6), record rows 30 (M: pitch 29.9), sidebar footer rows 40 + rule (M: rules at 864.7 / 907.2), controls 28 (M: 27.6), search 30 (M: 29.9), composer 115 (M: 115.0).
- Space: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18. The odd values (7, 9, 11, 13, 17) are where the reference sits between steps; listed below as findings.
- Radii: 4, 6, 8, 10, 12, 14 (E: from corner crops by eye). Node 201×71, node gap 69 (M: 200.9, 69.3), object card 243 (M: 242.6), panel text inset 17 (M: 1170 − 1153).
- `--lift` 2: sidebar labels sit ~1.5 px above the geometric centre of their 28 px rows (M: baselines 17.3 below row top vs 19.1 centred); modelled as bottom padding.
- Sub-pixel tokens: grid dot radius 0.85/1.05, handle ring 1.5.

## Layout

Flex columns and rows throughout: sidebar | main (bar, tabs bar, canvas) | panel. The canvas nodes are a flex row (node, edge, node, edge, node, end handle) placed by one margin (pan offset 317 / 57). The Ask thread is a bottom-anchored flex column (`justify-content: flex-end`, overflow hidden), so the clipped "9am" bubble under the header comes out of the layout, not from a position. The only positioned element is the floating canvas toolbar (`left: 252px; bottom: 10px`).

## Deviations

- Workspace logo and header avatar → grey squares/circle of the same size. "ASMobbin" kept (visible demo text).
- Icons hand-drawn inline SVG symbols (not Attio's set).
- Truncation: Attio truncates in script with " ..." ("client ...", "email..."); CSS `text-overflow` gives "…" at a different cut, so truncated strings differ in their last few characters (card title, panel title, chip, sidebar chat).
- The bubble text above "9am" is invented (hidden behind the header in the reference) with a line break before "9am".

## Findings from the system build (where the layout cannot hit the reference with whole tokens)

- Insets are not on one grid: canvas content 13 from the sidebar rule, tab row 12, header 16, panel text 17 (right 14, so the column is narrower than the cards: text 316 vs card 329), composer 12 left / 10 right. Kept as measured whole px.
- Nav rows pitch 28.9: modelled as 28 + 1 gap (drifts ≤0.6 over 8 rows).
- Toolbar centre is 5.5 px left of the canvas centre, so it is placed at 252 instead of centred.

## Iteration log (per-region SSIM / % px off >24)

Regions: sidebar · page-header · banner · publish · canvas · ai-panel · panel-header · card · prose · follow-ups · composer.

1. Traced build, first render at 1.2698: .852/7.1 · .806/9.2 · .877/11.5 · .377/36.5 · .708/9.8 · .758/12.5 · .852/8.2 · .718/13.2 · .612/22.5 · .719/12.2 · .844/5.5 (global .769).
2. Traced, text +1.1 CSS, weights 400/500, banner and Publish label sub-pixel tuned: .916 · .897 · .930 · .865 · .785 · .886 · .928 · .798 · .893 · .803 · .855 (last traced round; `scripts/traced-index.html`).
3. Real layout rebuild (tokens, flex, flow), first render: .841/7.2 · .900/7.7 · .913/9.7 · .843/28.9 · .698/9.9 · .711/13.5 · .814/9.1 · .576/16.1 · .532/24.2 · .734/11.9 · .811/5.6 (global .785).
4. Body −0.006em, note margin fixed (specificity), crumbs/tabs/toolbar gaps, trigger tag in flow, node padding: **.869/6.8 · .943/6.9 · .823/10.9 · .854/28.0 · .759/8.6 · .794/12.0 · .800/9.0 · .637/14.7 · .730/20.9 · .807/10.7 · .809/5.6 (global .813)**.

Remaining differences: text baselines in the sidebar and panel within 1–2 img px (≤1.6 CSS), line ends within 1–2 img px; the lower scores in card/prose/panel-header come from sub-pixel glyph phase (the traced build could place text at fractional px, the token build cannot), the truncation differences above, and JPEG noise. Publish button % off stays high because the white label on blue is anti-aliased differently.

Comparisons: `05-fidelity-validation/comparisons/attio-27-ask-panel/`.

## Phase 5 fix round (2026-12-03)

Renders use `tools/shoot.mjs` with `--disable-lcd-text`. "Before" is the pre-fix file re-rendered that way (`scripts/pre-fix5-index.html`, `scripts/report-before-fix5.json`); "after" is `scripts/report-fix5.json`.

| Fix | Status | Measured after (ref / render, img px) |
|---|---|---|
| 1 Self-host Inter | Done. `fonts/inter-latin-opsz-wght.woff2` and `…-italic.woff2` (Google Fonts v20, latin, opsz + wght, OFL) via two `@font-face` rules; the Google `<link>` is gone. | |
| 2 Draft card | Done. Box raised 1 CSS (margins 15/9, padding 11) and moved 2 CSS left (`margin-left: −2`, thread right inset 14 → 16). "Draft" pinned to the right padding (tag margin removed, padding-right 10). Title now truncates at "client …". | box 235–310 / 235–310; left 1484 / 1483; right 1899 / 1899; "Draft" right ink 1885 / 1884 |
| 3 Follow-ups and composer | Done. Composer height 115 → 116 with its bottom fixed, side insets 10/10 (was 12/10). Follow-ups margins 28/11 (were 26/14). | composer top 1045 / 1045, left 1477 / 1477, right 1906 / 1906, bottom 1191 / 1191; follow-up lines 896, 936, 977 / 896, 936, 977 |
| 4 Arrowheads | Done. `.edge` is handle + line + open chevron (6 × 12 CSS) whose tip meets the next node; the line starts at the handle (no gap) and is `#d8d8d8` (ref line darkening 45 over 1.27 px). | |
| 4 Grid dots | Done. `--dot` #dcdcdc → #ececec. | 1st percentile L 238 / 238; px < 245: 2.7% / 3.1% |
| 5 Toolbar icon | Done. New `#i-stack` (plus + small pill above a wide pill), drawn from a 12× zoom of the reference icon. | |
| 5 Toolbar offset | Done, **upward**. The bar sat low (best-match shift of the toolbar crop dy = +1 before, 0 after), so `--tb-bottom` is 11 (was 10). The fix list says "lower"; the measurement says raise. | |
| 6 Colour literals | Done. Tile, toggle, edge, trigger, tool-on, chip, dashed-line, mark and shadow values, and the four `style=""` tile colours (now `.sq .blue/.orange/.sky/.violet`), are tokens. No hex, rgba or px literal remains outside `:root`; the only `style=""` left is the hidden SVG sprite. |
| 6 Spacing scale | Done. `--s1…--s18` → `--s2 --s4 --s6 --s8 --s10 --s12 --s14 --s16`, plus `--bw` (1 px borders) and `--nudge` (1 px optical lift). The off-scale values are named component tokens with their M: evidence (`--kbd-pad 3`, `--search-in 3`, `--search-top 9`, `--ctl-gap 7`, `--ctl-end 7`, `--side-in 11`, `--canvas-in 11`, `--canvas-in-l 13`, `--panel-in 17`, `--phead-in 18`, `--sect-chev 9`, `--chev-r 3`, `--up-out −3`, card, tools, follow-up and node values). Finding: Attio's insets are not on one grid; 7, 11 and 17 recur as real values. |
| 7 Bubble text | Done. "16 tools used" margin 35 → 39 lifts the bubble 5 img, so only its fill and "9am" show under the header, as in the reference. Nothing is hidden by CSS. |

Also: the flow sat 2 img low (node box 628.5–718 vs 626–716). `--pan-y` 317 → 315 with node padding-top 9 → 11 keeps the titles in place; node box now 626–716, edge line 670–671 (ref 671).

Scores (SSIM / % px off >24), before → after:

| Region | Before | After |
|---|---|---|
| sidebar | .870 / 6.14 | .870 / 6.14 |
| page-header | .944 / 5.86 | .944 / 5.86 |
| unpublished-banner | .825 / 10.29 | .825 / 10.29 |
| publish-button | .884 / 26.22 | .884 / 26.22 |
| canvas-blocks | .757 / 7.54 | .837 / 7.05 |
| ai-panel | .791 / 10.71 | .808 / 10.61 |
| panel-header | .802 / 8.60 | .802 / 8.60 |
| tools-used-and-draft-card | .637 / 13.40 | .676 / 13.15 |
| answer-prose | .722 / 18.54 | .722 / 18.54 |
| follow-ups | .807 / 8.87 | .811 / 8.87 |
| composer | .810 / 5.17 | .857 / 4.80 |
| global | .812 / 5.27 | .862 / 4.68 |

Remaining: the invite row in the sidebar footer (2 img low, reviewer item 7) was not in the fix list and is unchanged. Card and prose scores are still limited by glyph phase and JPEG. Node titles sit 1 img below the reference because text snaps to whole px.

## Round-2 fixes (2026-12-03)

Measured ref / render, img px (before → after):
- Draft card contents: `--card-pl` 8 → 10 (padding token). Tile left 1497 / 1494 → 1497; title 1504 / 1501 → 1505; sub-line 1515 / 1512 → 1514. Box unchanged (234–309). Title still truncates at "client…".
- "Draft" label: `--tag-drop` 1 px margin-top. Ink top 255 / 253 → 255; right 1885 / 1884.
- Sidebar Invite row: `.foot.invite` padding-bottom `--invite-lift` 5 (was `--lift` 2), so the label moves up 1.5 CSS and the row box stays put. Label ink top 1118 / 1120 → 1118.

Scores, round 2 → now: tools-used-and-draft-card .676/13.15 → .718/12.38 · ai-panel .808/10.61 → .812/10.51 · sidebar .870/6.14 → .869/6.13 · global .862/4.68 → .863/4.65 (`scripts/report-fix5r2.json`).
