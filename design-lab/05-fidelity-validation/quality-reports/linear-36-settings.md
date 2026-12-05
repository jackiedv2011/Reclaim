# linear-36-settings: quality report

Reviewer: independent Phase 5 reviewer (did not build it). Date 2026-12-03.

## Verdict: **pass with fixes**

The system is right. The 640 column sits on its exact edges (703 / 1515–1516 image px), the 83-image-px row pitch matches, the inset rules sit 16 CSS from the group edge, all surfaces match exactly, and type sizes and line breaks match. What keeps it from a pass is small and concrete. The top groups sit 2–3 image px high because the heading-block rhythm runs 1 CSS long. The settings sidebar drifts to −4 image px at the bottom. The chevrons and the select pill are oversized.

## Integrity

| Check | Result |
|---|---|
| Positioning | Pass. The one `position:absolute` is `.crumb` (`inset:0 auto auto 0`), the "‹ Teams" back link that floats over the scroll area. The column comes from `margin:0 auto` and a bottom-anchored flex scroll area. |
| Fractional px | Pass (one measured exception). `border:1.5px` on the SLMobbin team tile is a measured stroke, which the notes declare. |
| Token block | Pass. Shell, column, row, control, type, surface and ink tokens are all used. |
| Fonts / content | Pass. Inter is self-hosted. There are no people or emails, and the team names are demo placeholders. Icons are hand-drawn. |

## Fresh render

`node tools/shoot.mjs …/linear-36-settings/index.html …/linear-36-settings-review/fresh.png 1512 945 1.26984` gives 1920×1200, the same as `ref.png`. It is identical to the builder's `render.png` (max diff 0). `document.fonts` reports Inter as `loaded`. Comparison: `05-fidelity-validation/comparisons/linear-36-settings-review/`.

## Region table (my run)

| Region | Traced | Layout | After per-line alignment (traced / layout) | Judgement by eye |
|---|---|---|---|---|
| settings-sidebar | 0.919 | 0.870 | 0.930 / 0.931 | Position only. Lines 0…−2 down to Administration, then −3/−4 img in Your teams (problem 2). |
| back-link | 0.870 | 0.787 | 0.950 / 0.907 | Text −2 img. The chevron is 12 img tall vs 8. |
| column | 0.905 | 0.874 | 0.935 / 0.914 | Group edges exact. Groups 1–2 are high. |
| row-with-value | 0.876 | 0.767 | 0.899 / 0.915 | Position only: rules 43/126 vs 46/129 (problem 1). |
| section-heading-ai | 0.941 | 0.890 | 0.996 / 0.996 | Position only: "AI" −3 img. |
| ai-group | 0.881 | 0.833 | 0.926 / 0.876 | Not position. The chevrons are larger and heavier (problem 3). |
| select-row | 0.966 | 0.924 | 0.966 / 0.926 | Not position. The pill is 7 img too wide (problem 4). |
| danger-zone | 0.889 | 0.909 | 0.918 / 0.918 | Rules at 823, 905/906 (ref 906), 988 and 1071 (ref 1072). Good. |
| global | 0.948 | 0.927 | | |

## Problems, ranked by how much they hurt fidelity

1. **Upper groups ride high.** Group 1 rules are at 43/126 vs 46/129, the AI group top at 321 vs 323, and the "AI" heading is −3 img. The page is bottom-anchored, so each section's heading block (48 + 24 + 24 + 16 = 112) is 1 CSS longer than the measured 111.0, and the error adds up going upward. Evidence: `difference-maps/linear-36-settings/04-group1-high.png`.
2. **Settings sidebar drifts −3/−4 img** from "Integrations" down through Your teams (finding 3 in the notes: section gap 8 used, ~9.6 measured). Evidence: `03-sidebar-drift.png`.
3. **Row chevrons too big and heavy.** They are 14 img tall vs 11, with 48 vs 33 strong-ink px. The same applies to the back-link chevron (12 vs 8 img). Evidence: `02-row-chevrons.png`.
4. **Select pill 7 img (5.5 CSS) too wide.** Its left edge is at 1317 vs 1324. The caret is right, but the text sits −5 img because the text-to-caret gap is ~16 CSS vs ~11 (the `.select` `gap:12px` plus the empty sides of the 12 px caret box). Evidence: `01-select-and-chevron.png`.
5. Icon details: the SLMobbin tile is an outline where the reference has a pink fill with a white glyph, the lock is larger and darker, and "+" is heavier. These are minor and hand-drawn by rule.

## Builder explanations spot-checked

- "Accumulated 2–3 px drift above Team hierarchy; group 1 is 3–4 img high": **holds**. Measured −3 on both group-1 rules, −2 on the AI group top, and 0 at Parent team (630).
- "Danger zone and Parent team within ±1": **holds** (823/823, 906/905–906, 988/988, 1072/1071, 630/630).
- "Section spacing in the settings sidebar is ~9.6; with 8 it runs 2–3 img short": **holds, slightly understated**. I measure −3/−4 at the last rows ("Join or create a team" −4).

## Token checks (re-measured from `ref.png`)

| Token | My measurement | OK |
|---|---|---|
| `--col-w` 640 | Column side edges at x 703 and 1515/1516 (ref and render alike): 813 img = **640.2** | yes |
| row 64 + 1 rule | Rules 906 → 989 and 46 → 129: 83 img = **65.4** | yes |
| selected team fill `#e5e5e5`, canvas `#fcfcfc`, frame `#f3f3f3`, tile `#eeeeee` | Modes sampled: **all identical** in ref and render | yes |

## Note for the orchestrator (harness, not this build)

Renders from `tools/shoot.mjs` use LCD subpixel text antialiasing. Text pixels in all three renders I checked have mean chroma 68–71, against 0–4 in the references, which are greyscale. This tints sampled inks (here row title #1f1022 vs ref #212121) and slightly lowers every text-region score for every recreation. Consider launching Chromium with `--disable-lcd-text` (or an equivalent) in `shoot.mjs`, then re-render.

## Fixes

1. Heading-block rhythm: take 1 CSS out of each section (try `--head-gap: 15`, measured 15.6) so groups 1 and 2 land within ±1 img. Check that Parent team and Danger zone stay put.
2. Settings sidebar: fit each section gap separately (measured 38.6–39.4 img extra) rather than one 8 px token, or use 10 on the two lower sections only, so the bottom rows land within ±1.
3. Chevrons: draw the row chevron at about 11 img (≈ 9 CSS glyph in a 16 box) with a lighter stroke (the reference's darkest chevron pixel is 66–76 against 60 in the render). Shrink the back-link chevron to match the 8 img reference.
4. Select: cut the text-to-caret gap to about 6–8 px so the pill is 135 CSS (1324–1495 img).

## Re-review (round 2), 2026-12-03

### Verdict: **pass**

**Fresh render.** `shoot.mjs` (`--disable-lcd-text`) at 1512×945 @1.26984 gives 1920×1200. It is byte-identical to the builder's new `render.png`. Text chroma is 1.7 (greyscale). Comparison: `comparisons/linear-36-settings-review2/`.

**Integrity (re-grepped, including fractional values with no leading zero).** `position:absolute` appears only on `.crumb`. The only fractional px is the declared `1.5px` team-tile stroke. New: the chevrons are sized with `transform:scale(var(--row-chev))` (.75). That is a glyph-size choice with no effect on layout, so it is acceptable, though sizing the SVG directly would be cleaner.

**Round 1 fixes checked**

| Fix | Round 2 measurement (ref → render, image px) | Status |
|---|---|---|
| 1. Heading-block rhythm | Group rules 46/46, 129/128, 212/211, 323/323, 406/405, 489/488, 630/630, 712/710, 823/823, 988/988, 1072/1071. Column lines mean \|dy\| **0.62** (round 1 1.23). | fixed |
| 2. Sidebar drift | Sidebar mean \|dy\| **0.70** (round 1 1.53); the bottom rows that were −4 now match | fixed |
| 3. Chevrons | Row chevron 11–12 tall, min 74 (ref 12–13, min 66–76); back link at 35–46 vs ref 35–47 | fixed |
| 4. Select width | Pill **1324–1495** (ref 1324–1495) | fixed |

Regions (round 1 → round 2): row-with-value 0.766 → 0.924, section-heading-ai 0.890 → 0.997, ai-group 0.833 → 0.924, settings-sidebar 0.870 → 0.910, column 0.874 → 0.923, global 0.927 → 0.952. Select-row is flat (0.923); its text sits +1 img.

**Overlay by eye.** Column, groups, rules and sidebar show no structural ghosting. The ghosting that remains is on icon details (SLMobbin tile, lock) and the trial pill, all hand-drawn by rule. Evidence: `difference-maps/linear-36-settings/r2-01-group1.png`, `r2-02-chevrons-select.png`.
