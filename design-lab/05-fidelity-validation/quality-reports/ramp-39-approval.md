# ramp-39-approval: Phase 5 review

Reviewer: independent (did not build it). Date 2026-12-03.

## Verdict: **pass with fixes**

The structure is right: every block edge, rule and button box sits within 1 img px (0.6 CSS) of the reference, and every first-line top lands within 1 img px. It is laid out as real flex/grid/flow from a token block. The low text-region scores come from Archivo standing in for Lausanne (word drift of 1–6 img px inside lines). Sizes, weights and line breaks match. The fixes below are small. None changes the structure.

## Integrity

| Check | Result |
|---|---|
| No tracing | **Pass.** One positioned element: `.footer { position: fixed; left:0; right:0; bottom:0 }`, the sticky decision bar, which floats in the product. No other `top:`/`left:`. No `style=""` attributes. |
| Fractional px | **Pass.** Only `--hair: 0.625px` (1 device px at 1.6) in the token block. |
| Token block used | **Pass, with leaks.** `:root` holds type, colour, space and sizes, and the layout uses them. A few literals bypass it: `margin-right: 3px` (emoji dot), `margin-left: -30px` (Details outdent), `padding-left: 18px` (Approve), `.kebab width: 24px`, `font: 11px` (key chips), `vertical-align: -2px`, `padding-bottom: 100px`, and colours `#2b2b2b`, `#c9c5c1` plus the gradient stops. All are whole px. See fix 3. |
| Free fonts | **Pass.** Archivo (Google Fonts, OFL). The key glyphs fall back to Consolas, Cambria Math and Segoe UI Symbol (system). |
| Fonts loaded in my render | **Pass, network-dependent.** Checked in Chromium: `fonts.googleapis.com/css2?family=Archivo` returned 200, and the gstatic woff2 returned 200. `document.fonts` shows `Archivo 400–700 loaded`. CDP `getPlatformFontsForNode` shows h1, body, tabs and buttons all rendered in the web font. My render is pixel-identical to the builder's `render.png` (mean diff 0.000). But the page **loads Archivo from Google Fonts**. Offline, or if the CDN is slow, `display=block` will fall back to a system sans and the render silently changes. See fix 1. |
| Logos, names, photos | **Pass.** The AWS logo is replaced by a grey circle of the same size, and "Oscar Martinez" by "Ollie Marquand" (same length). Vendor and product names are demo text that sits in the reference. |

## Render

`node tools/shoot.mjs 04-coded-recreations/ramp-39-approval/index.html …/review-render.png 924 1031 1.6` gives 1478×1650, the same size as `ref.png`. Output: `05-fidelity-validation/comparisons/ramp-39-approval-review/`.

## Region table (my render; SSIM / % px off >24)

| Region | SSIM | % off | Judged by eye |
|---|---|---|---|
| header | .886 | 6.3 | Title, eyebrow and meta line tops match to 0 px. Line ends differ by −2 to +2 img. |
| tabs | .930 | 4.7 | Rule y 470 vs 469. The underline is 3 img narrower (font). |
| recommendation-box | .716 | 15.3 | Box edges at 548/547 top, 1240/1240 bottom, 161/161 left, 1312/1312 right. |
| recommendation-sentence | .600 | 19.1 | Line tops +0/+1. Word drift inside lines. The bold run matches in weight. |
| findings-list | .676 | 19.5 | Bullet text starts at 197 vs 200. Line ends within −2…+8. Every wrap matches. |
| details | .918 | 5.2 | Heading 1–2 img high. Rows and values within 1. |
| sticky-footer | .887 | 5.8 | Rule 1550/1550. Includes the reference's mouse pointer, which is not recreated. |
| reject-button | .675 | 17.3 | Box 841–996 × 1569–1632, identical. The diff is the label glyphs. |
| approve-button | .801 | 12.2 | Box starts at 1010 in both. The ⌘/↩ glyphs come from system fonts. |
| global | .878 | 7.0 | |

## Problems, ranked by how much they hurt fidelity

1. **Glyph widths and shapes inside text lines (font substitution).** Words drift 1–6 img px along each line (overlay callout 3). This is the main cause of the low text-region scores. Acceptable, because size, weight, line pitch and wraps all match (`difference-maps/ramp-39-approval/crop-rec-text.png`).
2. **Hairlines smear across 2 device px.** The 0.625 px borders land at fractional device positions, so each rule renders as two lighter pixels instead of one: box left edge `#eceae9 #d2cecb` vs ref `#d2cecb`; reject border `#ecb5a4 #cf491e #f6dad2` vs a single `#cf491e`; tab rule `#e9e5e2` shifted up 1 img. The colours are right, but rules look softer and the reject outline reads lighter (callout 4).
3. **Tabs 3 img narrow** (Archivo 14 vs Lausanne fitting 14.5). The underline is 145 vs 148 img. Accepted by the builder, and it holds.
4. **List marker 3 img left** (197 vs 200). The native disc is kept on purpose. It holds.
5. **Footer key chip glyphs:** "C" renders in Consolas (ref: a sans), and ⌘/↩ come from Cambria Math and Segoe UI Symbol. Small, but visible in `crop-footer.png`.
6. **Details heading 1–2 img high** (top 1330 vs 1331, bottom 1352 vs 1354). Accepted by the builder (section gap 48 kept).

## Builder's explanations: spot-check of 3

- "Tabs ~3 img narrower": **holds** (bands: right ink 465 vs 468).
- "List marker lands at x 197 vs 200": **holds** (bands: left 197 vs 200 on the first bullet line).
- "Details heading 2 img high": **holds, roughly** (1 img at the top, 2 at the bottom).

## Token checks (re-measured from ref.png)

| Token | Builder | My measurement | Result |
|---|---|---|---|
| `--col` 720 | box 161–1312 | left edge at col 161, right edge at col 1312 (row 800): 1152 img ÷ 1.6 = **720.0** | ✓ |
| `--btn-h` 40 | 64 img | reject/approve top transition at 1569, bottom at 1632 (col 900): 64 img = **40.0** | ✓ |
| `--footer-h` 62 | rule y 1550 | rule at row 1550 → (1650 − 1550) ÷ 1.6 = **62.5**. The rule's own 1 img sits inside, so 62 + hairline. | ✓ |
| colours | `--well #fcfbfa`, `--approve #24863e`, `--line #d2cecb`, `--line-soft #e9e5e2`, `--reject-line #cf491e` | mode samples from the palette PNG are identical | ✓ |

## Fixes (concrete, small)

1. **Self-host Archivo.** Download the latin woff2 (variable, 400–700) into `ramp-39-approval/fonts/` and load it with an `@font-face` that points at the local file, as `perplexity-05-answer` does. Today the render depends on Google Fonts being reachable.
2. **Snap the hairlines.** Either draw rules as 1 device px with `box-shadow: inset 0 0 0 var(--hair)` on boxes whose outer edges land on whole CSS px, or keep the content offsets in multiples of 0.625 (5/8 CSS) so borders fall on device pixels. Check with a column profile that the box, tab and footer rules and the reject border are each one pixel of the token colour.
3. **Fold the stray literals into tokens or name them:** `3px`, `-30px`, `18px`, `24px`, `11px`, `-2px`, `100px`, `#2b2b2b`, `#c9c5c1` and the dot gradient stops.
4. Optional: set the key chips in the body sans (Archivo) rather than Consolas, to match the reference "C".

## Evidence

- `05-fidelity-validation/comparisons/ramp-39-approval-review/` (overlay, diff, region crops, report.json, review-render.png)
- `05-fidelity-validation/difference-maps/ramp-39-approval/overlay-callouts.png` (numbered callouts), `crop-rec-text.png` and `crop-footer.png` (ref above, rec below)

## Re-review (round 2), 2026-12-03

### Verdict: **pass**

All three fixes are applied and verified in a fresh render. The rules the reference draws crisp are now single device pixels of the exact token colour. Every block edge and first-line top is still within 1 img px. The residuals are the three far edges the builder named and a native list marker. Both are explained and do not affect structure.

### Fresh render and integrity

- `node tools/shoot.mjs …/ramp-39-approval/index.html …/review-render.png 924 1031 1.6` (now `--disable-lcd-text`) gives 1478×1650, the same as `ref.png`. It is identical to the builder's `render.png` (mean diff 0.000). Output: `comparisons/ramp-39-approval-review2/`.
- Positioning: only `.footer { position: fixed; left:0; right:0; bottom:0 }`. No other `top/left/right/bottom`, and no `style=""`.
- Fractions: I searched with `[^0-9a-zA-Z][0-9]*\.[0-9]+`, which also catches `.5`. None inside `<style>` outside `:root`. The only matches elsewhere are SVG path and stroke geometry. No px or hex literal is left outside `:root`.
- New in the token block: `--hair 0.625`, `--tab-ul 1.875`, `--reject-w 97.5`, `--approve-w 157.5`, and ten `--snap-*` sub-pixel `translate()` offsets (−1…+0.875 px). These offsets place hairline boxes on device pixels at 1.6. They are render-scale artefacts, not part of Ramp's system, so **Phase 6 must not copy them**. `--snap-key-c: -0.5px, -1px` includes a whole-px nudge that would normally be layout. Accepted because it is ≤1 CSS px and named.
- Fonts: `fonts/archivo-latin-wght.woff2` loaded from `file://`, with no network request. CDP shows h1, body, tabs, buttons and now `.key` rendered in Archivo (web). ⌘/↩ still come from Cambria Math and Segoe UI Symbol (system).

### Fixes checked

| Round 1 fix | Result |
|---|---|
| 1 Self-host Archivo | **Done** (above). |
| 2 Snap hairlines | **Done** where it matters. Column/row profiles, ref → render: box left `#d2cecb` at 161 = 161; box right 1312 = 1312; box top 548 = 548; tab rule 470 = 470 with the underline 467–469 `#1a1919` in both; footer rule 1550 = 1550; reject left, top and bottom single `#cf491e` in both; select left and top single `#d2cecb`. |
| 3 Literals into tokens | **Done.** Nothing left outside `:root`. |
| 4 Key chip font | **Done.** "C" renders in Archivo (`r2-crop-footer.png`). |

### The builder's two open points

- **Three far edges are not one device pixel.** The box bottom is split `#f2f0ee` / `#ddd9d7` over 1239–1240 (ref: one `#d2cecb` at 1240). The reject right edge is split `#f5dad1` / `#d86d4b` over 996–997. The approve left edge is 20% at 1010 and full at 1011. The builder's explanation needs a correction: 432.5, 97.5 and 157.5 CSS are each a whole number of device px at 1.6 (692, 156, 252), so the size itself is not the obstacle. More likely Chromium rounds the far edge in CSS-px layout units after the snap translate. Either way the error is under 1 img px, the colour is conserved across the two pixels, and nothing else moves. **Accepted.**
- **"Approve" about 3 img narrower, possibly the self-hosted font.** Not a regression. The label's white ink spans 1075–1160 in ref (86 img), 1076–1158 in my round 1 render (83, Google-served font), and 1074–1157 now (84). It was already about 3 img narrow in round 1. The SSIM drop (.801 → .770) comes from the label starting 2 img further left, while pixels off fell (12.2 → 10.3%). This is Archivo-vs-Lausanne width, not the font file.

### Residuals (accepted, recorded)

- The list content moved about 2 img left relative to round 1. Emoji dot 218–240 vs ref 220–242, text start 246 vs 248, both ≈1.25 CSS. The native disc marker is now at 194–200 vs ref 200–206, 6 img (≈3.75 CSS) left; round 1 had it 3 img left. A doubled bullet shows faintly in the overlay (`r2-overlay-callouts.png`, callout 1). This is a glyph-marker difference, not a structural edge. Moving it would need a custom marker, which the builder showed jumps to 204. Optional polish: 1 px more `ul` padding.
- Words still drift 1–6 img inside lines (font).

### Scores (my render; SSIM / % off, round 1 → round 2)

header .886/6.3 → .886/6.1 · tabs .930/4.7 → .928/2.9 · rec-box .716/15.3 → .768/12.8 · rec-sentence .600/19.1 → .628/16.8 · findings .676/19.5 → .721/16.3 · details .918/5.2 → .918/4.8 · footer .887/5.8 → .920/3.9 · reject .675/17.3 → .767/11.2 · approve .801/12.2 → .770/10.3 · global .878/7.0 → .895/5.8.

Evidence: `comparisons/ramp-39-approval-review2/`, `difference-maps/ramp-39-approval/r2-overlay-callouts.png`, `r2-crop-footer.png`.
