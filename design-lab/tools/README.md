# Tools

| Script | What it does | Example |
|---|---|---|
| `shoot.mjs` | Screenshot a local HTML file or URL at an exact viewport and device scale (Playwright + Chromium) | `node tools/shoot.mjs page.html out.png 1440 900 2` |
| `dc-to-html.mjs` | Turn a static design-canvas `.dc.html` file into a plain HTML page so it can be screenshotted | `node tools/dc-to-html.mjs v2/Main.dc.html out/Main.html` |
| `compare.py` | Compare reference and recreation: side-by-side, 50% overlay, amplified difference map, and SSIM / mean difference / % pixels off, globally and per named region | `py -3 tools/compare.py ref.png rec.png out_dir regions.json` |
| `sidebyside.py` | Annotated side-by-side crops: crop regions from several screenshots, scale to one height, add titles, red marker boxes and notes (spec JSON) | `py -3 tools/sidebyside.py spec.json out.png` (see `02-design-studies/evidence/ai/specs/make_specs.py`) |
| `colorprobe.py` | Colour and surface measuring: flat-patch and mode sampling, text ink, WCAG contrast, hairline edges, line profiles (shadows), surface runs, accent share by hue, corner-radius fit, swatch sheets | `py -3 tools/colorprobe.py selftest`; see `02-design-studies/evidence/color/scripts/` |

`regions.json` is a list of `{"name", "x", "y", "w", "h"}` boxes in reference pixels. Always define regions for the parts that matter (sidebar, header, table header, first rows, drawer, buttons). See `08-lessons-learned/` for why global scores alone mislead.

Renders of the V2 mockups are in `02-design-studies/v2-renders/` (1440×900 at 2x; Approval at 390×844 at 3x).

- `layout_measure.py`: divider lines and their extent, text bands, row pitch, fills, shared left edges, ink share, overlay drawing helpers (self-check: `py -3 tools/layout_measure.py`).
- `spacing_overlays.py`: regenerates the annotated evidence for `02-design-studies/spacing-and-layout.md` (run from `design-lab/`).
- `typemeasure.py`: per text line in a crop: baseline, cap/figure height, x-height, darkness (weight proxy), ink colour, and font size derived from a cap ratio (`py -3 tools/typemeasure.py IMG x0 y0 x1 y1 scale cap_ratio`).
- `interfit.py`: renders the same string in Inter (variable) at candidate sizes/weights and reports width and implied letter-spacing against a screenshot sample.
- `type_evidence.py`: regenerates the annotated evidence for `02-design-studies/typography.md` (run from `design-lab/`).
- `fontfit.mjs`: fits free Google Fonts to measured ink widths in Chromium (canvas `measureText`); per font and style it reports the implied size, its spread across strings, cap error and x/cap ratio (`node tools/fontfit.mjs spec.json`).
- `scaletest.py`: measures sub-pixel edges (hairline centroids, fill 50% crossings) and reports how close they land on the CSS pixel grid at 1.3333, 1.2698 and neighbours (`py -3 tools/scaletest.py IMAGE spec.json`).
- `autoscale.py`: automatic Mobbin scale test; finds thin rules, scores their sub-pixel centroids on the half-px grid at 1.3333 and 1.2698 (abs and offset-free pair scores; random 0.125) (`py -3 tools/autoscale.py IMG... [--json out.json]`).
- `scalematch.py`: relative scale of two captures of one product; resizes the candidate by k and matches the anchor's region (NCC of gradients); k = 1 means same scale (`py -3 tools/scalematch.py ANCHOR x0 y0 x1 y1 CANDIDATE...`).
- `scale_convert.py`: converts a recreation's px tokens from one capture scale to another (used for Mercury 24/25, 1.3333 → 1.2698).
