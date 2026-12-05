# perplexity-05-answer: notes

Reference: `01-reference-library/ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg` (Mobbin, 1920×1325). Internal exercise only.

## Files

- `ref.png`: reference cropped to 1920×1205 (Mobbin band starts at y 1205: row-mean luminance jumps 245.7 → 46.4).
- `regions.json`: copy of `03-targeted-references/regions/05-answer-inline-citations-sources-usage.json` (no shift needed; crop only removed the bottom band).
- `index.html`, `fonts/` (self-hosted Geist variable and IBM Plex Mono 400, latin subsets from Google Fonts), `render.png`.
- `scripts/`: `measure_ref.py` (rules, card and button edges), `segs.py` (text segments), `pills.py` (citation pill boxes), `fontfit.mjs` / `sizefit.mjs` (fit free fonts to reference ink widths in Chromium).

## Scale and viewport

- **Scale M: 1.2698 (1920/1512), not the README's E: 1.333.** Evidence: at 1.2698 the measured edges land on whole CSS px, at 1.333 they do not:
  - sidebar right rule at img x 253 → 199.2 CSS (sidebar 200 incl. border); at 1.333 → 189.8
  - header rule at img y 70 → 55.1 CSS; at 1.333 → 52.5
  - paragraph line pitch 33 img (measured over 3 lines, several paragraphs) → 26.0 CSS; at 1.333 → 24.75
  - composer outer x 400–1313 img → 315.0–1034.0 CSS = **720** wide; at 1.333 → 686
  - body text fits a 16 px font (see fonts); at 1.333 it would be 15.2 px
  - matches the Perplexity index note (viewport 1512×945 downsampled to 1920).
- **Viewport 1512 × 949 CSS** (1205 / 1.2698 = 949.0). Render: `node tools/shoot.mjs 04-coded-recreations/perplexity-05-answer/index.html 04-coded-recreations/perplexity-05-answer/render.png 1512 949 1.2698412698` → 1920×1205, same as `ref.png`.
- Consequence for C21: the answer column here is the 720 CSS composer width, and the text column starts at 320 CSS (img 406.5). The reference map's "667 CSS" and C21's "≈672" come from the 1.333 conversion and should be re-read as ≈700–720.

## Fonts (substitutions)

- **Body/UI: FK Grotesk Neue (proprietary) → Geist (variable, free).** Fitted with `scripts/fontfit.mjs` on 8 full lines of body text (ink widths 269–885 img px). Ranked by consistency of implied size; at 16 px Geist 400 is +2 to +16 img px wide (+0.3% to +1.9%). Other close fits: Instrument Sans (+0.0 to +1.2%), Hanken Grotesk (−0.7%), Figtree / Funnel Sans (−0.9%). Geist chosen for x-height: reference x/em M: 0.541 (x-height 8.66 CSS on a 16 px line, `typemeasure`), Geist 0.53, Instrument Sans 0.51, Hanken/Figtree 0.50; ascender ref 0.74 vs Geist 0.71. Shapes: single-storey g, straight-tailed y in both.
- Final settings (real-layout build, see Tokens): two weights only, regular 380 and medium 470; body 16/26 with tracking −0.003em; headings 16/20 medium with tracking −0.029em (FK Medium is narrower than Geist Medium: Geist 500 fits the heading width at 14.9 px); UI text 14/20 (title medium, nav/rail/footer/"20 sources" regular); badge 12 px 500; citation 10/20 mono. (The traced build used 440/370 for title/UI and 15 px for "20 sources"; folding them into the two weights and the 14 px size cost nothing measurable, and "20 sources" fits 14 px better: ink 89 img px vs 94 at 15 px.)
- Weights were set by darkness (`typemeasure` stem darkness) on a render taken at 2x and downsampled to 1920 wide to mimic the Mobbin pipeline: body 0.321 vs ref 0.314, heading 0.388 vs 0.375, title 0.347 vs 0.334, nav/rail 0.373/0.340 vs 0.344/0.371 (the two reference greys of the same style differ by 8%, so that is the noise floor).
- **Citation pills: Perplexity's mono (looks like Berkeley Mono) → IBM Plex Mono 400.** All monos fit "health.harvard" (105 img px ink) at ≈10.05 px, so the size is 10 px; Plex Mono chosen by eye for the footed `r` and curved `t` tail (side-by-side of 16 free monos).
- Grayscale antialiasing: Chromium on Windows rendered LCD colour fringes (25% of text pixels with chroma > 30; the reference has 0%). Rounds 4–5 worked around it with `will-change: transform` on the text containers. From round 6, `tools/shoot.mjs` launches Chromium with `--disable-lcd-text`; a render with and without the CSS workaround was pixel-identical (mean diff 0.000, 0% fringed pixels), so the workaround is removed.

## Measurements used (img px → CSS at 1.2698)

Shell
- M: canvas #f9f9f7 (mode, main area); sidebar #f1f1ed, right rule #e1dfdb at x 253; header rule #e9e9e7 at y 70 (header 55.6 incl. rule).
- M: selected nav fill #ebe9e3, x 10.5–243.5 / y 124–174.5 → 8.3–191.8 × 97.6–137.4 (184 × 40), radius E: 10.
- M: nav label baselines 102, 155, 206, 258, 310, 362 → pitch 52 img = 40.95 CSS; labels at x 62 → 48.8; icons x 25–46.
- M: sidebar footer rule y 1081 → 851.3; avatar ⌀ 34 img ≈ 26.8 CSS; "Add your team" baseline 1175.
- M: header buttons x 1690–1735 and 1745–1790 (36 × 32, top 12), Share x 1801–1905 → 1418.3–1500.6 (82 × 32), fill #29251f; 8 px gaps, 12 px right margin. Back arrow ink x 283–295; title ink x 321 → 252.8; badge box x 638–815 / y 20–50 → 502.4–641.8 × 15.7–39.8 (139 × 24), fill ≈#fbf2e3, border ≈#ede3cf, text ≈#5a4a22.

Answer column
- M: text left ink 406–408 → 320 CSS; longest line ink right 1292 → 1017 CSS. Line pitch 33 img = 26 CSS.
- M: baselines (img) 99 132 | h3 182 | 221 254 287 | li 330 374 | h3 423 | li 462 495, 539 572, 615 646 | h3 697 | 737 770 803 | 856 889 922.
  → gaps: p→h3 13.4, h3→p 4.7, p→ul 7.9, li→li 8.6, ul→h3 12.6, p→p 15.7 (CSS, box to box with 26 px lines).
- M: bullet dot x 430–435 (⌀ ≈4.7 CSS, centre 340.6), bullet text x 455.5 → 358.7.
- M: pills (6 measured): height 25–26 img = 20 CSS; heart 50 × 26 at x 840 y 114; health.harvard 119 wide (93.7 CSS); nutrition… 202 wide = 159 CSS, truncated with a fade; pill top = line baseline − 15 CSS; pill text baseline 1.6 CSS above line baseline; gap from preceding ink 6–7 img ≈ 4.3 CSS; fill M: #ebe9e3 (L 231–233), text #3b3833; text inset 7 img each side → padding ≈4.6 + bearings.
- M: action row centre y 973.5 → 766.6; items: left icon 407–430, favicon stack 987–1025, "20 sources" ≈1032–1121, branch 1155–1171, thumbs 1200–1215 / 1246–1261, more 1293–1307; grey ≈#64635f.

Rail
- M: cards x 1440–1863.5 → 1134–1467.5 (333.5 wide), y 112–169.5 and 190.5–248.5 → 88–134, 150–196 (46 tall, 16 gap), border #e9e9e7, fill = canvas; labels x 1456 → 1146.6; values right 1826 → 1438; chevron 1841–1846.

Composer
- M: outer x 400–1313, y 1066–1184 → 315–1035 × 839.5–932.4 (720 × 93), fill #fdfbf9, border #e5e5e1; placeholder ink x 426, #84837f.
- M: mode chip x 467–621 / y 1128–1167 → 368–489 × 888–919 (border ≈#dcdcd8); model chip x 633–823 fill ≈#f3f1ed, text #8a8682; send circle centre 1276,1147.5, ⌀ 41 img ≈ 32 CSS, fill ≈#908f8b; mic 1219–1232; plus 428–443.

## Tokens (real-layout build, README step 7)

`index.html` has one token block on `:root` and lays out with grid, flex and flow. It uses no `position`, no `top`/`left`, no `style=""` attributes and no fractional px (`grep` checked). Each token below with its evidence (img px ÷ 1.2698):

Type
| Token | Value | Evidence |
|---|---|---|
| `--text-body` / `--lh-body` | 16 / 26 | M: Geist fits 8 body lines at 15.9 px; line pitch 33 img = 26.0 over 3 lines in each paragraph |
| `--text-heading` / `--lh-heading` | 16 / 20 | M: heading ascender height = body's (11.81 CSS); 20 line box derived from the baseline gaps p→h3 39.4 and h3→p 30.7 with 16 px margins above and 8 below (see spacing) |
| `--text-ui` / `--lh-ui` | 14 / 20 | M: nav, rail, title, "Add your team", "20 sources" fit 13.9–14.2 px |
| `--text-meta` | 12 | M: badge text fits 12.1 at 500 |
| `--text-cite` / `--lh-cite` | 10 / 20 | M: every mono fits "health.harvard" at 10.0–10.1; pill height 25–26 img = 20 |
| `--w-regular` / `--w-medium` | 380 / 470 | M: darkness on a 2x-downsampled render vs ref (body 0.321/0.314, heading 0.388/0.375); Geist numbers, standing in for FK Regular/Medium |
| `--track-body` / `--track-heading` | −0.003em / −0.029em | substitution compensation only (line widths), not a Perplexity value |

Surfaces, rules, inks (M: mode or darkest-3% ink sampling, see Measurements)
| Token | Value | Where |
|---|---|---|
| `--canvas` | #f9f9f7 | main canvas, header, rail cards |
| `--sidebar` | #f1f1ed | sidebar |
| `--raised` | #fdfbf9 | composer (lighter than the canvas) |
| `--fill` | #ebe9e3 | selected nav item **and** citation pill (same measured value, L 231–233) |
| `--fill-2` | #f3f1ed | model chip |
| `--rule` | #e9e9e7 | header rule, rail card borders |
| `--rule-2` | #e1dfdb | sidebar edge, sidebar footer rule, header buttons, mode chip, composer (measured #e1dfdb–#e5e5e1, one token) |
| `--ink` / `--ink-2` / `--ink-3` | #13120f / #605f5b / #85837f | body and headings / nav, rail, actions / placeholder, model chip |
| `--ink-cite` | #3b3833 | pill text |
| `--inverse` | #29251f | Share button, Pro badge |

Spacing, radii, sizes
| Token | Value | Evidence |
|---|---|---|
| `--s-1..4` | 4 / 8 / 12 / 16 | gaps below; nothing measured needed another step except 5, 6, 9, 10 and 14 inside components (listed in misses) |
| prose rhythm | 16 between topics, 8 inside a topic | M: p→p 15.7, p→h3 13.4 + h3 box, ul→h3 12.6 + h3 box, h3→p 30.7 baseline gap, p→ul 7.9, li→li 8.6 |
| `--r-cite` / `--r-control` / `--r-card` / `--r-composer` | 4 / 8 / 10 / 14 | E: corner fits are noisy (pill 7.7–9.8 img fit, read 4 by eye at 5x; header button 5.3 fit, 8 by eye; card 10.4–11.6; composer 14.0) |
| `--shadow-composer` | 0 2px 10px rgb(0 0 0 / 8%) | M: median column profile across x 700–1100: below the composer the canvas runs 232, 239, 241, 243, 244, 244, 245, 247 … 248 (reach ≈12 img = 9 CSS); above 247 → 242 over 7 img; at the sides 247 → 240 over ~9 img. Fitted by rendering 3 candidates: 4% / 12 px was too faint (244 next to the border), 7% / 12 px decayed too slowly, 8% / 10 px gives 236, 238, 239, 240, 241, 242, 244, 245, 246 … 248 below and 248 → 242 above. The only shadow in the screen |
| `--sidebar-w` | 200 | M: rule at img 253 → 199.2 |
| `--header-h` | 56 (55 + 1 rule) | M: rule peak at img 70 → 55.1 |
| `--nav-h` / `--nav-gap` | 40 / 1 | M: selected pill 39.8 tall; label pitch 52 img = 40.95 over 5 steps |
| `--control-h` | 32 | M: header buttons, Share, chips, send all 40–41 img |
| `--icon-btn` | 28 | E: back arrow and sidebar toggle centres (227.6, 171.7) fit 28 px buttons at 14 px insets |
| `--hbtn-w` | 36 | M: 45 img |
| `--card-h` | 46 | M: 57.5 img; = 1 + 12 + 20 + 12 + 1 |
| `--rail-w` | 334 | M: 1440–1863.5 img = 333.5 |
| `--answer-w` | 710 | M: text ink starts at 320, centred on the composer's centre 675 |
| `--composer-w` | 720 | M: 400–1313 img = 720.0 |
| `--list-indent` | 38 | M: bullet text ink at 358.7 → box ≈ 358 |
| `--cite-max` | 159 | M: truncated pill 202 img = 159.1 |
| `--icon-sm` / `--icon-lg` | 12 / 20 | M: more-dots ink 1293–1307 img = 12 CSS (three 3-img dots on a 6-img pitch); task icon 18–20. The action row outdents by (32 − icon) / 2 at each end, so the first and last icon edges align with the text edges |
| `--rail-chevron-gap` | 9 | M: value ink right 1826, chevron ink left 1841 img → 11.8 CSS ink to ink; a 9 px box gap reproduces it (values land at 1827). **Off the 4/8/12/16 scale**: a component-local value, like the 5/6/9/10 px icon gaps in chips and the badge |
| `--workspace-pad-l` / `-r` | 16 / 44 | M: rail right edge 1467.5 → 44.5 to the viewport; 16 on the left centres the thread column on 675 = (216 + 1134) / 2, matching the composer centre |
| `--rail-top` | 32 | M: first card top 88.2 − header 56 |
| `--scroll-offset` | 5 | the capture's scroll position (first line box at 61); not a design value |

What the system turned out to be
- One 40 px row unit with 1 px gaps for every sidebar row (nav and footer). The footer is exactly 1 + 8 + 40 + 1 + 40 + 8 = 98 px, which puts its rule at 851, as measured.
- One 32 px control height for every button in the header, action row and composer.
- Prose spacing is 16 between blocks and 8 inside a topic: after a heading, from a paragraph into its list, and between list items. Headings use a tighter 20 px line box than body text's 26.
- The text column is 710 inside a 720 composer, both centred on the same axis. That axis is offset left by the right rail, not centred in the main area.
- Header and sidebar top row share the 56 px height; the sidebar logo and the back button sit on the same centre line.
- Composer = 12 padding + a 36 px input row + a 32 px tool row + 12 padding (94 tall), docked 16 px above the bottom.

## Where the system cannot hit the reference (accepted)

- **Header controls sit 0.5 to 0.7 CSS px high** (img 14.5 vs 15.4 top edge). In a 55 px content box with a 1 px rule, a 32 px control centres at 11.5, but the reference has it at about 12.2. Hitting it needs a 12 px top offset, so this looks like a 56 px header with the rule drawn outside, which the measured rule position (img 70) argues against.
- **The li→li gap measures 8.6, not 8.** By the bottom of the second list this drift is under 1 img px, because the 16 px gaps measured slightly low (15.7) and cancel it.
- ~~Rail values sit 3 CSS px left~~ fixed in round 6 with `--rail-chevron-gap: 9` (off-scale, see Tokens). "20" now 1807–1827 vs 1808–1826 img.
- ~~Action icons sit about 2 CSS px left~~ fixed in round 6: dots redrawn 12 wide, now 1293–1307 = ref exactly; branch/up/down within 0–2 img. "20 sources" stays 1 img left / 3 img short at the right (Geist width).
- **Mode/model chip, badge and Share use 5, 6, 9 and 10 px inner gaps and paddings** (icon-to-label 5–6, chip padding 10, badge left 9). These are measured, whole px and component-local; they do not fit the 4-step scale. They are probably icon side bearings in Perplexity's own icon set.
- **The placeholder sits 0.8 CSS px right of the measured ink** (8 px inset rule).
- **Citation pills sit 1.5–2.5 img px left of the reference.** The 4 px margin is the system value; the rest is Geist glyph widths before the pill. The "time" pill sits 5 img px left because its line is 5 img px longer in Geist.
- **The section-heading score swings with sub-pixel phase.** Medium weight 460 scored 0.605 and 470 scored 0.714 with identical geometry. The heading is one line of medium text, so a quarter-pixel glyph shift moves its score by 0.1.

## Content substitutions

- "Alex Smith" + photo → "Dana Moore" + grey circle (same length, same size).
- Perplexity logo, source favicons, badge emoji and the model vendor's sparkle → neutral grey marks of the same size. Icons are hand-drawn inline SVG equivalents, not copies.
- All answer text kept verbatim with the reference's line breaks forced (`white-space: nowrap` + `<br>`) so line positions are comparable.

## Deviations (known, not fixed)

- Mid-line glyph drift of up to ≈3 CSS px inside answer lines (line starts and ends align within 1 img px at the left, −3 to +8 img px at the right): Geist's per-glyph advances differ from FK Grotesk Neue. This is the main driver of the answer-region SSIM (text overlaid with a sub-glyph offset scores low even when every line box is right).
- "time" pill sits 4–5 img px right because "…(+2–3 years)." renders 5 img px longer in Geist.
- Pill glyphs are Plex Mono, not the reference mono; letter shapes differ (narrower `a`, different `.`).
- Darkness/blur: `render.png` is a native 1.27x render; the reference is a 2x capture downsampled to 1920 and JPEG-compressed, so reference glyph edges are softer. Part of every text region's diff is this pipeline difference, not geometry.
- Icons are approximations; the badge emoji is a grey square.

## Iteration log (per-region SSIM / % pixels off >24 levels, from `tools/compare.py`)

1. First render (all measurements above, Geist 400/500, LCD text). Global 0.871 / 6.4%. sidebar 0.965/2.37 · header 0.907/4.18 · answer-column 0.669/16.41 · section-heading 0.471/29.62 · paragraph-with-pill 0.539/21.08 · bullets-with-pills 0.706/15.15 · answer-actions 0.883/5.72 · sources-rail 0.934/2.62 · composer 0.850/4.77. Baselines within 1–3 img px; answer 2 img high at top, low further down. → `05-fidelity-validation/comparisons/perplexity-05-answer-iter1/`
2. Answer shifted +1.6 CSS, left +0.8; pill height 20, padding 4.6, raised 0.8; rail values +2.2; placeholder −2.4; title +0.6. (Baselines only, not scored.) Found h3 margin collapsing into p margin and the pill stretching its line box.
3. `p:has(+h3)` margin 13.4, h3 margin-top 0, pill negative vertical margins; second list bottom 11. All 22 answer baselines within 0–2 img px. (Baselines only.)
4. LCD fringes removed (grayscale AA); weights from the downsampled-2x darkness check (body 380, h3 470, title 440, UI 370); tracking re-fitted; "20 sources" 15 px; list indent −0.8; p→p 17.3. Global 0.903 / 5.17%. sidebar 0.966/2.02 · header 0.926/3.52 · answer-column 0.756/13.21 · section-heading 0.742/21.29 · paragraph-with-pill 0.664/17.91 · bullets-with-pills 0.761/12.56 · answer-actions 0.889/5.19 · sources-rail 0.956/1.77 · composer 0.866/3.84. → `05-fidelity-validation/comparisons/perplexity-05-answer/`

5. **Real-layout rebuild (README step 7).** Token block plus grid, flex and flow; all absolute positions and fractional px removed. The traced round-4 report is kept as `05-fidelity-validation/comparisons/perplexity-05-answer/report-traced.json` (plus `render-traced.png` and `traced/overlay.png`, `traced/diff.png`). Fixes on the way: `button { all: unset }` had reset box-sizing (header buttons came out 34 tall); action row outdent made per icon size; "20 sources" moved to 14 px; medium 460 → 470. Global 0.910 / 5.10%. sidebar 0.964/2.10 · header 0.918/3.70 · answer-column 0.762/13.10 · section-heading 0.714/21.70 · paragraph-with-pill 0.662/17.96 · bullets-with-pills 0.775/12.80 · answer-actions 0.903/4.86 · sources-rail 0.943/2.12 · composer 0.939/2.59. All 22 answer baselines within 1 img px of the reference (20 exact; the two off by 1 are the lines carrying the truncated pill and the last "cohorts." pill). → `05-fidelity-validation/comparisons/perplexity-05-answer/`
6. **Phase 5 fixes** (`05-fidelity-validation/quality-reports/perplexity-05-answer.md`), rendered with the updated `shoot.mjs` (`--disable-lcd-text`; CSS workaround removed). Composer shadow token added; rail value gap 12 → 9 (token); more-dots redrawn 12 px wide with `--icon-sm` driving the right outdent; split-view icon given a filled pane (see below); "20 sources" margin 4 → 8 to hold its position after the icon group moved 2 px right. Global 0.911 / 5.08%. sidebar 0.964/2.10 · header 0.919/3.68 · answer-column 0.762/13.10 · section-heading 0.714/21.70 · paragraph-with-pill 0.662/17.96 · bullets-with-pills 0.775/12.80 · answer-actions 0.901/4.74 · sources-rail 0.966/1.60 · composer 0.941/2.59. Round-5 report kept as `report-before-fixes.json` (+ `render-before-fixes.png`).
   - Split-view icon: the review asks for a light-grey fill. On `ref.png`, the pane interior samples at 246–255 (row 35: 255 / 251 / 247 inside the left pane, 254 / 251 inside the right). That is lighter than the 247–249 canvas, not grey, and the strokes are thinner than mine. So the icon is drawn with a white fill (`#fff`), a 1.15 stroke, a 13 × 12 box (ref ink 16 × 14 img = 12.6 × 11 CSS), and the divider at 8.6 / 13. Ink now 1759–1774 vs 1760–1775 img.

Edge check after round 4 (render vs ref, img px): sidebar rule 253/253, header rule 70/70, composer 400–1313 × 1066–1184 both, rail cards 112–169 / 190–248 both, header buttons and Share within 1, nav baselines within 1, answer line starts within 1, pill boxes within 1–2 (except "time", above).
