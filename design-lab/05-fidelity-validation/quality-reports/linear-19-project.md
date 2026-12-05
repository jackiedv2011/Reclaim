# linear-19-project: quality report

Reviewer: independent Phase 5 reviewer (did not build it). Date 2026-12-03.

## Verdict: **pass with fixes**

The shell is right: canvas, header, tabs, the 796 doc column, the card and the 389 rail cards all land within 1 image px. The type sizes are right too (Inter, so no substitution). The builder's main explanation, though, holds only in part. Whole-pixel snapping accounts for the title-block, latest-update and activity drops. It does not account for the rail, which sits 2–3 image px high throughout, and it does not account for a CSS specificity bug that turned the milestone diamonds dark. Both need fixing before a pass.

## Integrity

| Check | Result |
|---|---|
| Positioning | Pass. `position:absolute` on `.help` (left 10, bottom 9; floating help button), `.outline` (left 4, `top:var(--outline-top)` 355; the floating heading minimap, which has no layout source, as the notes say) and `.tip` (chart hover tooltip). Everything else is flow, flex and grid (47 declarations). |
| Fractional px | Pass. There are none. |
| Magic nudges | Minor. `.diff .ms span:first-of-type{margin-left:-6px}` and the legend `margin-left:-2px` are negative nudges outside the token system. They are not tracing, but they hide a wrong gap. |
| Token block | Pass. The `:root` shell, row, chip, rhythm, radius, type, surface and ink tokens are used by the rules. The `--sp-*` rhythm tokens are one-off margins, and the builder documents them as a finding (no 4/8 scale). |
| Fonts / content | Pass. Inter is self-hosted. The email is synthetic (`jordanmoss.sample@email.co`). Slack and doc logos are grey tiles. "AS Mobbin" is a demo workspace name. |

## Fresh render

`node tools/shoot.mjs …/linear-19-project/index.html …/linear-19-project-review/fresh.png 1512 945 1.26984` gives 1920×1200, the same as `ref.png`. It is identical to the builder's `render.png` (max diff 0). `document.fonts` reports Inter 100–900 as `loaded`. Comparison: `05-fidelity-validation/comparisons/linear-19-project-review/`.

## Region table (my run; traced build for reference)

| Region | Traced | Layout (mine) | Judgement by eye |
|---|---|---|---|
| sidebar | 0.957 | 0.940 | Lines ±1 img down to "Import issues". The last two items are −2/−3 img (29 vs 29.3 pitch, finding 1 in the notes). |
| header | 0.920 | 0.852 | Crumbs are fine. The canvas top edge is at 9 vs 10 and the header hairline at 65 vs 66 (each 1 img high). |
| tabs | 0.814 | 0.786 | Pills are in place. Mostly anti-aliasing. |
| title-block | 0.824 | 0.703 | Description line 2 is +2 img. Otherwise this is position only (see the test below). |
| properties | 0.869 | 0.824 | Chips within 1 horizontally. The second chip row is +1. |
| latest-update | 0.900 | 0.870 | Paragraph 2 lines are +2 img (paragraph gap 16 vs 16.9, finding 5). |
| update-diff | 0.823 | 0.783 | **The diamonds are the wrong colour** and the milestone names are light (problems 1 and 3). |
| right-rail | 0.822 | 0.769 | **Inner lines −2…−5 img vertically**, starts −8…+6. The card boxes are right. |
| progress-chart | 0.894 | 0.803 | The chart is redrawn by eye: diamonds +7 img in x, and lines −2…−3. |
| activity | 0.733 | 0.692 | Synthetic email glyphs. Lines −2…−3 img. |
| global | 0.910 | 0.870 | |

## Builder claim tested: "most of the score drop is snapping text to whole pixels"

Method (`comparisons/linear-19-project-review/shiftssim.py` and `lines.py`, run from `design-lab/`): for every ink line band in each region, I shifted the render by the best integer offset (±3 image px) against the reference, then recomputed SSIM for both the traced and the layout build. If the loss is only position (snapping or rhythm), the two builds converge after alignment. If something else changed, a gap remains.

| Region | Traced → layout raw | After per-line alignment | Gap left | What the loss is |
|---|---|---|---|---|
| title-block | 0.824 → 0.703 | 0.924 / 0.916 | 0.008 | position only |
| latest-update | 0.900 → 0.870 | 0.929 / 0.913 | 0.016 | mostly position |
| activity | 0.733 → 0.692 | 0.812 / 0.815 | 0 | position only |
| properties | 0.869 → 0.824 | 0.900 / 0.872 | 0.028 | part position |
| right-rail | 0.822 → 0.769 | 0.865 / 0.838 | 0.027 | half position |
| update-diff | 0.823 → 0.783 | 0.848 / 0.810 | 0.038 | **not position**: diamond colour and name weight |
| progress-chart | 0.894 → 0.803 | 0.906 / 0.855 | 0.051 | **not position**: chart geometry |
| header | 0.920 → 0.852 | 0.927 / 0.867 | 0.060 | **not position**: canvas edge and hairline 1 img high, glyph phase |

The position part is also not all snapping. Snapping a CSS coordinate to a whole px moves content by less than 1 CSS px, which is at most 1.27 image px. The measured line offsets (layout minus traced, against the reference) are:

- Main column, 24 lines: mean |dy| 0.88 → 1.29 img, but 7 lines moved by 2–3 img (description line 2, paragraph 2, the diff rows). That is the rhythm tokens (`--lh-prose 24` vs 23.6, `--sp-para 16` vs 16.9), not snapping.
- Rail, 17 lines: mean |dy| 0.47 → **2.06** img, with every line between 0 and −5. The card edges match (233/791 in both), so the rail's inner rhythm (`--rail-head 36`, legend and chart spacing) runs about 2 CSS short. That is not snapping.

**Conclusion.** The claim holds for the title block, the update prose and the activity text. It does not hold for the header, update-diff, chart or rail. Those drops come from a colour bug, a weight change, redrawn chart geometry, and a rail rhythm that is about 2 CSS off.

## Problems, ranked by how much they hurt fidelity

1. **Milestone diamonds are dark (#5b5b5b) instead of light grey (#cbcbcb), and the first is not yellow (#e8cf56).** The traced build had them right (#d7d7d7 / #e2d7ae). Cause: `.diff .row > svg.i{color:#333}` has specificity (0,3,1), which beats `svg.diam` (0,1,1) and `svg.diam.on` (0,2,1). Evidence: `difference-maps/linear-19-project/01-diamond-colour.png`.
2. **Rail content 2–3 img high (up to 5)** inside correctly placed cards, and the activity lines start +2…+4 img right. Evidence: `03-rail-rhythm.png`.
3. **Milestone and diff names too light.** Ink over the five names is 815 vs ref 1002 (−19%); the traced build was 887. The prose line, by comparison, is −11% (the normal JPEG lightening), so these names are about one weight step light. They read as 500 in the reference.
4. **Segmented control split into equal halves.** The reference has Assignees ≈ 182 and Labels ≈ 161 CSS, so the divider misses by about 10 CSS. Evidence: `02-segmented-halves.png`. This is finding 6 in the notes, but a fix exists (see below).
5. **Sidebar drift to −2/−3 img by the last items** (pitch 29 vs measured 29.3). Documented in the notes and kept.
6. **Prose rhythm**: the second lines and paragraph 2 are +2 img (documented, finding 5).
7. Chart drawn by eye: the x-axis diamonds are about 7 img off. This is a minor, documented approximation.

## Builder explanations spot-checked

- "Synthetic email glyphs explain activity": **holds**. After alignment the activity region is the same as the traced build (0.812/0.815).
- "Sidebar pitch 29.3, not 29": **holds**. Nav tops 87 → 124 → … pitch 37.0–38.0, mean ≈ 37.3 img = 29.4 CSS.
- "SSIM drop is mostly whole-pixel snapping … without changing any edge by more than 1 CSS px": **does not hold**. The rail lines move 2–5 img (1.6–4 CSS), and update-diff, chart and header lose for reasons other than position (see the table above).

## Token checks (re-measured from `ref.png`)

| Token | My measurement | OK |
|---|---|---|
| `--sidebar-w` 244 | Canvas left edge at x 309 (darkest 238), so 309.8/1.2698 = **244** | yes |
| `--rail-w` 389 | Rail card edges 1406 and 1898/1899, 494 img = **389.0** | yes |
| `--row` 28 | Diff/milestone tops 922, 958, 993, 1029, 1064: pitch 35.5 img = **27.96** | yes |

## Fixes

1. Diamonds: change the selectors to `.diff .row > svg.diam{color:#cbcbcb}` and `.diff .row > svg.diam.on{color:#e0b818}`, or lower `.diff .row > svg.i`. Check the rail milestone list too.
2. Milestone/diff names: weight 500 (`--fw-medium`). Re-measure ink against ref 1002 ±5%.
3. Rail: re-fit the rail rhythm so inner lines land within ±1 img. Measure "Progress" header, legend, chart top, segmented control and activity tops against the card top, which is correct.
4. Segmented control: `grid-template-columns: 182px 1fr` (or content-sized with a min width) instead of equal halves.
5. Replace the `-6px` milestone nudge with the real icon gap (`gap` 6 for the icon, 12 for the rest).
6. Optional: header hairline and canvas top 1 img high. Check that `--inset` plus the border lands the edge at image row 10.

## Note for the orchestrator (harness, not this build)

Renders from `tools/shoot.mjs` use LCD subpixel text antialiasing. Text pixels in this render have mean chroma about 70, against 0–4 in the greyscale reference. This tints sampled inks and slightly lowers text-region scores in every recreation. See `linear-36-settings.md`.

## Re-review (round 2), 2026-12-03

### Verdict: **pass**

**Fresh render.** `shoot.mjs` (`--disable-lcd-text`) at 1512×945 @1.26984 gives 1920×1200. It is byte-identical to the builder's new `render.png`. Comparison: `comparisons/linear-19-project-review2/`.

**Integrity (re-grepped, including fractional values with no leading zero).** `position:absolute` appears only on `.help`, `.outline` and `.tip`, as in round 1. There are no fractional px and no transforms. The −6px milestone nudge is gone. The legend `margin-left:-2px` remains and is minor.

**Round 1 fixes checked**

| Fix | Round 2 measurement | Status |
|---|---|---|
| 1. Diamond colour | Darkest-4% inks: **#e9d15e, #cdcdcd, #cccccc, #cecece, #cccccc** vs ref #e8cf56, #cbcbcb ×4 | fixed |
| 2. Name weight | Ink over the names **944k** vs ref 1002k (−6%; round 1 −19%). Prose is −11%, so this is within the JPEG norm. | fixed |
| 3. Rail rhythm | Rail lines dy: 15 of 17 within ±1 (round 1: every line 0…−5); mean \|dy\| 2.06 → **0.88**. Two exceptions: the clipped top milestone row (−4) and the chart's "Mar 31" axis row (−4). | fixed |
| 4. Segmented split | 182 / 161 CSS. Label text 1503–1577 vs ref 1504–1577 | fixed |
| 5. −6px nudge | Removed. Name x 422 vs ref 421 | fixed |
| 6. Canvas / header 1 img high (optional) | Not done, recorded as a whole-px limit | **the limit holds** (see below) |

Regions (round 1 → round 2): right-rail 0.769 → 0.795, progress-chart 0.803 → 0.829, activity 0.692 → 0.760, update-diff 0.783 → 0.787, global 0.870 → 0.879.

**The skipped canvas fix.** The builder's reasoning holds. At 1.2698 a whole-CSS-px edge can only cover one span. The current 1 px ring, outside the box at CSS 243–244 and 7–8, covers image cols 308.6–309.8 and rows 8.9–10.2. That matches the reference left edge (dark at 309), and it puts the top edge at row 9 against the reference row 10. An inside border at 244–245 and 8–9 covers rows 10.2–11.4, which fixes the top (row 10, with a faint 11, as in the reference) but moves the left edge to col 310 (+1). The reference edges are centred near CSS 243.8 and 7.95, which no whole-px line can hit on both axes. Only a measured half-px hairline could. The miss is 1 img (0.8 CSS), inside the ~1 CSS tolerance. Accepted.

**Overlay by eye.** Shell, cards, tabs and the doc column are clean. The ghosting that remains:
- Some 12–13 px lines run +4…+8 img wide against the traced build's exact widths ("Product Document…" +6, the Lead line +6, the diff rows +4). The largest is **"68% of 14" / "100% of 2" at +6/+8**: `.pct` sets the number in a 36 px right-aligned grid column with a 6 px gap, where the reference uses a plain space. I missed this in round 1.
- The sidebar's last items are −3 img (the documented 29 vs 29.3 pitch).

None of these moves a structural edge, and each is under 6 CSS on one component. I record them as non-blocking residuals rather than another fix round.

**Non-blocking residuals:** the `.pct` gap (plain-space text would fix it), the two rail rows at −4 img, the diamond glyph at 19 img vs 16, and the sidebar pitch limit. Evidence: `difference-maps/linear-19-project/r2-01-diamonds.png`, `r2-02-seg-and-pct.png`.
