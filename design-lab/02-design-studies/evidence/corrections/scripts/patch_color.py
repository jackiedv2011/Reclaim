# Phase 2 corrections to color-and-surfaces.md (review-phase2.md fixes). Run from design-lab/.
import sys; sys.path.insert(0, '02-design-studies/evidence/corrections/scripts')
from patch_util import patch
C = '(contested, see visual-taste.md)'
patch('02-design-studies/color-and-surfaces.md', [
 ("| Column header | `#8b8b8f` | 3.4 |", "| Column header | `#8b8b8f` (re-measured `#89888c`–`#908f94` in the corrections pass, review `#8b8a8f`) | 3.2–3.5 |"),
 ("Measured on 01 (bills list, help-centre PNG at 2x, palette-quantised), 06 (vendor profile, 2x) and 28 (bill draft with a fraud verdict, video frame at 2x).",
  "Measured on 01 (bills list, help-centre PNG, palette-quantised), 06 (vendor profile, 2x) and 28 (bill draft with a fraud verdict, video frame). *Scale corrected:* 01 is 1.80x and the video frames (28) are 1.73x, not 2x (calibrated against 06 in `evidence/corrections/ramp-scale-calibration.png`). Colours are unaffected; CSS sizes below are corrected."),
 ("| Tab underline | M: `#1a1919`, 2 CSS px, on a `#e8e5e3` 1 px baseline |", "| Tab underline | M: `#1a1919`, 2.2 CSS px (4 img px at 1.80x; was 2 at 2x), on a `#e8e5e3` 1 px baseline |"),
 ("| Document pane (28) | M: `#fbf9f7`. The invoice page sits on it with a warm shadow about 40 image px (≈20 CSS px) wide, deepening to `#e0dedc` at the page edge |",
  "| Document pane (28) | M: `#fbf9f7`. The invoice page sits on it with a warm shadow about 40 image px (≈23 CSS px at 1.73x; was ≈20 at 2x) wide, deepening to `#e0dedc` at the page edge |"),
 ("The verdict box is E: about 4 px (the fit of 4.5 px is borderline on the video frame).", "The verdict box is E: about 5 px (the 9 img px fit is borderline on the video frame; 4.5 at the old 2x, 5.2 at 1.73x)."),
 ("| Document preview | | | | | warm shadow ~20 px, peak about −10% |", "| Document preview | | | | | warm shadow ~23 px, peak about −10% |"),
 ("| `--surface-sunken` (search field, group band, input fill) | `#f2f4f2` | 1.11 | Linear band `#f3f3f3`, Stripe search `#f7f7fb` |",
  "| `--surface-sunken` (search field, group band, input fill) | `#f2f4f2` | 1.11 | Linear band `#f3f3f3`, Stripe search `#f7f7fb`. *Note (review §7):* only 1 level from `--surface-selected` below, so in practice one value with two meanings; merge or separate them " + C + " |"),
 ("| `--surface-selected` (selected row) | `#f3f5f3` | 1.10 | Mercury `#f7f7f9` (3%) |", "| `--surface-selected` (selected row) " + C + " | `#f3f5f3` | 1.10 | Mercury `#f7f7f9` (3%) |"),
 ("### 9.2 Text tiers\n", "### 9.2 Text tiers " + C + "\n\nTypography and components draft different hexes for the same tiers (review C2).\n"),
 ("| `--ink-1` | `#121613` | 18.3 | titles, body, amounts, column headers (Attio/Stripe school) |", "| `--ink-1` | `#121613` | 18.3 | titles, body, amounts, column headers (Attio/Stripe school) " + C + " |"),
 ("| 1 | drawer or side panel | `--line-float` edge + `-2px 0 6px -2px rgb(16 24 18 / .06)` (about 4–5 px reach, peak ≤4%, as in Mercury). Radius 12 if inset from the window, 0 if docked |",
  "| 1 | drawer or side panel " + C + " | `--line-float` edge + `-2px 0 6px -2px rgb(16 24 18 / .06)` (about 4–5 px reach, peak ≤4%, as in Mercury). Radius 12 if inset from the window, 0 if docked |"),
 ("Toasts are the inverse surface (`--ink-1` background) with no shadow beyond level 2.", "Toasts are the inverse surface (`--ink-1` background) with no shadow beyond level 2 " + C + ": components drafts a white toast (review C7)."),
 ("### 9.5 Radii ladder\n", "### 9.5 Radii ladder " + C + "\n\nComponents drafts only 6 and 12 (review C5).\n"),
 ("2. **Column headers: dark (Attio/Stripe) or quiet (Mercury)?** The draft picks dark (`--ink-1` at a smaller size), because V2's grey headers were part of the flatness.",
  "2. **Column headers: dark (Attio/Stripe) or quiet (Mercury)?** " + C + " The draft picks dark (`--ink-1` at a smaller size), because V2's grey headers were part of the flatness. Mercury's header is re-measured at ~3.4:1, so Mercury is firmly in the quiet school."),
 ("4. **Selection is a 3–5% fill, never a coloured fill, in content.**", "4. **Selection is a 3–5% fill, never a coloured fill, in content** " + C + ": interaction drafts a warm or accent-tinted current item and components a 2 px ink bar (review C8)."),
])
