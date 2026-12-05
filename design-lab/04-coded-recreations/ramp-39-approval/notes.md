# ramp-39-approval

Reference: `01-reference-library/ramp/39-ai-request-approver-recommendation.png` (1478×1650, palette PNG, so sampled colours are exact).

- **Scale:** M: 1.60 (`01-reference-library/ramp/index.md` calibration). **Viewport 924×1031 CSS at DPR 1.6** → render 1478×1650, same as `ref.png`.
- **Crop:** none. Not a Mobbin image and there is no band. The only overlay is a **mouse pointer** at about (682, 1625–1650) img, inside the sticky footer below "Ask Ramp"; cropping it would cut the footer, so it stays in `ref.png` and is not recreated (it shows in the diff).
- **Regions:** `regions.json` = the Phase 3 file unchanged (no crop).

## Font substitution

Ramp uses Lausanne (E: TWK Lausanne). Free candidates fitted by ink width of 7 full body lines (`scripts/fontfit.mjs`, canvas measureText, SCALE 1.6), then checked against x-height / ascender (`scripts/metrics.mjs`):

| Face | Size fitting the 7 lines | Spread | Note |
|---|---|---|---|
| **Archivo** | **14.10** | 0.29% | asc 10.3 / x 7.47 CSS vs M: 10.0 / 7.5; fits every label at ~14.0–14.6 |
| Inter | 13.01 | 0.33% | needs an off-grid 13 px; title cap too small |
| Arimo | 13.90 | 0.37% | x-height 0.45 em, far too low |
| Inter Tight | 14.44 | 0.38% | x 7.9 / asc 10.5, slightly tall |

Chosen: **Archivo** (Google Fonts, 400–700). Fit: body lines end within −6…+10 img px (≤ 6 CSS px over ~640 CSS) of the reference after +0.06 px tracking; word positions inside lines drift by up to ~4 CSS px because glyph widths differ word by word. Display sizes are set slightly tight to match widths: title 40 px −0.0116em, headings 20 px −0.015…−0.022em, Findings 16 px −0.03em (Lausanne is narrower at display sizes than Archivo).

## Measurements used (img px → CSS at 1.6)

- M: logo circle x 161–263, y 20–121 → 64.4 at (100.6, 12.5). Replaced by a neutral grey circle `#2b2b2b` (ref `#242e40`).
- M: content left edge 161 → 100.6. Box 161–1312 × 548–1240 → 720 × 433.1, border `#d2cecb` 1 img px (0.625 CSS), fill `#fcfbfa`, radius 0.
- M: baselines eyebrow 193, title 266, requested 344, Options ≈327, tabs 438, select 605, Recommendation 683, body 738 + 32n (pitch 20 CSS), Findings 851, bullets 885 + 32n (no gap between items), Details 1353, Entity 1427, Vendor 1504, footer labels 1608.
- M: tab underline x 163–310, y 467–469 (92.5 × 1.9 CSS, `#1a1919`); tab rule y 470 `#e9e5e2` to x 1312.
- M: select 188–451 × 575–625 → 164.4 × 31.25, border `#d2cecb`, white; 16.25 CSS inset from the box.
- M: bullets "•" x 200, emoji dot 220–243 (14.4 CSS; yellow `#ffd901`, green `#05b304`, drawn as radial-gradient circles), text x 248, wrap indent x 221.
- M: Details chevron x 115–129; Entity/Vendor icon x 161–179, label x 200, value x 498; globe 779–802.
- M: footer rule y 1550 `#e9e5e2`, full width. Reject 841–996 × 1569–1632 → 97.5 × 40, border `#cf491e`, text `#b74018`. Approve 1010–1261 → 157.5 × 40, fill `#24863e`, white text; key chips 1176–1203 and 1207–1235 (17.5 CSS, white, border `#d2cecb`). Comment key chip 260–288 × 1585–1614, fill `#f4f2f0`, border `#e9e5e2`.
- M: ink `#1a1919`, secondary `#6d6a68`.
- E: weights: body 400, verdict 650, headings 500 (darkness proxy 0.44 vs body 0.35).
- E: line breaks are forced with `<br>` to the reference's wraps (substitute widths would otherwise re-wrap).

## Deviations

- Name "Oscar Martinez" → "Ollie Marquand" (same length). AWS logo → grey circle.
- Icons hand-drawn inline SVG (chevrons, check, ban, speech bubble, arrow, globe, entity, storefront, kebab); ⌘ and ↩ are text glyphs from the system font.
- Emoji dots approximated by gradients (the reference shows Apple-style emoji).
- Mouse pointer not recreated.

## Iteration log (per-region SSIM / % pixels off >24)

1. First build: header .899/5.8 · tabs .967/4.2 · rec-box .689/16.0 · rec-sentence .583/19.6 · findings .661/20.0 · details .878/6.3 · footer .885/6.0 · reject .666/18.4 · approve .856/11.6 (global .872).
2. Body +0.06 px tracking, headings tightened and moved −1.9 CSS, title tracking −0.0156→−0.0116em, requested/options/tabs/entity rows moved 1.2 CSS.
3. Key chips radius 2 + heavier bottom edge, smaller kebab dots: header .901/5.9 · tabs .978/4.0 · rec-box .695/15.8 · rec-sentence .622/18.4 · findings .646/20.2 · details .894/5.7 · footer .883/6.0 · reject .666/18.4 · approve .850/11.7 (global .875).

## Real-layout rebuild (method step 7, 2026-12-03)

The iterations above were a traced build (absolute positions at fractional px; kept as `scripts/traced-index.html`). `index.html` is now flow + flex + grid from a token block; the only positioned element is the fixed decision footer (it floats over the scrolling page). The only fractional value is the hairline token.

Tokens (CSS px at 1.6; evidence):
- Type (Archivo): body 400 14/20 +0.004em (M: line pitch 32 img = 20; width fit 14.10); small 400 12/16 (select label, fit 12.4); h3 500 16/24 −0.03em (Findings, fit 15.5); h2 500 20/28 −0.015em (Recommendation 19.5, Details 19.3); eyebrow 400 20/28 −0.007em (19.7); title 400 40/50 −0.012em (cap M: 28.75); strong 650 (E:).
- Colour (exact, palette PNG): ink #1a1919, ink-2 #6d6a68, page #fff, well #fcfbfa, key #f4f2f0, line #d2cecb, line-soft #e9e5e2, approve #24863e, reject line #cf491e / ink #b74018; hairline 0.625 (1 img px).
- Space: 2, 6, 8, 10, 12, 14, 16, 20, 24, 26, 48. Column 720 at x 101 (M: 161–1312 img = 720 CSS at 100.6). Logo 64; control 32 (M: 51 img); button 40 (M: 64 img); key chip 18; detail row 48 (M: pitch 77 img); label column 210 (M: value x 311.25 − 101); footer 62 (M: rule y 1550 → 969); icons 14.
- Structure: tabs pad 12/16 with 2 px underline over the hairline; box pad 16; h2 +16, p +12, h3 +8, list continuous at 20 (no item gap, M:); section gap 48; footer = column ± 8.

Accepted differences (system value kept, finding noted):
- Tabs: 14 px Archivo is ~3 img narrower than the reference tabs (Lausanne tab labels fit 14.5); underline 145 vs 148 img.
- List marker: the native disc lands at x 197 img vs 200 (−1.9 CSS); a custom marker with spaces jumps to 204, so the native one is kept.
- Details heading 2 img high and vendor row icon 2 img low: section gap 48 and row 48 kept.
- Natural wrapping (no forced breaks) reproduces every line break of the reference.

Real-layout scores (vs traced iteration 3): header .886/6.3 (.901) · tabs .930/4.7 (.978) · rec-box .716/15.3 (.695) · rec-sentence .600/19.1 (.622) · findings .676/19.5 (.646) · details .918/5.2 (.894) · footer .887/5.8 (.883) · reject .675/17.3 (.666) · approve .801/12.2 (.850) · global .878 (.875).

Remaining: every block edge, rule, button box and first-line baseline sits within ~1 img px (`bands.py` on both images). The low text-region scores are glyph-shape and per-word advance differences from Archivo vs Lausanne (words ghost by 1–6 img px along each line); reject/approve scores are label glyphs plus the ⌘/↩ glyph shapes. The pointer adds diff in the footer.

Comparisons: `05-fidelity-validation/comparisons/ramp-39-approval/`.

## Phase 5 fix round (2026-12-03)

Renders and scores now use `tools/shoot.mjs` with `--disable-lcd-text` (greyscale AA). "Before" is the reviewer's table (`scripts/report-prefix.json`, LCD text). A control render (an intermediate version, LCD text on vs off) differed by ≤0.002 SSIM per region, so the deltas below come from geometry, not AA.

| Fix | Status |
|---|---|
| Self-host Archivo | Done. `fonts/archivo-latin-wght.woff2` (Google Fonts v25, latin, wght 400–700, OFL) via `@font-face`; no network font. |
| Hairlines on one device px | Done for every edge the reference shows crisp: box top/left/right, select top/left, tab rule (470) with underline 467–469, footer rule (1550), reject left/top/bottom, Comment chip left/top. All are inset `box-shadow`s of `--hair` (0.625 = 1 img px) plus a `--snap-*` translate in the token block, swept until the profile matched `ref.png` pixel for pixel. |
| Literals into tokens | Done. `--dot-gap`, `--outdent`, `--approve-pl`, `--kebab-w`, `--t-key`, `--dot-drop`, `--page-end`, `--mark`, `--key-edge`, the gradient colours, `--ul-w`, `--chev-in`. No px or hex literal is left outside `:root`; no fractional px outside it. |

Not crisp, accepted: the box bottom (img 1240, split 240/218 across 1239–1240), reject right edge (996/997), approve left edge (1010 at ~20%). Each is the far edge of a box whose size is not a multiple of 5 CSS px (box 432.5, reject 97.5, approve 157.5 CSS); Chromium lays sizes out in whole/LayoutUnit steps, so near and far edges cannot both land on device px. Width tokens 97.25–97.875 and 157.75–158 were tried; none moves the far edge onto a pixel without moving the near one off.

Layout corrections found while snapping:
- The tab underline is now an inset shadow (no border), so `.tab` bottom padding is `12 + --tab-ul` to keep the same height; a first attempt with 13 moved everything below up 1.4 img and cost ~0.05 SSIM in the box.
- `.rec p` margin 12 → 13 (`--s13`): paragraph and list rows were 1–2 img high (ref p at 722, render 721/753 vs 755). Box bottom padding 17 → 16 keeps the box end at 1240.
- `--snap-approve` −0.25: the explicit width had moved Approve 0.6 img right.

Scores (SSIM / % px off >24), before → after:

| Region | Before | After |
|---|---|---|
| header | .886 / 6.28 | .886 / 6.05 |
| tabs | .930 / 4.66 | .928 / 2.88 |
| recommendation-box | .716 / 15.29 | .768 / 12.78 |
| recommendation-sentence | .600 / 19.08 | .628 / 16.78 |
| findings-list | .676 / 19.53 | .721 / 16.31 |
| details | .918 / 5.22 | .918 / 4.79 |
| sticky-footer | .887 / 5.81 | .920 / 3.92 |
| reject-button | .675 / 17.25 | .767 / 11.22 |
| approve-button | .801 / 12.23 | .770 / 10.34 |
| global | .878 / 6.95 | .895 / 5.77 |

Approve SSIM fell while its pixels-off fell: the "Approve" label renders ~3 img narrower than the reference (84 vs 87 img) and ~1 img left; the glyph edges no longer coincide. Cause not isolated (candidate: the self-hosted v25 file vs the CSS2-API file served before). Tabs SSIM −0.002 is the same label-width effect; its pixels-off fell by 40%.

**For Phase 6: do not copy the snap tokens.** The ten border-snapping nudges (`--snap-rec`, `--snap-select`, `--snap-tabs`, `--snap-tab-on`, `--snap-foot`, `--snap-row`, `--snap-reject`, `--snap-approve`, `--snap-key-c`, `--snap-keys`) and the fractional `--reject-w`/`--approve-w` correct for rendering at device scale 1.6 against this one screenshot. They are not design values. At any other DPR, or on a live page, they are wrong. A production build uses whole-px borders and no translates. (Reviewer request, round 2.)
