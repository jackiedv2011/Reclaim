# mercury-02-drawer: quality report

Reviewer: independent Phase 5 reviewer (did not build it). Date 2026-12-03.

## Verdict: **pass with fixes**

The structure is right and the system is real. The shell, table, row pitch and drawer edges all land within 1 image px. The low regions (title, toolbar, strip, amount) are mostly glyph-shape differences from DM Sans. Three small defects are not explained by the font: the footer pager, the title weight, and the composer rule. Fix those and it passes.

## Integrity

| Check | Result |
|---|---|
| Positioning | Pass. `position: fixed` on `.drawer` (top `calc(var(--band) + var(--drawer-inset))`, right/bottom `var(--drawer-inset)`) and `.fab` (right 28, bottom 19), and both float in the product. There is no other `top:`/`left:`, 36 flex/grid declarations, and no negative margins or transforms. |
| Fractional px | Pass. There are none in the file. |
| Token block | Pass. `:root` holds type, inks, surfaces, spacing, sizes, `--cols`, radii and the drawer tokens, and the rules use them (`.drawer` width/inset, `.foot` height, `h1` uses `--fs-title`). |
| Fonts / content | Pass. DM Sans 400/500 is self-hosted, with no external URLs. The Google "G" is a grey dot, the transfer logos are grey rings, the owner name is redacted as in the reference, and the avatar is initials only. "receipts@mercury.com" is product UI text, not a person. |

## Fresh render

`node tools/shoot.mjs …/mercury-02-drawer/index.html …/mercury-02-drawer-review/fresh.png 1512 945 1.2698413` gives 1920×1200, the same as `ref.png`. It is pixel-identical to the builder's `render.png` (max diff 0). `document.fonts` reports DM Sans R 400 and 500 as `loaded`. Comparison: `05-fidelity-validation/comparisons/mercury-02-drawer-review/`.

## Region table (my run)

| Region | SSIM | % off | Judgement by eye |
|---|---|---|---|
| sidebar | 0.948 | 3.5 | Edge at 273 in both. Nav rows aligned. |
| top-band | 0.916 | 3.0 | Hairline 80 in both. Search well and controls in place. |
| page-title | 0.677 | 19.1 | Width matches (305–492 vs 306–490), but the cap is 23 img vs 26 and the ink is 20% light. See problem 2. |
| toolbar | 0.722 | 10.9 | Chip boxes y 190–207/208, ends +2 img. Glyph shapes only. |
| summary-strip | 0.640 | 15.6 | Line tops dy 0, right ends +3/+4 img (DM Sans figures). Font only. |
| table-header | 0.917 | 3.8 | Cap top +2 img. Columns start at 349/350. |
| selected-row | 0.877 | 6.5 | Fill #f7f7f9 in both. The logo is a grey dot by rule. |
| rows | 0.877 | 7.3 | Rules at 386, 449/450 … 1021 in both: pitch 63.5 img = 50 CSS. |
| list-footer | 0.737 | 10.1 | The pager is wrong (problem 1), so this is not line-box snapping. |
| drawer | 0.865 | 4.8 | Edges exact (see below). |
| drawer-header | 0.914 | 4.6 | Title wraps the same. The divider before × is at 1836 vs 1837–1838. |
| drawer-amount | 0.776 | 10.3 | Rec ink 229–259 vs ref 232–260: 2 img taller and 3 high. Font. |
| drawer-timeline | 0.800 | 9.4 | Lines dy 0/+1. Step 1 right end −20 img, step 1 meta +13 img (font widths). |
| drawer-fields | 0.867 | 4.9 | Label "Xero GL Code" dy −1. Select, notes, attachment and drop zone sit in place. |
| drawer-composer | 0.775 | 5.8 | Composer rule at 1012 vs 1013.5 (problem 3). Help text right end −11 img. |
| global | 0.903 | 4.7 | |

## Builder claim tested: "drawer edges land exactly"

**Holds.** Luminance profiles at rows 700 and 1060 put the left edge line at x 1411 in both (ref 234/235, rec 235) and the right edge at 1910 in both. Column 1700 puts the top edge at y 90 in both and the bottom edge at y 1190 in both. The shadow ramps match within 1–3 levels. In Chromium the box is `.drawer` 1111, 71, 394×867 CSS, and every value is a whole px from the tokens. Small correction to `notes.md`: it lists the render top/bottom as 89/1189, but they are 90/1190, the same as the reference. The internal section rules are at 481 vs 481.5 (exact) and 1012 vs 1013.5 (1.5 img high). Evidence: `difference-maps/mercury-02-drawer/02-drawer-top-edge.png`.

## Problems, ranked by how much they hurt fidelity

1. **Footer pager is wrong.** In the reference the two chevrons are 37 img apart (29 CSS, x 445–453 and 482–490) and both are light grey (min level 192/194). In the recreation they are 19 img apart (15 CSS, x 449–455 and 468–474) and dark (155 and 86). This is a component error, not snapping: `.foot svg + svg { margin-left: 8px }` and the ink `#3a393e`. Evidence: `01-footer-chevrons.png`.
2. **Page title is one weight light and short.** The ink sum over the word is 257k vs 321k (−20%), with 1062 vs 1300 strong-stroke px. The cap is 23 img vs 26 img (18 vs 20.5 CSS). Width matches at 25 px/400. Mercury's title reads heavier than DM Sans 400, which goes beyond letterform shape. Evidence: `03-title-cap.png`.
3. **Composer rule 1.5 img high** (1012 vs 1013.5). `--composer-h 140` is probably 139 + border, or the composer starts 1 CSS lower.
4. **Drawer amount 3 img high, 2 img taller** (229–259 vs 232–260). Mostly font, but the top-aligned cents push it up.
5. Glyph-only differences, accepted as font substitution: toolbar labels, strip figures (+3/+4 img wide), timeline line lengths (−20/+13), help text (−11), and the attachment icon size.

## Builder explanations spot-checked

- "Section rules land at 481 and 1012 vs 481.5 and 1013.5": **holds**, measured the same.
- "Timeline step 1's text ends 15 img short (font widths)": **mostly holds**. I measure −20 img on step 1 and +13 on its meta line. Both lines start within 2 img, so this is width, not position.
- "Strip 0.64 and footer 0.74: whole-px line boxes put text 1–2 img off": **does not hold for the footer**. The strip and footer text tops are dy 0. The footer loss is the pager component (problem 1), and the strip loss is figure glyph widths.

## Token checks (re-measured from `ref.png`)

| Token | Builder | My measurement | OK |
|---|---|---|---|
| `--row` 50 | 63.5 img pitch | Row rules 386 → 1021 over 10 rows = 63.5 img = **50.0 CSS** | yes |
| `--sidebar-w` 216 | 274 img | Sidebar edge minimum at x 273 (274 px wide) = **215.8** | yes |
| `--drawer-w` 394 / `--drawer-inset` 7 | 1410/1910 | Edge lines 1411 and 1910 = 500 img = **393.8**, right gap 9 img = **7.1**, top 90 = 64 + 7 (+ border) | yes |
| `--selected` #f7f7f9, `--nav-active` #f3f4f8, sidebar/drawer #fbfcfe | — | Modes sampled: **#f7f7f9, #f3f4f8, #fbfcfe**, the same in ref and render | yes |

## Fixes

1. Pager: give each chevron a ~28 CSS button (pitch 29) and use a light grey ink for both, about #bdbdc1 (it measured 192 on a thin JPEG stroke, so the true ink is a little darker).
2. Title: try `500` weight at 25 px (DM Sans 500 is already loaded), or 26 px/500 with negative tracking to keep the width (306–490 img). Keep whichever brings the ink sum within ~5% while the width stays within 2 img.
3. Composer: move the rule down 1 CSS (composer 139 + border, or 1 px more above it) so it lands at 1013–1014.
4. Optional: drop the amount line by 2 CSS (margin above the amount).

## Note for the orchestrator (harness, not this build)

Renders from `tools/shoot.mjs` use LCD subpixel text antialiasing. Text pixels in this render have mean chroma about 70, against 0–4 in the greyscale reference. This tints sampled inks and slightly lowers text-region scores in every recreation. See `linear-36-settings.md`.

## Re-review (round 2), 2026-12-03

### Verdict: **pass**

**Fresh render.** `shoot.mjs` (now with `--disable-lcd-text`) at 1512×945 @1.2698413 gives 1920×1200. It is byte-identical to the builder's new `render.png`. Text is now greyscale (the mean chroma that remains, 8.8, comes from the coloured figures and links). Comparison: `comparisons/mercury-02-drawer-review2/`.

**Integrity (re-grepped, including fractional values with no leading zero).** `position: fixed` appears only on `.drawer` and `.fab`. There is no other `top`/`left`, no fractional px, no negative margins and no transforms. The new `--tr-mask 3px` (bullet letter-spacing) is a whole-px token.

**Round 1 fixes checked**

| Fix | Round 1 | Round 2 | Reference | Status |
|---|---|---|---|---|
| 1. Pager | chevrons at 449/468, ink 155/86 | **445–451 / 482–488, ink 189/189** | 445–453 / 482–490, ink 192/194 | fixed |
| 2. Title weight | ink 257k, x 306–489 | **ink 324k**, x 306–490 | ink 321k, x 305–492 | fixed (500/26/−.03em) |
| 3. Composer rule | 1012 | **1013–1014** | 1013–1014 | fixed |
| 4. Amount (optional) | 229–259 | 229–259 | 232–260 | not done; font-level, accepted |

Regions (round 1 → round 2): page-title 0.677 → 0.757, list-footer 0.737 → 0.783, drawer-composer 0.775 → 0.814, table-header 0.917 → 0.937, global 0.903 → 0.906. Drawer edges unchanged and exact.

**Overlay by eye.** Shell, rows, columns and drawer show no structural ghosting. The ghosting that remains is glyph-level: the masked "••" numbers, figure widths in the strip, and the drawer timeline. The masked numbers are now letter-spaced like the reference (`• •2502`).

**What remains (accepted, font substitution):** the title cap is about 2 img shorter than Mercury's face at the same width, and the amount sits 3 img high. Evidence: `difference-maps/mercury-02-drawer/r2-01-footer-pager.png`, `r2-02-title.png`.
