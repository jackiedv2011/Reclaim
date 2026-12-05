# Fidelity validation (Phase 5)

Independent reviewers judge each Phase 4 recreation. Builders never mark their own work as passing. A reviewer did not build what they review.

## What a reviewer does, per recreation

1. **Read first:** `AGENT-BRIEF.md`, `08-lessons-learned/README.md`, `04-coded-recreations/README.md` (the method, especially step 7), the recreation's `notes.md`, and the reference's experience file in `03-targeted-references/`.
2. **Integrity checks (any failure = fail):**
   - No tracing: `position: absolute/fixed` only on layers that float in the product, with no `top:`/`left:` layout. No fractional px outside the token block, apart from SVG geometry and measured hairlines.
   - A token block exists, and its values are the ones the layout uses.
   - Free fonts only. No third-party logos, real people's names, emails or photos.
3. **Fresh render:** render it yourself with `node tools/shoot.mjs` at the viewport and scale given in `notes.md`. Check that your PNG is the same size as `ref.png`, and that the fonts actually loaded (compare against the builder's `render.png`). Do not trust the builder's render or scores.
4. **Compare:** run `py -3 tools/compare.py ref.png <your render> 05-fidelity-validation/comparisons/<ID>-review <regions.json>`. Then judge by eye from the overlay, the diff and the region crops, not from SSIM. Check:
   - **Structure:** shell widths, bands, column starts and row pitch. Key edges should ghost by at most ~1 CSS px.
   - **Type:** sizes and weights within 1 px of the reference, and the same line breaks. Glyph-shape differences from font substitution are acceptable; wrong size or weight is not.
   - **Colour:** surfaces, greys and rules within a few levels. Sample them yourself.
   - **Components:** buttons, chips, badges, inputs and icons the right size and in the right place.
   - **Whether the builder's explanation holds:** spot-check 3 of the "differences and causes" in `notes.md`.
   - **Token spot-check:** re-measure 3 tokens from `ref.png` yourself.
5. **Verdict:** **pass**, **pass with fixes** (a list of concrete, small fixes), or **fail** (with reasons). Write `quality-reports/<ID>.md` containing: the verdict, the integrity results, your region table, the problems ranked by how much they hurt fidelity, and the token checks. Put annotated evidence in `difference-maps/<ID>/` (callouts on the overlay or crops), and open every image before citing it.

## After review

The orchestrator sends fixes back to the builder or a fixer agent. A recreation is done when a reviewer gives it **pass**. Results are summarised in `quality-reports/README.md`.
