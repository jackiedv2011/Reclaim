# perplexity-05-answer: Phase 5 review

Reviewer: independent (did not build it). Date 2026-12-03.

## Verdict: **pass with fixes**

This is the strongest of my three. The fonts are self-hosted. The token block is clean, with no positioning and no fractional px. The shell edges (sidebar rule, header rule, composer box, rail cards) sit within 1 img px. All 21 answer lines I checked start within 0–1 img px vertically and 0–1 horizontally. The colours are within 1 level. One visible component detail is missing: the composer's drop shadow. Two small offsets the builder accepted are worth fixing. Everything else is font substitution.

## Integrity

| Check | Result |
|---|---|
| No tracing | **Pass.** No `position`, no `top`/`left`/`right`/`bottom`, no `style=""` attributes (grep). Grid, flex and flow throughout. |
| Fractional px | **Pass.** None anywhere. |
| Token block used | **Pass.** `:root` holds type, weights, surfaces, inks, spacing, radii and sizes, and the layout uses them. About 30 px literals remain outside it, mostly component-local `5/6/9/10/13px` gaps that the notes list as measured misses, plus 5 colour literals (`#cfccc6`, `#b9a57a`, `#8f8d89`, `#000`, `#fff`). That is acceptable. Optional tidy-up only. |
| Free fonts | **Pass.** Geist (OFL) and IBM Plex Mono (OFL), **self-hosted** in `fonts/`. |
| Fonts loaded in my render | **Pass.** `document.fonts` shows GeistSub 100–900 and PlexMonoSub 400 loaded from `file://`. CDP shows p, h3, li and span rendered in "Geist (web)" and the pills in "IBM Plex Mono (web)". My render is pixel-identical to the builder's `render.png` (mean diff 0.000). |
| Logos, names, photos | **Pass.** "Alex Smith" and photo → "Dana Moore" and a grey circle. The logo, favicons and badge emoji are grey marks. The model chip text is visible demo text in the reference. |

## Render

`node tools/shoot.mjs …/perplexity-05-answer/index.html …/review-render.png 1512 949 1.2698412698` gives 1920×1205, the same size as `ref.png`. Output: `05-fidelity-validation/comparisons/perplexity-05-answer-review/`.

## Region table (my render; SSIM / % px off >24)

| Region | SSIM | % off | Judged by eye |
|---|---|---|---|
| sidebar | .964 | 2.1 | Rule 253/252. Nav label tops within 0–1, starts within 1. |
| header | .917 | 3.7 | Rule 69/70. Header buttons' top and bottom edges match. The split-view icon fill is dark where the reference's is light grey (L 25–64 vs 189–207). |
| answer-column | .762 | 13.1 | 21 line bands: tops +0/+1, starts 0/±1, ends −6…+8 (glyph widths). |
| section-heading | .714 | 21.7 | Tops and extents match (168–182, 406–957 in both). The score is sub-pixel glyph phase on one medium line. |
| paragraph-with-pill | .662 | 18.0 | Lines and pills in place. Word drift inside lines. |
| bullets-with-pills | .775 | 12.8 | Bullet text starts at 455/455 and wrap indent at 430/429. Pills within 1–2 img. |
| answer-actions | .903 | 4.9 | "20 sources" within 1. The more-dots icon is 5 img wider on the left (1288 vs 1293). |
| sources-rail | .943 | 2.1 | Cards and labels within 0–2. Values "20"/"35s" are 4–5 img left. |
| composer | .939 | 2.6 | Box 399/400 to 1312/1313, top and bottom match. **No drop shadow.** |
| global | .910 | 5.1 | |

## Problems, ranked by how much they hurt fidelity

1. **Composer drop shadow missing.** In the reference, the canvas darkens toward the composer on every side: below it, rows run 233, 221, 232, 239, 241 … 248 against a 249 canvas, a reach of about 12 img (≈9 CSS); above it they run 247 → 242; to its left 246 → 240. The recreation goes straight from canvas (249) to the border. The composer therefore reads flatter and less raised than in the reference (callout 1, `crop-actions-composer.png`).
2. **Glyph drift inside lines** (Geist for FK Grotesk Neue). Line ends land −6 to +8 img off. Accepted: the size (16/26), weights (380/470) and every line break match (callout 5).
3. **Rail values 4–5 img (3–4 CSS) left** ("20" 1803–1823 vs 1807–1827). The builder kept a 12 px gap where the reference needs about 9 (callout 2).
4. **Icon drawings:** the more-dots icon is 5 img wider, and the split-view icon fills its pane dark where the reference uses a light-grey fill (callouts 3 and 4).
5. **"time" pill 4–5 img off** (line-length drift). Pill glyphs are Plex Mono, not the reference mono. Accepted.

## Builder's explanations: spot-check of 3

- "Rail values sit 3 CSS px left with a 12 px gap": **holds** (4 img on "20", 4–5 on "35s").
- "Action icons sit about 2 CSS px left because my dots art is 16 wide against 12": **holds** (left edge 1288 vs 1293, right edge 1306 vs 1307).
- "All 22 answer baselines within 1 img px": **holds** for the 21 bands I measured (dy 0 or +1).

## Token checks (re-measured from ref.png)

| Token | Builder | Mine | Result |
|---|---|---|---|
| `--composer-w` 720 | 400–1313 img | transitions at 399 and 1312 on row 1100: 914 img ÷ 1.2698 = **719.8** | ✓ |
| `--lh-body` 26 | pitch 33 img | band tops 207 → 240 → 273: **33 img = 26.0** | ✓ |
| `--sidebar-w` 200 | rule 253 | rule transition at col 253: 253 ÷ 1.2698 = **199.2**, so the rule pixel is 199–200 | ✓ |
| `--header-h` 56 | rule y 70 | rule transition at row 69 (cols 1400) → 54.3–55.1, so 55 + rule | ✓ |
| colours | canvas `#f9f9f7`, sidebar `#f1f1ed`, raised `#fdfbf9`, fill `#ebe9e3` | ref modes `#f9f8f6`, `#f1f0ec`, `#fcfbf9`, `#ebe8e3` (≤1 level off, JPEG) | ✓ |

## Fixes (concrete, small)

1. **Add the composer shadow:** about `box-shadow: 0 2px 12px rgb(0 0 0 / 4%)` as a token (`--shadow-composer`). Tune until the column profile below the composer runs ≈233/221/232/239/241…248 like the reference.
2. **Rail value gap:** set the value-to-chevron gap to the measured ≈9–10 px (a named component value) so "20"/"35s" land at img 1827.
3. **Icons:** redraw the more-dots icon 12 px wide (it centres on 1300) and give the split-view icon the reference's light-grey pane fill.
4. Optional: move the 5 stray colour literals into the token block.

## Evidence

- `05-fidelity-validation/comparisons/perplexity-05-answer-review/` (overlay, diff, region crops, report.json, review-render.png)
- `05-fidelity-validation/difference-maps/perplexity-05-answer/overlay-callouts.png` (numbered callouts); `crop-actions-composer.png`, `crop-bullets-pills.png`, `crop-header.png`, `crop-sidebar-foot.png` (ref above, rec below)

## Re-review (round 2), 2026-12-03

### Verdict: **pass**

All three required fixes are applied and verified. The shadow now follows the reference's falloff, the rail values sit exactly on the reference, and the action icons line up. The builder's two deviations from my suggestions (8% / 10px shadow; white icon fill) are better than what I asked for. Remaining differences are font substitution and icon stroke weight.

### Fresh render and integrity

- `shoot.mjs` (now `--disable-lcd-text`) at 1512×949, scale 1.2698412698, gives 1920×1205, the same as `ref.png`. It is identical to the builder's `render.png` (mean diff 0.000). Output: `comparisons/perplexity-05-answer-review2/`.
- Positioning: no `position` and no `top/left/right/bottom`. No `style=""`.
- Fractions: `[^0-9a-zA-Z][0-9]*\.[0-9]+` finds one match inside `<style>` outside `:root`: `rgba(0, 0, 0, .25)` in the truncated pill's fade mask (an alpha, not px). Everything else is SVG geometry. No fractional px anywhere.
- About 25 whole-px component values and 5 colours are still outside `:root`. I marked that optional in round 1, and it is unchanged. Acceptable.
- Fonts self-hosted, as in round 1.

### Fixes checked

| Round 1 fix | Result |
|---|---|
| 1 Composer shadow | **Done.** It is `--shadow-composer: 0 2px 10px rgb(0 0 0 / 8%)`, not my 4% / 12 px. Profiles, ref vs render, show it matches. Below (col 800 from 1178): ref 233 221 232 239 241 243 244 244 245 247 vs rec 237 227 236 238 239 240 241 242 244 245. Above: ref 247→242 vs rec 248→242. Left (row 1120): ref 247→240 vs rec 248→240. Right: ref 241 239 245 243 246 vs rec 234 240 241 242 244. Peak darkness is within about 6 levels, and the reach is the same (about 12 img). My 4% would have been too faint. **Builder's value accepted.** |
| 2 Rail value gap | **Done.** "20" spans 1807–1827 in both, and "35s" 1799/1798–1827. Exact. |
| 3 More-dots icon | **Done.** 1293–1307 in both. |
| 3 Split-view icon | **Done as white, and the builder is right.** My round 1 "light grey" reading came from column 1762, which sits on the antialiased inner edge of the left stroke (192 for 12 rows). Row 35 across the pane interior reads 255 246 247 247 247 251 in ref, i.e. canvas-or-lighter, not grey. White (255) is 8 levels lighter than the ref interior's 247 mode, which is small. Ink box 1759–1774 vs 1760–1775. The reference strokes are lighter (L 40–93) than the render's (25), a stroke-weight detail I don't require a fix for. |
| 4 Colour literals (optional) | Not done. Not required. |

### Note

"20 sources" now ends 3 img left (1118 vs 1121; round 1: 1121). The builder moved its margin to keep it in place after the icon group shifted. Within the ~2 CSS tolerance; glyph width.

### Scores (my render; SSIM / % off, round 1 → round 2)

sidebar .964/2.1 = · header .917/3.7 → .919/3.7 · answer-column .762/13.1 = · section-heading .714/21.7 = · paragraph-with-pill .662/18.0 = · bullets .775/12.8 = · answer-actions .903/4.9 → .901/4.7 · sources-rail .943/2.1 → .966/1.6 · composer .939/2.6 → .941/2.6 · global .910/5.1 → .911/5.1.

Evidence: `comparisons/perplexity-05-answer-review2/` (overlay checked by eye: shell, answer lines and rail ghost cleanly; only in-line word drift remains), `difference-maps/perplexity-05-answer/r2-crop-actions-composer.png`.
