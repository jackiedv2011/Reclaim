# mercury-24-home-shell — Phase 5 review

Reviewer: independent (did not build). Date: 2026-12-03.

## Verdict: **pass with fixes**

Structure, rhythm and tokens are right and the build is real layout. One component row (action pills) drifts well past the 1 CSS px tolerance, and the builder's note understates it. Two small type/colour misses.

## Integrity

| Check | Result |
|---|---|
| Positioning | Pass. `position: fixed` only on the floating help button (`right/bottom` from tokens); `position: absolute` only on the notification dot inside its circle. No `top:`/`left:` layout. |
| Fractional px | Pass. 0 fractional `px` in CSS; decimals only in SVG geometry and `em` tracking. One negative-margin nudge (`.title .masked { margin: -4px 0 0 -2px }`) on the name mask; acceptable. |
| Token block | Pass. `:root` block; the layout reads it (sidebar 205, band 60, nav 34/4, column 922, card 404/222, gaps 22/36). |
| Fonts / content | Pass. Inter self-hosted (`inter.woff2`). No logos (grey ring marks), "Mobbin"/"JL" are Mobbin placeholder data, the user name is masked. |

## Fresh render

`node tools/shoot.mjs 04-coded-recreations/mercury-24-home-shell/index.html …/comparisons/mercury-24-home-shell-review/review-render.png 1440 900 1.3333333` → 1920×1200, same as `ref.png`. `document.fonts`: `InterLocal 100 900 loaded`. Pixel-identical to the builder's `render.png` (max diff 0).

## Regions (my render; SSIM / % px off >24)

| Region | SSIM | % off | Eye check |
|---|---|---|---|
| sidebar | .958 | 3.25 | edge, rule, nav pitch ghost ≤1 px |
| workspace-switcher | .970 | 3.68 | ok |
| nav-items | .916 | 6.02 | pills and labels aligned; glyph texture only |
| top-band | .926 | 2.31 | ok except Move Money weight |
| search | .909 | 3.44 | ok |
| page-title | .946 | 7.06 | ok (glyph shapes) |
| **action-pills** | **.809** | **10.68** | **boxes drift up to 4.5 CSS px** |
| balance-card | .941 | 2.53 | text bands within 1.5 px |
| accounts-card | .915 | 5.41 | rows exact; "Accounts for all your needs" 1.5 px low |
| lower-cards | .948 | 1.98 | ok |
| global | .953 | 2.37 | |

## Problems, ranked

1. **Action pill row drifts by up to 4.5 CSS px** (`difference-maps/mercury-24-home-shell/pills-stack.png`). Measured pill extents (CSS, 4 rows near the pill top, same method on both):
   ref 363–438 · 454.5–547.5 · 565.5–652.5 · 671.3–761.3 · 780–884.3 · 902.3–1032.8
   rec 365.3–437.3 · 453.8–545.3 · 562.5–650.3 · 667.5–758.3 · 775.5–882.8 · 899.3–1030.5
   Reference gaps are ~11.5 CSS, not 10; the pills are also ~1 px narrower each. The notes say gap 10 keeps "cumulative drift under 1.5 CSS px"; that is not true. **Fix:** `--pill-gap: 12px` (or 11 + 1 px more right padding) and re-measure; Upload Bill and Request should land within 1 px.
2. **Move Money label too light** (`movemoney-stack.png`). Reference reads ~500 weight (8% more ink pixels in the label box at matched colour); recreation is 400. Its chevron is grey (`~#55555b`) in the reference, indigo in the recreation. **Fix:** `.mm { font-weight: 500 }`, chevron `color: var(--ink-chev)`.
3. **Segmented toggle inactive half**: ref `#f5f6f8`, rec `#fafbfd` (sampled at 750–757 × 221–247 CSS). The table icon is also heavier in the recreation (`balance-stack.png`). **Fix:** inactive segment background `#f5f6f8`, thinner table icon.
4. Account amounts start ~2 px early (tabular Inter figures are wider), bullets `••` larger/darker than ref (`accounts-stack.png`). Font substitution; accept.

## Builder's "differences and causes" (spot-check 3)

- Type texture from Inter vs Mercury's face: **holds** (nav, title, pills show shape-only differences at correct size and position).
- Action pills drift "up to 3 image px" from Inter word widths: **does not hold**. Drift is up to 6 image px (4.5 CSS), and the main cause is the gap token (10 vs ~11.5), not word widths.
- Account logos replaced by a neutral ring mark: **holds**.

## Token spot-check (re-measured from `ref.png`, ÷1.3333)

| Token | Builder | Mine | |
|---|---|---|---|
| `--sidebar-w` 205 incl. edge | 205 | edge darkest at img col 273 → 204.75 | ok |
| `--nav-h` 34 | 34 | active pill img rows 111.5–157 → 83.6–117.75 = 34.1 | ok |
| `--card-gap-y` 36 / card top 193 | 193, 36 | card top img 257.5 → 193.1; card 1 bottom 795 → 596.3; card 2 top 844 → 633 → gap 36.7 | ok |

Surfaces sampled (mode, ref / rec): sidebar `#fafbfd`/`#fafbfd`, nav active `#f2f3f7`/`#f2f3f7`, circle fill `#eff0f4`/`#eff0f4`, Send `#4e67e5`/`#5266e6`, Automate band left `#eeedef`/`#eeedef`, right `#f1e1e0`/`#f1e3e2`.

## Evidence

`05-fidelity-validation/comparisons/mercury-24-home-shell-review/` (compare output, my render) and `05-fidelity-validation/difference-maps/mercury-24-home-shell/`: `pills-stack.png`, `movemoney-stack.png`, `balance-stack.png`, `accounts-stack.png`, `band-title-stack.png`, `sidebar-stack.png`, `lower-stack.png` (each: reference / recreation / 50% overlay).

## Re-review (round 2), 2026-12-03

### Verdict: **pass**

Rebuilt at **1.2698** (viewport 1512×945, `render.png` 1920×1200), so I reviewed it fresh rather than just against the fix list. The scale change is justified: `01-reference-library/SCALES.md` matches the sidebar to Mercury 02 at k = 1.000 (NCC 0.95), and the rebuild's sidebar edge falls on the reference pixel for pixel (below).

**Integrity: pass.** `position: fixed` only on the help button (`right/bottom` from tokens), `absolute` only on the notification dot (`top: 0; right: 2px` inside its circle). A grep for fractional px that also catches values without a leading zero (`(^|[^0-9])\.[0-9]+px`) finds 0 matches, and there are none in the token block either; all tokens are whole px. There is no `text-stroke`, `transform` or `zoom`. Four small negative margins remain (the name mask −4/−2, three −1 alignments); they are acceptable and were already present in round 1. Inter is self-hosted and loaded (`InterLocal 100 900 loaded`). There are no logos or real names.

**Fresh render:** `node tools/shoot.mjs …/index.html …/comparisons/mercury-24-home-shell-review2/review-render.png 1512 945 1.2698413` (with `--disable-lcd-text`). Output is 1920×1200 = ref, pixel-identical to the builder's render.

| Region | SSIM | % off |
|---|---|---|
| sidebar | .956 | 2.88 |
| workspace-switcher | .970 | 2.83 |
| nav-items | .913 | 5.38 |
| top-band | .945 | 2.36 |
| search | .908 | 3.36 |
| page-title | .934 | 6.57 |
| action-pills | .911 | 7.89 (was .809 / 10.68) |
| balance-card | .948 | 2.37 |
| accounts-card | .903 | 5.06 |
| lower-cards | .967 | 1.46 |
| global | .958 | 2.09 |

**Structure (CSS px at 1.2698, ref / rec):**
- Sidebar run 196.9–216.6 / 196.9–216.6.
- Active nav pill 88.2–123.6 / 88.2–124.4.
- Balance card left border 378.8–379.6 / 378.8.
- Card top 203.2 / 202.4.
- Accounts card right 1348.2 / 1349.0 (+0.8).
- Text-band tops in the balance, accounts and lower cards are all within 1.6 (the largest is the balance figure top, 258.3 / 256.7).
- Overlays checked by eye: `r2-top-stack.png`, `r2-cards-stack.png`, `r2-sidebar-stack.png`, `r2-lower-stack.png`.

**Round-1 fixes:**
1. Action pills: **fixed.** Mid-height extents:
   - ref 379.6–464.6 · 473.3–578.0 · 589.8–689.1 · 700.9–803.2 · 815.1–932.4 · 943.4–1088.3
   - rec 379.6–463.0 · 474.1–578.0 · 589.8–688.3 · 700.1–802.5 · 813.5–930.8 · 942.6–1087.5
   - The worst edge is Upload Bill's left, at 1.6 CSS (2 img px); the rest are within 0.8. The overlay ghosts cleanly.
2. Move Money: **fixed.** Weight 500 (label ink 612 vs ref 588 px), and the chevron is grey (`r2-top-stack.png`).
3. Segmented toggle off half: **fixed.** `#f5f6f8` vs ref `#f6f7f9`. The table icon is lighter.

**Token spot-check at 1.2698:**
- `--sidebar-w` 216: ref sidebar run ends at 216.6 = rec.
- `--nav-h` 36: ref pill 88.2–123.6 = 35.4.
- Card top (band 63 + title/actions/cards-top): ref 203.2, rec 202.4.
- Surfaces match within 1 level: sidebar `#fafbfd`, nav active `#f2f3f7`, circle fill `#efeff6`/`#eff0f4`.

**Remaining (accepted, font substitution):** glyph shapes in the nav, title and pills; account amounts set in tabular Inter.
