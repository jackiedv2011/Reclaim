# attio-27-ask-panel: Phase 5 review

Reviewer: independent (did not build it). Date 2026-12-03.

## Verdict: **pass with fixes**

The shell is right and is built as a system: sidebar 275, bars 48 + rule, panel 360, canvas grid 10, rows 28/30/40, all in flex columns. Surface colours match the reference exactly. The weaknesses are a handful of 2–3 img px (1.6–2.4 CSS) misses in the panel and toolbar, two component mistakes (edge arrowheads, a toolbar icon), dots that are too dark, and a token block that leaks literals and whose spacing scale is every integer from 1 to 18. All are small fixes. None changes the structure.

## Scale test (asked for explicitly): **verified, 1.2698, panel 360 CSS**

My own measurements, independent of the builder's:

| Evidence | img px | at 1.2698 | at 1.3333 |
|---|---|---|---|
| Canvas dot grid: 82 dot columns from x 4 to 1033 (rows 230–560, x 380–1420) | 12.70 pitch | **10.00** | 9.53 |
| Panel prose line pitch, 613 → 715 over 4 lines | 25.5 | **20.1** | 19.1 |
| Header rule: single pixel at row 61 (L 238), centre 61.5 | 61.5 | **48.4** (48 bar + rule) | 46.1 |
| Tabs rule: rows 123/124 (L 242/244), centre ≈124.0 | 124.0 | **97.6** (48 + 1 + 48 + rule) | 93.0 |
| Panel rule: `scaletest.py` centroid | 1462.28 | 1151.6 → panel = 1512 − 1152 = **360** | 1096.7 → 343 |
| Sidebar rule: centroid | 348.30 | 274.3 (275 incl. rule) | 261.2 |

The horizontal rules and the dot grid separate the two scales; the vertical rules alone do not (each lands near a half pixel at both scales). `scaletest.py` over 10 hairlines was inconclusive (1.2698 residual 0.215, 1.35 residual 0.214, 1.333 residual 0.293), because some of my probe windows caught neighbouring fills. The grid pitch (10.00 vs 9.53) and the line pitch (20.1 vs 19.1) are decisive. **The builder is right: the panel is 360 CSS at 1.2698, and `ai-layer.md` §2a's 343 is a 1.333 reading that should be corrected.**

## Integrity

| Check | Result |
|---|---|
| No tracing | **Pass.** One positioned layer, `.toolbar { position: absolute; left: 252px; bottom: var(--s10) }`, the floating canvas toolbar. `left: 252px` is a placement magic number for that floating layer (the notes say it is 5.5 px off centre in the reference). The canvas pan is `margin: 317px 0 0 57px` on the flow. Both are scroll/pan state, not layout. |
| Fractional px | **Pass.** Only `--dot-r 0.85`, `--dot-fade 1.05` and `--ring 1.5`, all in the token block. |
| Token block used | **Partial.** The block exists and the shell uses it. But about 17 hex colours sit outside it (tile borders and inks `#c9dafb #2d62d0 #f6dc8a #c07c00 #a9e2f5 #108ab3`, `#236eee`, `#e9f0fe`, `#ececec`, `#cfcfcf`, `#bdbdbd`, `#2b2b2b`, …), plus 5 tile colours in `style=""` attributes and about 25 px literals (`35px`, `26px`, `46px` ×3, `244px`, `180px`, `21px`, `34px`, …). The spacing scale `--s1…--s18` is every integer from 1 to 18 (`--s5` unused; `--s13`, `--s17` and `--s18` used once each). That recovers no rhythm; it is a ruler. See fix 6. |
| Free fonts | **Pass.** Inter (Google Fonts, OFL). |
| Fonts loaded in my render | **Pass, network-dependent.** Checked in Chromium: the `fonts.googleapis.com/css2?family=Inter…` request returned 200, and two gstatic woff2 files returned 200. `document.fonts` shows Inter 400–700 normal and italic loaded. CDP shows `p`, `span` and `div` text rendered in "Inter (web)". One glyph falls back to Cambria Math. My render is pixel-identical to the builder's `render.png` (mean diff 0.000). But the page **depends on Google Fonts**. See fix 1. |
| Logos, names, photos | **Pass.** Workspace logo and avatar are grey marks. "ASMobbin" is Mobbin's demo workspace label, which appears in the reference. No real people's names. |

## Render

`node tools/shoot.mjs …/attio-27-ask-panel/index.html …/review-render.png 1512 949 1.2698412698` gives 1920×1205, the same size as `ref.png`. Output: `05-fidelity-validation/comparisons/attio-27-ask-panel-review/`.

## Region table (my render; SSIM / % px off >24)

| Region | SSIM | % off | Judged by eye |
|---|---|---|---|
| sidebar | .869 | 6.8 | Rule 348/348. Labels within 0–2 img. Invite row 2 img low. Footer labels read lighter (see weight note). |
| page-header | .943 | 6.9 | Rule 61/61. Crumb within 1. |
| unpublished-banner | .823 | 10.9 | Box and text within 1–2. Colour exact `#e5eeff`. |
| publish-button | .854 | 28.0 | Fill exact `#276def`. The diff is the white label antialiasing. |
| canvas-blocks | .759 | 8.6 | Node boxes 421/421, 677/675, 764/764, 1019/1018, 1107/1107. Edges lack arrowheads. Dots darker. |
| ai-panel | .794 | 12.0 | Rule 1463/1463. Prose line bottoms match within 1 over 18 lines. |
| panel-header | .800 | 9.0 | The clipped bubble shows invented text above "9am" (the reference shows only bubble fill). |
| tools-used-and-draft-card | .637 | 14.7 | Card 234–309 vs 236–311 (**2 img low**). "Draft" right edge 1886 vs 1877 (**9 img left**). Title truncates earlier ("clie…" vs "client …"). |
| answer-prose | .730 | 20.9 | Lines within 0–1 vertically. Line ends −9 to +1. Weights match (bold 500). |
| follow-ups | .807 | 10.7 | **3 img high** (896 vs 893). |
| composer | .809 | 5.6 | Box left 1477 vs 1479, top 1045 vs 1047 (**2 img**). Right edge 1906/1906. |
| global | .813 | 5.8 | |

## Weight check (the builder's "labels read heavier" note)

I rendered the page at DPR 2, downsampled it to 1920 (the Mobbin pipeline), and compared total ink in fixed boxes against the reference. At 400, my render is lighter than the reference everywhere: by 7–17% on sidebar labels, and by 18–24% on panel prose, the crumb and the tabs. Panel prose is surely 400 in the product. So the gap is a uniform offset in the capture pipeline (probably macOS text rendering plus the downsample), not a wrong label weight. Forcing the sidebar to 500 brings it to 0.94–1.01 of the reference, but that would make it heavier, relative to the prose, than the reference is. **Weights: acceptable as built.**

## Problems, ranked by how much they hurt fidelity

1. **Draft card:** 2 img low, the "Draft" label 9 img (7 CSS) left, and the title truncated earlier than the reference. This is the panel's most visible element (callout 1, `crop-panel-top.png`).
2. **Panel vertical drift:** follow-ups 3 img high, composer 2 img low and its left edge 2 img inset (336 wide vs 338). This exceeds the ~1 CSS px bar (callouts 2 and 3, `crop-panel-bottom.png`).
3. **Canvas components:** the edges between nodes are plain lines, but the reference draws arrows (callout 5, `crop-canvas-nodes.png`). Grid dots are too dark: 1st percentile L 224 vs 238, and 4.5% vs 2.7% of pixels below 245 (callout 6).
4. **Toolbar:** 2 img low, and the last button shows a slash-box glyph where the reference has a sliders/filter icon (callout 4, `crop-toolbar.png`).
5. **Invented bubble text** visible under the panel header. In the reference the clipped bubble shows only fill above "9am" (callout 7).
6. **Glyph drift and truncation** ("…" vs Attio's " ..."): accepted. Inter is the product's own face here, so the remaining line-end differences are truncation and JPEG.
7. **Invite row 2 img low** in the sidebar footer (callout 8).

## Builder's explanations: spot-check of 3

- "Panel 360, not 343": **holds** (scale test above).
- "Reference labels read heavier because the Mobbin downsample thickens strokes": **holds in substance**. The offset is uniform across all text, prose included, so it is the pipeline and not the weight.
- "Text baselines in sidebar and panel within 1–2 img px": **mostly holds.** The follow-ups are 3 img off (2.4 CSS), and the card and composer are 2 img off.

## Token checks (re-measured from ref.png)

| Token | Builder | Mine | Result |
|---|---|---|---|
| `--panel-w` 360 | 359.9 | 1512 − 1152 (rule centroid 1462.28 → 1151.6) = **360** | ✓ |
| `--grid` 10 | 9.98 | 82 dot columns, 12.70 img pitch → **10.00** | ✓ |
| `--bar-h` 48 | 48.0 | header rule pixel 61 (centre 61.5) → **48** + rule | ✓ |
| colours | `--side #fbfbfb`, `--dash #f6f6f6` (New list well), `--blue #276def`, `--blue-soft #e5eeff`, `--bubble #f5f5f5`, page `#fff` | mode samples identical in ref and render | ✓ |

## Fixes (concrete, small)

1. **Self-host Inter.** Put the latin woff2 (variable, with the opsz axis) in `attio-27-ask-panel/fonts/` and load it with a local `@font-face`, as `perplexity-05-answer` does. Today the render depends on Google Fonts being reachable.
2. **Draft card:** raise it 2 img (≈1.5 CSS; check the `.tools` `margin-top: 35px` and the heading gap above it), pin the "Draft" label to the card's right padding so it lands at img 1886, and let the title use the full width so it truncates at "client …".
3. **Panel stack:** the follow-ups start 2.4 CSS too high and the composer 1.6 CSS too low. Re-derive the `.ups` margins (`26px` / `--s14`) and the composer offset from the measured follow-up and composer tops (896 / 1045 img). Make the composer 338 wide (left inset 1 px smaller).
4. **Canvas:** add arrowheads to `.edge`. Lighten the grid dot, either with `--dot` nearer `#e6e6e6` or a smaller `--dot-r`, until the 1st percentile is ≈238.
5. **Toolbar:** draw the sliders/filter icon for the last button and move the bar down 2 img (`bottom` 8–9 instead of `--s10`, or fix the bar height).
6. **Token hygiene:** move the tile, toggle and edge colours and the `style=""` tile backgrounds into the token block. Collapse the 1–18 spacing ruler to the recurring steps (2, 4, 6, 8, 10, 12, 14, 16), keep the measured odd values (7, 9, 11, 13, 17) as named component values with their M: evidence, or accept the 1 px difference. Record that Attio insets are not on one grid as the finding.
7. Optional: hide the invented bubble text (keep only the fill and "9am" visible), as in the reference.

## Evidence

- `05-fidelity-validation/comparisons/attio-27-ask-panel-review/` (overlay, diff, region crops, report.json, review-render.png)
- `05-fidelity-validation/difference-maps/attio-27-ask-panel/overlay-callouts.png` (numbered callouts); `crop-panel-top.png`, `crop-panel-bottom.png`, `crop-canvas-nodes.png`, `crop-toolbar.png`, `crop-sidebar-foot.png`, `crop-tabs-banner.png` (ref above, rec below)

## Re-review (round 2), 2026-12-03

### Verdict: **pass with fixes** (two one-line fixes)

Every item in the round 1 fix list is applied and verified. The panel stack (follow-ups, composer) and the toolbar now land on the reference. The arrowheads, toolbar icon, dot tone and bubble are right, and the token block is clean. Two things are still more than 1 CSS px off. The Draft card's contents sit 3 img (2.4 CSS) left. The sidebar Invite row is still 2 img low: I listed it as a problem in round 1 but left it out of the fix list, so it was never sent to the builder. Both are small padding changes.

### Fresh render and integrity

- `shoot.mjs` (now `--disable-lcd-text`) at 1512×949, scale 1.2698412698, gives 1920×1205, the same as `ref.png`. It is identical to the builder's `render.png` (mean diff 0.000). Output: `comparisons/attio-27-ask-panel-review2/`.
- Positioning: only the floating toolbar, `position: absolute; left: var(--tb-left); bottom: var(--tb-bottom)`, plus `position: relative` on the canvas as its container. No other offsets.
- Fractions: `[^0-9a-zA-Z][0-9]*\.[0-9]+` finds none inside `<style>` outside `:root`. The only matches are SVG geometry. No px, hex or rgba literal is left outside `:root`. The only `style=""` is `display:none` on the SVG sprite.
- Fonts: both `fonts/inter-latin-opsz-wght*.woff2` files loaded from `file://`, and the Google `<link>` is gone. CDP shows text rendered in Inter (web), with one glyph falling back to Cambria Math.

### Fixes checked (ref / render, img px)

| Round 1 fix | Result |
|---|---|
| 1 Self-host Inter | **Done.** |
| 2 Draft card | **Partly.** Box top 234 / 235, bottom 309 / 309, left 1483 / 1483: the box is right. "Draft" right ink 1886 / 1885 ✓, but its top is 255 / 253 (2 img high). The title now truncates at "client …" ✓. **The content starts 3 img left:** icon tile 1497 / 1494, title 1504 / 1501, sub-line 1515 / 1512. In round 1 it was 2 img right; moving the card 2 CSS left also moved its contents, so the left padding is about 2 CSS short. |
| 3 Follow-ups and composer | **Done.** Follow-up line tops 896/895, 936/936, 977/977. Composer top 1045/1045, left 1477/1476, right 1906/1906, bottom 1191/1191. |
| 4 Arrowheads | **Done** (`r2-crop-canvas-nodes.png`). |
| 4 Grid dots | **Done.** 1st percentile L 238 / 238, share < 245 2.7% / 3.1%. |
| 5 Toolbar icon | **Done.** The stacked-pill icon matches (`r2-crop-toolbar.png`). |
| 5 Toolbar offset | **Done, and the builder was right to raise it.** My round 1 text said the bar sat 2 img low and then wrote "move the bar down", which was wrong. Now the top, inner edges and bottom are 1132, 1142/1143, 1154, 1179 and 1189 in both images, exact. |
| 6 Colour literals | **Done.** |
| 6 Spacing scale | **Done.** `--s2…--s16` in steps of 2 (used 10, 11, 17, 31, 11, 7, 5 and 5 times), plus `--bw` and `--nudge`. The off-scale values are named component tokens, each with M: evidence (7, 11, 13, 17 and 18). This now reads as a system with documented exceptions. Finding kept: Attio's insets are not on one grid. |
| 7 Bubble text | **Done.** Only fill and "9am" show (`r2-crop-panel-top.png`). |

### Remaining fixes

1. **Draft card left padding +2 CSS** (contents to img 1497 / 1504), and drop "Draft" by 1–2 img (top to 255).
2. **Sidebar Invite row 2 img low**: label ink top 1119 in the render vs 1117 in the reference (the round 1 problem that was never sent as a fix). Raise it 1.5 CSS, for example with `--nudge` on that row, or 1 CSS px less padding above it.

### Scores (my render; SSIM / % off, round 1 → round 2)

sidebar .869/6.8 → .870/6.1 · page-header .943/6.9 → .944/5.9 · banner .823/10.9 → .825/10.3 · publish .854/28.0 → .884/26.2 · canvas .759/8.6 → .837/7.1 · ai-panel .794/12.0 → .808/10.6 · panel-header .800/9.0 → .802/8.6 · card .637/14.7 → .676/13.2 · prose .730/20.9 → .722/18.5 · follow-ups .807/10.7 → .811/8.9 · composer .809/5.6 → .857/4.8 · global .813/5.8 → .862/4.7.

Evidence: `comparisons/attio-27-ask-panel-review2/`, `difference-maps/attio-27-ask-panel/r2-overlay-callouts.png`, `r2-crop-panel-top.png`, `r2-crop-canvas-nodes.png`, `r2-crop-toolbar.png`, `r2-crop-panel-bottom.png`.

## Round 3, 2026-12-03

### Verdict: **pass**

I made a fresh render with `shoot.mjs` at 1512×949, scale 1.2698412698. Output: `comparisons/attio-27-ask-panel-review3/`. The integrity greps are still clean: one floating layer, no literals or fractions outside `:root`, no network fonts.

| Check | Ref | Render | |
|---|---|---|---|
| Card icon tile left | 1497 | 1497 | ✓ |
| Card title ink left | 1504 | 1504 (builder: 1505) | ✓ |
| Card sub-line ink left | 1515 | 1514 | ✓ |
| Card box top / bottom / left | 234 / 310 / 1483 | 235 / 309 / 1483 | ✓ (≤1 img) |
| "Draft" ink top / right | 255 / 1886 | 255 / 1885 | ✓ |
| Invite label ink top / bottom | 1118 / 1131 | 1118 / 1130 | ✓ |
| Invite icon top / bottom | 1117 / 1132 | 1117 / 1132 | ✓ |

Correction to round 2: the builder is right that the Invite label's top is 1118. My "1117" was the top of the whole band, which includes the icon. In round 2 the render's band top was 1119, so the row really was 2 img low then. Now it matches. The row's left ink is still 3 img left (21 vs 24, icon drawing), as it was in rounds 1 and 2. Not structural.

Scores: tools-used-and-draft-card .676/13.2 → .718/12.4. Global .862/4.7 → .863/4.7. Other regions are unchanged within .005.
