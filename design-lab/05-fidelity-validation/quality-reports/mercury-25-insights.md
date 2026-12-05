# mercury-25-insights — Phase 5 review

Reviewer: independent (did not build). Date: 2026-12-03.

## Verdict: **pass with fixes**

Real layout on a re-measured old-shell system; shell, section bands, reading column and chart geometry ghost within ~1 CSS px, and the low text-region SSIM (.68–.72) is font texture with the same sizes and line breaks. Three concrete misses: the chart's dot grid is far too faint, the toolbar controls drift up to 4.5 CSS px, and the masked figures are drawn with the wrong bullet size and spacing.

## Integrity

| Check | Result |
|---|---|
| Positioning | Pass. `fixed` only on the command FAB (`right/bottom: var(--fab-inset)`); `absolute` only on the settings popover (`top: calc(100% + 4px)` from its anchor) and the notification dot. No `top:`/`left:` layout. |
| Fractional px | Pass. 0 fractional `px` in CSS. Fractional values only inside the chart/brush SVGs (data coordinates, declared in notes). |
| Token block | Pass. `:root` block; layout reads it (sidebar 209, row 34, toolbar 30/9, brush 45, reading column 402, section 24, cards 16/24). |
| Fonts / content | Pass. Inter self-hosted. No logos; masked values kept masked; "Mobbin Pte Ltd", "CL" are Mobbin placeholders; "Uphold"/"Amazon" appear as plain text chips (no marks). |

## Fresh render

`node tools/shoot.mjs …/mercury-25-insights/index.html …/comparisons/mercury-25-insights-review/review-render.png 1440 904 1.3333333` → 1920×1205 = `ref.png`. `InterLocal 100 900 loaded`. Pixel-identical to the builder's `render.png`.

## Regions (my render; SSIM / % px off >24)

| Region | SSIM | % off | Eye check |
|---|---|---|---|
| sidebar | .931 | 4.18 | rows, rules, rail and bookmark pill aligned (`sidebar-stack.png`) |
| page-title | .716 | 12.9 | "Insights" ink 234–316.5 in both (size right); descender 2 px shorter (font) |
| **toolbar** | .740 | 6.25 | **control edges drift up to 4.5 CSS px** |
| timeline-brush | .872 | 8.08 | month labels and selection box aligned |
| figures | .873 | 5.72 | columns right; **masked bullets wrong** |
| trend-sentences | .715 | 15.49 | same line breaks, 23 px pitch matches; font texture |
| chart | .927 | 1.65 | bars/line/axis aligned; **dot grid ~5× too faint** |
| disclaimer | .684 | 16.89 | font texture |
| settings-menu | .833 | 9.53 | box and rows aligned |
| global | .911 | 3.88 | |

## Problems, ranked

1. **Chart dot grid much too faint** (`difference-maps/mercury-25-insights/dotgrid-stack.png`, 2× zoom). Ink sum (Σ 255−L) in 80×80 image-px empty chart patches: ref 4072 / 2197 / 2361, rec 585 / 436 / 439, so ~5–7× less ink. Positions match. This is the chart's main texture and the notes do not mention it. **Fix:** raise the dot radius and/or darken the dot fill until patch ink is within ~20% of ref.
2. **Toolbar controls drift** (`title-toolbar-stack.png`). Top-border runs (CSS, corners excluded) ref vs rec: Saved views 238.5–367.5 / 239.3–366.0 · Filters 396.0–465.8 / 396.8–468.8 · Mar 14–Today 485.3–608.3 / 489.8–609.8 · All Cashflow 627.8–738.0 / 630.8–741.8. Widths are off by −1.5, +2.2, −3.0, +0.8 CSS, so later left edges shift by up to 4.5 CSS. The notes say "2–4 image px"; it is up to 6. **Fix:** fit the toolbar label tracking (or padding 12→ measured per side) so each control's width is within 1 px; Filters is too wide, Mar 14–Today too narrow.
3. **Masked figures** (`figures-stack.png`). Reference: a heavier `$` and small, tight bullets (Money in: `$` + six dots ≈ the width of five rec dots). Recreation: light `$`, large bullets at .2em tracking. **Fix:** `.fig .val` bullets smaller (≈.6em) with less tracking; Net `$` weight ~500.
4. Lower card top is 844 vs ref 843 (section rule 819 + 1 + 24). Within tolerance; noting only.

## Builder's "differences and causes" (spot-check 3)

- Trend sentences/title/disclaimer low SSIM = font substitution: **holds** (same breaks, same pitch, same x starts; `trends-stack.png`).
- Toolbar drift "2–4 image px" from Inter word widths: **partly holds** (cause plausible) but understated: up to 6 image px.
- Chart lower than traced because of gradient approximations: **incomplete**. The bigger cause is the dot grid's missing ink (problem 1).

## Token spot-check (re-measured from `ref.png`, ÷1.3333)

| Token | Builder | Mine | |
|---|---|---|---|
| `--sidebar-w` 209 | edge 208.5 | darkest column img 278 → 208.5 (incl. edge = 209) | ok |
| `--ctl-h` 30 / toolbar top 136 | 136.4–166.4 | Saved views border rows img 181–221 → 135.75–165.75 | ok |
| section rule / `--section-gap` 24 | rule 819, cards 843 | rule img 1092 → 819.0; card top img 1124 → 843.0 | ok (rec card at 844, 1 px low) |

Surfaces (mode, ref / rec): sidebar `#fbfcfe`/`#fafbfd`, bookmark active `#edeef2`/`#ecedf1`, Export fill `#f0f1f5`/`#eff0f4`, segmented bg `#fbfcfe`/`#fafbfd`: all within 1–2 levels.

## Evidence

`05-fidelity-validation/comparisons/mercury-25-insights-review/` and `05-fidelity-validation/difference-maps/mercury-25-insights/`: `dotgrid-stack.png`, `title-toolbar-stack.png`, `toolbar-right-stack.png`, `figures-stack.png`, `trends-stack.png`, `chart-stack.png`, `brush-stack.png`, `sidebar-stack.png` (reference / recreation / 50% overlay).

## Re-review (round 2), 2026-12-03

### Verdict: **pass**

Rebuilt at **1.2698** (viewport 1512×949, `render.png` 1920×1205), so I reviewed it fresh. The scale is justified: `SCALES.md` and the builder's `scalematch.py` match the sidebar to Mercury 01 at k = 1.000, and the rebuilt sidebar (220) and section rule land on the reference rows (below).

**Integrity: pass.**
- `fixed` only on the command FAB. `absolute` only on the settings popover (`top: calc(100% + 3px); right: 0` from its anchor) and the bell dot.
- A grep for fractional px, including values without a leading zero, finds 0 matches. All `:root` tokens are whole px. Fractional coordinates appear only inside the chart and brush SVGs (data).
- No `text-stroke` or `transform`. Small negative margins (−2 ×3, −1) as in round 1.
- Inter self-hosted and loaded. No logos.
- `index.html` is generated from `src.html` (the 1.3333 source) by `tools/scale_convert.py`. This is documented in the notes; `index.html` is what I reviewed.
- Finding, not a fail: the five toolbar controls now have fitted fixed widths (`--ctl-w-saved` 141 … `--ctl-w-compare` 141) instead of content widths. They are whole-px tokens, but they are per-instance fits, so Phase 6 should not read them as a system value.

**Fresh render:** `node tools/shoot.mjs …/index.html …/comparisons/mercury-25-insights-review2/review-render.png 1512 949 1.2698413`. Output is 1920×1205 = ref, pixel-identical to the builder's render.

| Region | SSIM | % off |
|---|---|---|
| sidebar | .943 | 3.53 |
| page-title | .709 | 12.30 |
| toolbar | .856 | 5.14 (was .740) |
| timeline-brush | .875 | 7.51 |
| figures | .889 | 4.68 |
| trend-sentences | .713 | 14.07 |
| chart | .928 | 1.73 |
| disclaimer | .767 | 12.69 |
| settings-menu | .845 | 7.88 |
| global | .918 | 3.50 |

**Structure (CSS, ref / rec):**
- Sidebar edge 218.9 / 218.9 (220 with border).
- Toolbar controls 142.5–174.8 / 143–175.
- Section rule 859.95 / 860. Lower card top 885.15 / 886.
- Trend-sentence line tops are all within 0.8 over 12 lines (380.4 … 692.2 / 693.0).
- Overlays checked by eye: `r2-top-stack.png`, `r2-toolbar-stack.png`, `r2-figures-stack.png`, `r2-body-stack.png`, `r2-sidebar-stack.png`.

**Round-1 fixes:**
1. Dot grid: **fixed.** Ink in my three patches: ref 4072 / 2197 / 2361, rec 2928 / 2043 / 2136. Two are within 10%; the first patch, which includes a darker sixth-row line, is 28% under. `r2-dotgrid-stack.png` reads the same by eye.
2. Toolbar drift: **fixed.** In the overlay the box borders ghost within about 1–2 img px (`r2-toolbar-stack.png`). Top-border runs differ by at most 2.4 CSS at the rounded ends, but mid-height borders match. The labels and chevrons inside still shift 2–3 img px (glyph widths).
3. Masked figures: **fixed** for Money in/out. Ink boxes are 645.7–727.6 / 645.7–728.4, with small, tight dots.

**Accepted as font substitution:** the Net "$" is still lighter and shorter than Mercury's (ink 303.2–334.7 vs 306.3–333.9, 2/3 of the ink) despite weight 500. The dots after it match in width (281.1–324.4 / 281.1–323.7), so the figure size is right and the difference is the `$` glyph. Optionally try weight 600 for that one glyph; it does not block a pass.

**Token spot-check at 1.2698:**
- `--sidebar-w` 220: ref edge 218.9 + border.
- `--ctl-h` 32 / toolbar top 143: ref 142.5–174.8.
- `--section-gap` 25: rule 859.95 → card 885.15 = 25.2.
