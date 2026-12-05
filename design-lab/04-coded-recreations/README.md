# Coded recreations (Phase 4)

Internal design exercises only: never publish, never put in an Artifact, never ship (see `AGENT-BRIEF.md`, legal limits). The goal is to learn the craft by rebuilding a reference exactly, **with no reinterpretation**. Matching it is the point; improving it is not.

## Shortlist (from `03-targeted-references/README.md`)

| ID (folder) | Reference | Covers |
|---|---|---|
| `mercury-24-home-shell` | `01-reference-library/mercury/24-home-new-shell.jpg` | Shell, Home |
| `mercury-25-insights` | `01-reference-library/mercury/25-insights-cashflow-ai-trends.jpg` | Analytics, insights |
| `mercury-01-table` | `01-reference-library/mercury/01-transactions-table-banking-ai-category.jpg` | Dense table |
| `mercury-02-drawer` | `01-reference-library/mercury/02-transactions-detail-drawer.jpg` | Drawer over table |
| `linear-19-project` | `01-reference-library/linear/19-project-overview-update-progress.jpg` | Recovery full page |
| `linear-36-settings` | `01-reference-library/linear/36-settings-team-ai-section-danger-zone.jpg` | Settings |
| `ramp-39-approval` | `01-reference-library/ramp/39-ai-request-approver-recommendation.png` | Approval decision |
| `attio-27-ask-panel` | `01-reference-library/attio/27-workflow-built-by-ask-attio.jpg` | Docked AI panel |
| `perplexity-05-answer` | `01-reference-library/ai-products/perplexity/05-answer-inline-citations-sources-usage.jpg` | AI answer with sources |

Regions for each: `03-targeted-references/regions/<reference-stem>.json` (reference image pixels), with an `-overlay.png` preview.

## Method (every recreation follows this)

1. **Read first:** `AGENT-BRIEF.md`, `00-reclaim-context.md`, `08-lessons-learned/README.md`, `02-design-studies/visual-taste.md`, the experience file in `03-targeted-references/` that names your reference, and the study sections that measured it (grep the studies for the reference file number). Open the reference image and its regions overlay and look at them before writing code.
2. **Folder:** `04-coded-recreations/<ID>/` holding:
   - `index.html`: one file, plain HTML + inline CSS, no frameworks, no external JS;
   - `icons/`: hand-drawn SVGs if needed;
   - `ref.png`: the reference with the Mobbin band (or other overlay) cropped off;
   - `render.png`: the latest screenshot;
   - `notes.md`: scale, viewport, font substitutions, every measurement used (M:/E:), deviations, and an iteration log (one line per round with per-region scores).
3. **Geometry:** CSS viewport = cropped reference size ÷ scale. Mobbin 1920 px web screens are either 1.333 (1440 viewport) or 1.2698 (1512 viewport; Perplexity 05, Linear 19 and 36 are 1.2698). Test 4–6 clear edges at both and use the one that lands on whole CSS px (see `08-lessons-learned`). Ramp 39 is M: 1.60 (`01-reference-library/ramp/index.md`). Render with `node tools/shoot.mjs <ID>/index.html <ID>/render.png <cssW> <cssH> <scale>` so `render.png` has the same pixel size as `ref.png`.
4. **Fonts:** free fonts only. Inter for Linear and Attio. For proprietary faces (Mercury, Ramp, Perplexity), pick the closest free face by measuring advance widths with `tools/interfit.py` against known strings in the reference, and record the choice and fit in `notes.md`. Self-host the font file in the folder if a CDN is unreliable.
5. **Content:** keep the reference's visible demo text (it is placeholder data) so text positions can be compared. Replace real person names, emails and photos with synthetic ones of the same length, and replace third-party logos with a neutral grey mark of the same size and shape.
6. **Compare and iterate:** `py -3 tools/compare.py <ID>/ref.png <ID>/render.png 05-fidelity-validation/comparisons/<ID> <regions.json>` (if you cropped the reference, shift the region boxes to match and save the shifted file as `<ID>/regions.json`). Look at `overlay.png`, `diff.png` and every `region-*.png` each round. Fix the largest structural misalignment first (shell widths, row pitch, column x-positions, type size), then color, then detail. Keep going until key edges (dividers, column starts, baselines of the first rows, button boxes) ghost by no more than about 1 CSS px in the overlay, or until the remaining difference is explained by font substitution or JPEG noise, which you then name in `notes.md`.
7. **Build real layout, not a tracing (added 2026-12-03).** The point is to recover each product's *system*, so Phase 6 can learn from it. A page of absolutely positioned elements at fractional coordinates matches pixels but teaches nothing, and it does not count.
   - Put the measured system at the top of the CSS as custom properties: type scale (size/line-height/weight), greys and surfaces, spacing steps, radii, row heights, column widths. Use whole CSS px (half px only where measured, e.g. hairlines).
   - Lay the page out with normal flow, flex and grid using those tokens. Positions should come out of the layout, not from `top`/`left`.
   - `position: absolute/fixed` only for layers that genuinely float in the product (drawers over content, popovers, toasts, floating buttons). No fractional `px` values outside the token block.
   - In `notes.md`, list the tokens with their evidence (M:/E:). Where the layout cannot hit the reference without a magic number, keep the system value, accept the difference, and explain it. That difference is a finding.
   - A reviewer will grep for `top:`/`left:` and fractional px; a traced build fails Phase 5 regardless of scores.
8. **Do not self-certify.** Report numbers and evidence. Phase 5 independent reviewers decide whether a recreation passes.
9. Save as you go. Append one line per recreation under Phase 4 in `STATUS.md`. Do not commit.
