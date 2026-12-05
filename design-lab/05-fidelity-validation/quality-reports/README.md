# Phase 5 results

All 9 recreations pass independent review (2026-12-03). Builders never judged their own work; three reviewers did, over up to three rounds. Each report keeps every round.

| Recreation | Scale | Round 1 | Final | Notes for Phase 6 |
|---|---|---|---|---|
| mercury-24-home-shell | 1.2698 | pass with fixes | **pass** (round 2) | Rebuilt from 1.333 after the scale correction |
| mercury-25-insights | 1.2698 | pass with fixes | **pass** (round 2) | Toolbar button widths are fitted per button, so they are not system values |
| mercury-01-table | 1.2698 | fail (integrity: fake-bold stroke) | **pass** (round 3) | Line-end drift comes from the DM Sans substitute |
| mercury-02-drawer | 1.2698 | pass with fixes | **pass** (round 2) | Drawer edges exact |
| linear-19-project | 1.2698 | pass with fixes | **pass** (round 2) | 3 non-blocking leftovers in the report |
| linear-36-settings | 1.2698 | pass with fixes | **pass** (round 2) | |
| ramp-39-approval | 1.60 | pass with fixes | **pass** (round 2) | The 10 border-snapping nudges are specific to the 1.6 render, so they are not design values |
| attio-27-ask-panel | 1.2698 | pass with fixes | **pass** (round 3) | Docked panel is 360 CSS |
| perplexity-05-answer | 1.2698 | pass with fixes | **pass** (round 2) | |

What the process caught: traced builds (fixed with method step 7), a wrong scale for every Mobbin capture (`01-reference-library/SCALES.md`), LCD-tinted text in the render harness (now `--disable-lcd-text`), a fake-bold stroke, a mis-scoped CSS selector, and reviewer errors that the builders corrected (toolbar direction, icon fill, shadow strength).

Limits: hover, focus and scroll states were not reviewed; icons and charts are approximations; text glyph shapes differ wherever a substitute font was used.
