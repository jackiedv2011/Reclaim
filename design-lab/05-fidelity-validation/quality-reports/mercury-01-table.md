# mercury-01-table — Phase 5 review

Reviewer: independent (did not build). Date: 2026-12-03.

## Verdict: **fail (integrity, trivial to fix)**

`04-coded-recreations/README.md` and the Phase 5 rules say any integrity failure is a fail. This build has one fractional px value outside the token block: `h1 { -webkit-text-stroke: .3px … }` (index.html line 83), used to fake title weight. The notes say "grep: 0 matches for `\d\.\dpx`", but that pattern cannot match a leading-dot value like `.3px`.

Everything else is strong. The 1.2698 scale is proven, all table rules land on the reference rows, and the columns are a real token system. Once the stroke is removed (or the title weight finding is recorded instead), this is a **pass with fixes** with the small items below.

## Integrity

| Check | Result |
|---|---|
| Positioning | Pass. `fixed` only on the floating terminal FAB (`right 34 / bottom 30`); `absolute` on the bell dot and the zero-size SVG sprite (no `top/left`). Layout is grid (`--cols`) and flex. |
| Fractional px | **Fail.** `-webkit-text-stroke: .3px` on `h1`, outside the token block, and neither SVG geometry nor a hairline. No other fractional px. |
| Token block | Pass. `:root` holds type, inks, spacing, sizes, the column track list and radii; the layout reads them. |
| Fonts / content | Pass. DM Sans 400/500 self-hosted (`fonts/`). Apple and Mercury logos replaced by neutral dark/ring marks; monograms are letters; Method bars are the reference's own redaction; "Mobbin Pte Ltd"/"CL" are placeholders. |
| Housekeeping | `traced/` (the archived traced 1.333 build) sits inside the recreation folder. It is not the deliverable, but it should live outside the repo as for Mercury 24/25 so nobody reviews or reuses it by mistake. |

## Fresh render

`node tools/shoot.mjs …/mercury-01-table/index.html …/comparisons/mercury-01-table-review/review-render.png 1512 945 1.2698413` → 1920×1200 = `ref.png`. `DM Sans R 400 loaded`, `DM Sans R 500 loaded`. Pixel-identical to the builder's `render.png`.

## Regions (my render; SSIM / % px off >24)

| Region | SSIM | % off | Eye check |
|---|---|---|---|
| sidebar | .924 | 4.79 | rows and pill aligned; overflows to 949 px tall in a 945 viewport (hidden) |
| top-band | .944 | 3.13 | ok |
| page-title | .723 | 17.57 | width ok (146.5 vs 148.1); ink 1.6 px shorter (font) |
| toolbar | .869 | 5.14 | chips 32 tall at 131; edges within ~1 px |
| summary-strip | .893 | 5.28 | labels 1.6 px high; columns 2.3 px right |
| table-header | .911 | 4.07 | header text 1.6 px low |
| first-rows | .889 | 4.67 | rules exact; text ≤1 px |
| logo-and-name | .871 | 7.22 | ok (neutral marks) |
| amount-column | .875 | 6.74 | right edge exact (797.7); left ±2.4 (figure shapes) |
| ai-category-chip | .792 | 5.30 | box right; content ok |
| failed-badges | .740 | 9.03 | box right; 12 px pink text texture |
| global | .910 | 4.52 | |

**Rules check:** horizontal rules found in an empty strip (img x 1020–1048), CSS y. Ref: 181.9, 256.7, 298.5, 348.1, 397.7, 448.1, 497.7, 548.1, 597.7, 648.1, 697.7, 748.1, 797.7, 848.1, 897.7. Rec: the same, with 398.5/498.5 against 397.7/497.7, i.e. 1 image px. This is the best structural match of the three.

## Problems, ranked

1. **Integrity: `.3px` text stroke on the title** (above). **Fix:** delete the stroke. Record "Mercury's title is heavier and taller than DM Sans 400 at 25 px" as a font finding, or move the value into `:root` as a named token with M: evidence (ink darkness) if the orchestrator accepts a stroke as a weight token. Correct the grep claim in notes.md.
2. **Column header text 1.6 CSS px low** (Category ink top 271.7 ref vs 273.3 rec; Attachment the same). **Fix:** align the header text 1–2 px higher inside the 41 px `.thead` (for example `padding-bottom: 3px`) while keeping the row height.
3. **Summary strip:** labels 1.6 px high (Money in ink top 200.0 vs 198.4), and the 2nd/3rd columns are 2.3–2.4 px right (Money in label x 433.9 vs 436.3, Money out 569.4 vs 571.7). The builder documents the x drift as a DM Sans figure-width finding; I accept that. **Fix:** strip `padding-top` 11 → 13 for the labels.
4. **Masked digits `••7127`:** the reference spaces its bullets (`• •7127`), the recreation packs them, so line ends shift (`badges-chip-stack.png`, `rows-right-stack.png`). **Fix:** add letter-spacing on the bullet pair.
5. **Sidebar overflows** to 949 px (hidden by `overflow`). Harmless in the screenshot; a sign that the bookmark stack is 4 px taller than the measured system.
6. `.strip .more { margin-top: -11px }` cancels the strip's top padding. It is a nudge, not a system value: centre it on the strip's content box instead.

## Builder's "differences and causes" (spot-check 3)

- Scale 1.2698, not 1.3333: **holds**. Rules land on the reference rows; sidebar edge img 278–279 → 219–220; chip 32 tall.
- The 47 px strip gap leaves columns 2–3 img px right: **holds** (2.3 CSS ≈ 3 img).
- Title "narrower with taller caps": **holds** (rec 1.6 px wider, 1.6 px shorter). The remedy used (a fractional stroke) is what breaks integrity.
- Also checked: "0 matches for fractional px": **does not hold** (`.3px`).

## Token spot-check (re-measured from `ref.png`, ÷1.2698)

| Token | Builder | Mine | |
|---|---|---|---|
| `--row` 50 | 63.5 img pitch | rules at 348.1 / 397.7 / 448.1 / … / 897.7 → 49.97 mean over 11 | ok |
| `--sidebar-w` 220 | vline 278–279 | darkest img col 278 → 218.9; with the 1 px border → 220 | ok |
| `--control` 32 (chips) | y 166–207 | Amount chip border rows img 166–206 → 130.7–163.0 = 32.3 | ok |

Surfaces (mode, ref / rec): sidebar `#fbfcfe`/`#fbfcfe`, segmented track `#edeef2`/`#edeef2`, Match receipts `#eff0f4`/`#f0f1f5`, plus circle `#f0f1f5`/`#f0f1f5`, select `#fbfcfe`/`#fbfcfe`.

## Evidence

`05-fidelity-validation/comparisons/mercury-01-table-review/` and `05-fidelity-validation/difference-maps/mercury-01-table/`: `head-strip-stack.png`, `rows-left-stack.png`, `rows-right-stack.png`, `badges-chip-stack.png`, `sidebar-stack.png` (reference / recreation / 50% overlay).

## Re-review (round 2), 2026-12-03

### Verdict: **pass with fixes** (one small fix)

**Integrity: pass.**
- The title stroke is gone (`h1` is plain DM Sans 400/25, and the weight is recorded as a font finding in notes.md).
- A grep for fractional px, including values without a leading zero, finds 0 matches; tokens are whole px.
- No `top:`/`left:` layout. Positioned elements: the FAB (fixed), the bell dot, and the zero-size SVG sprite.
- No negative margins remain (the `.more` −11 is gone).
- `traced/` has moved out of the recreation folder, to `comparisons/mercury-01-table-traced/`.
- DM Sans 400/500 loaded.

**Fresh render:** `node tools/shoot.mjs …/index.html …/comparisons/mercury-01-table-review2/review-render.png 1512 945 1.2698413`. Output is 1920×1200 = ref, pixel-identical to the builder's render.

| Region | SSIM | % off |
|---|---|---|
| sidebar | .922 | 4.21 |
| top-band | .943 | 2.83 |
| page-title | .714 | 15.43 |
| toolbar | .870 | 4.64 |
| summary-strip | .894 | 4.86 |
| table-header | .926 | 3.16 |
| first-rows | .885 | 4.36 |
| logo-and-name | .874 | 6.37 |
| amount | .877 | 6.11 |
| ai-chip | .795 | 5.01 |
| failed-badges | .743 | 8.64 |
| global | .909 | 4.09 |

**Structure:** all 15 rules still land on the reference rows within 1 img px (181.9 … 897.7, the same list as round 1). Overlays checked by eye: `r2-head-stack.png`, `r2-rows-stack.png`, `r2-bullets-stack.png`.

**Round-1 fixes:**
1. Title stroke: **fixed** (see integrity).
2. Header text: **fixed.** Category / Attachment / Date ink tops 271.7 / 272.5 (was 273.3), within 0.8.
3. Strip labels: **fixed.** Money in / out ink tops 200.0 / 200.8 (was 198.4). The 2.4 x drift remains, accepted as a DM Sans figure-width finding.
4. Masked digits: **over-corrected.** `.bl { letter-spacing: 3px }` also adds 3 px after the second bullet, so the digits move right. Account cell "Checking ••7127" ends at 943.4 vs ref 938.7 (+4.7 CSS, 6 img px). The Method tail "••6962" ends at 1171.8 vs 1169.4 (+2.4). This shows on every row (`r2-bullets-stack.png`). **Fix:** cancel the trailing space, for example `.bl { letter-spacing: var(--tr-mask); margin-right: calc(-1 * var(--tr-mask)); }`, then re-check that the line ends are within about 1.5 CSS.
5. Sidebar overflow: **fixed** (`.side` box 945).
6. `.more` nudge: **fixed** (centred with `align-self`, no negative margin).

**Token spot-check:** unchanged from round 1 and re-confirmed by the identical rule list:
- `--row` 50: rules 348.1 → 897.7 over 11 rows.
- `--sidebar-w` 220.
- `--control` 32: chips 131–163.

## Round 3, 2026-12-03

### Verdict: **pass**

**Change checked:** `.bl { letter-spacing: var(--tr-mask); margin-right: calc(-1 * var(--tr-mask)); }`. A fresh render (`comparisons/mercury-01-table-review3/review-render.png`, 1920×1200) still has no fractional px, including values without a leading zero.

**Ink segments, CSS at 1.2698, ref / rec:**

| Row | Word "Checking" | Bullet 1 | Bullet 2 | Digits |
|---|---|---|---|---|
| 1 (••7127) | 830.8–889.9 / 831.6–893.8 | 896.2 / 899.3 | 904.0 / 907.2 | 910.3–938.7 / 912.7–940.3 |
| 3 (••2502) | same word | same | same | 910.3–942.6 / 912.7–947.4 |

- **Fix: confirmed.** From the start of the first bullet to the start of the digits is 14.1 in the reference and 13.4 in the recreation. The bullet pitch is 7.8 / 7.9. The extra space after the second bullet is gone.
- **Method tail "••6962": within 0.8 CSS** on every edge (1121.4 / 1120.6 … 1169.4 / 1168.6).
- **Attribution: mostly holds.** The word is 3.1 CSS wider in DM Sans (59.1 vs 62.2), which shifts the bullets +3.1. The rest of the line-end offset, +1.6 on "7127" and +4.8 on "2502", comes from the emulated tabular digit boxes: "2502" is 2.4 wider. Both causes are font substitution already recorded in notes.md. The overlay ghosts as font-width drift only (`difference-maps/mercury-01-table/r3-bullets-stack.png`).

No fixes remain.
