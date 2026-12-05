# Lessons learned

Newest at the bottom. Each lesson says what happened, why it matters, and what to do instead.

## 2026-12-03 · Agents must save as they go

**What happened.** All five Phase 2 study agents hit a usage limit partway through. None had written a file yet, so their reading and measuring existed only in their own context.

**Do instead.** Write the output file early and add to it section by section, and save evidence crops as they are made. A stopped agent should leave usable partial work on disk.

## 2026-11-30 · Global SSIM is nearly meaningless for UI screens

**What happened.** Testing `tools/compare.py`, two *different* V2 screens (Home and Findings) scored a global SSIM of **0.88** against each other, with only 4.4% of pixels differing by more than 24/255. The sidebars alone scored 0.994.

**Why it matters.** App screens are mostly flat background. Any two screens with the same shell and canvas color score high, even when every piece of content differs.

**Do instead.** Judge fidelity per region (sidebar, header, table header row, first rows, drawer, buttons, charts), look at the difference map and side-by-side crops, and measure type and spacing directly. Treat global SSIM only as a sanity check that something is badly off.

## 2026-12-03 · Measuring spacing from screenshots

**What happened.** The spacing study measured shells, tables and drawers across 8 products and V2 with `tools/layout_measure.py`.

**What worked.**
- Find dividers by comparing each row/column with the one 2 px away on both sides (`hlines`/`vlines`), not by thresholding darkness: hairlines at #ebebeb on white are only 4-6 luminance levels off. Then call `hline_extent` to see *how far* a rule runs; full-bleed vs inset rules turned out to be a real design difference.
- Row pitch is most reliable from the repeat of rules or text-band tops over 8+ rows; single gaps carry JPEG and anti-alias noise of 1 image px.
- Fills (selected rows, group headers, panels) are 1-10 levels off the canvas: use `runs_along` with delta 2-3 on a single row/column.
- Count *shared* left edges (3+ text blocks, `alignment_lines`), not all edges, and look at what shares the first edge. The count alone did not separate good from generic; the head/body near-miss did.

**Pitfalls.**
- Mobbin scale 1.333 is an estimate: Mercury rows measure 47.6 (almost surely 48). State values as measured and give the likely design value as E:. Do not conclude anything from 1-2 px differences between Mobbin products.
- Video and docs frames (Ramp) mix scales (sidebar 190 vs 214 CSS px across two sources); use them for proportions and pitch only.
- Drawer edges with shadows: the shadow ramp is 20-40 image px wide; the edge is where the ramp jumps back to the panel colour, not the first darker column.
- V2 CSS is the ground truth for V2: tally spacing values from the `.dc.html` source rather than measuring renders when you need exact values.
- A Windows console needs `PYTHONIOENCODING=utf8` to print V2 source (it contains the command-key symbol).

## 2026-12-03 · Static renders hide fold problems; measure button positions

**What happened.** The V2 renders looked complete, but measuring with Playwright showed the Findings drawer's Confirm button starts at 938 CSS px in a 1440×900 viewport and the phone approval's "Approve and send" at 847 CSS px in a 390×844 viewport. Both decisions are below the fold, and neither screenshot shows them, so a visual review of the PNGs reads it as "no buttons" rather than "buttons too low".

**Correction (independent review, 2026-12-03).** The positions are right, but the conclusion was wrong. The mockups set `min-height: 1000px` on the artboard. At `100vh` the drawer buttons sit at 838–876 in a 900 px viewport and the phone Approve at 691, both visible. The real fault is that the buttons are not pinned, so longer content would push them off. Evidence: `02-design-studies/evidence/review/v2-fold-artboard-artefact.png`. **Lesson on the lesson:** before blaming a layout, check whether the harness (artboard size, min-height, viewport) caused the measurement.

**Why it matters.** Triage speed (D4) and Marco's seconds-long approval (D10) depend on the decision being visible without scrolling.

**Do instead.** For every review screen, query the primary buttons' `getBoundingClientRect()` at the target viewport (see `02-design-studies/evidence/interaction/scripts/v2_findings_buttons.cjs`) and treat anything below the viewport height as a defect unless it is in a sticky footer.

## 2026-12-03 · Video-frame scale from the index can be wrong; check it against known text

**What happened.** Ramp's 2560 px video frames were indexed as 2x, but the measured body cap height (17 image px) implies about 1.6–1.7x if the body is 14 px. Ramp 34 (a docs composite) is about 1x and soft.

**Why it matters.** Absolute CSS sizes derived from a wrong scale propagate into V3 tokens.

**Do instead.** For video frames and docs composites, report cap heights in image px and as ratios (title/body), and only convert to CSS px after checking the scale against a UI element of known size. Note the uncertainty next to the number.

**Resolved (Phase 2 corrections).** Calibrated per source by matching identical strings against the 2x anchor (06): 01 = 1.80x, frames 26–30 = 1.73x, 39 = 1.60x (`02-design-studies/evidence/corrections/ramp-scale-calibration.png`). Even docs PNGs can be off; calibrate every source before converting.

## 2026-12-03 · Read the mockup source before measuring pixels

**What happened.** V2 values (glyph sizes, colors, toast position, row fill) were exact in the inline CSS of `v2-renders/html/*.html`; pixel measurement would only have approximated them, and the source revealed things pixels cannot (no `:hover` rule for rows; the toast is in document flow).

**Do instead.** For our own mockups, quote the source CSS as M: (method: "source CSS") and reserve pixel measurement for third-party references.

## 2026-12-03 · Frame pairs: check which came first

**What happened.** Rillet frames 15 (2:21) and 16 (2:22) were first read as "generating → filled"; the timestamps show the reverse (the presenter pressed Regenerate). Order changes the story the pair tells.

**Do instead.** Always state the timestamps and direction of a before/after pair, and look for the pointer position in the first frame.


## 2026-12-03 · Measuring type from screenshots: calibrate first, prefer widths over heights

**What happened.** The first version of `tools/typemeasure.py` derived font size from line ink height and over-read figure strings by 5–10% (the `$` and round figures overshoot), and a gap bug split every glyph column. Checking against V2 renders, where the CSS is known, caught both. At Mobbin's 1.333 scale a 13 px line has a cap height of ~12 image px, so one pixel of quantisation is ±1 px of font size.

**Why it matters.** A 1 px error is the difference between "13 vs 14 px body", which is exactly the decision Phase 6 needs.

**Do instead.**
- Calibrate on a render with known CSS (V2 at 2x, and the same render downsampled to 1920 px wide to mimic Mobbin) before measuring references. Geist: letters ~0.70 em, figure strings ~0.75 em.
- Measure height per glyph (mode of glyph heights on the baseline), not per line, and use letters with flat tops for size; treat figure strings as ~3–5% tall.
- Average the same style across many rows (different sub-pixel phases), and for known faces fit the *width* of the exact string (`tools/interfit.py`); widths of 100+ px settle size and tracking far better than heights.
- Weight: compare a darkness proxy only between samples of similar size and scale (large text reads lighter than small text at the same weight).
- Colour from thin JPEG text reads lighter than the CSS; sample the darkest 3% of ink pixels on thick strokes and call it approximate.
- Video frames (Ramp `ayjnY1g6XLo`) can be at a different effective viewport than the index says; normalise sizes to the body text and report ratios.

## 2026-12-03 · Measuring icon strokes and component boxes (component study)

**What happened.** The brief assumed V2's `stroke-width="1.8"` icons were heavier than the references. Measured, they render at 1.2 CSS px (1.8 units × 16/24), inside the reference range (Mercury 1.15, Linear 1.25, Stripe 1.35). The attribute value alone gave the wrong conclusion. Likewise the brief's "36 px search well" renders at 34 px.

**Do instead.**
- Convert SVG strokes to rendered px (`stroke-width × size ÷ viewBox`) before comparing, then confirm from pixels.
- `tools/measure.py stroke` uses coverage-weighted run widths. Calibrated on synthetic lines, the 25th percentile is about 0.92 × the true width (the median overstates it, because runs along a stroke or across a diagonal are longer). Report `p25 / 0.92`, ±0.15 CSS px.
- For container sizes (buttons, badges, checkboxes), use a low ink threshold (4–6 levels) so the faint 1 px border counts; the default text threshold (40) only finds the label. A threshold of 3–4 can also pick up drop shadows, so check the box against a luminance profile on one column (as done for the V2 search well: 68 img px = 34 CSS).
- Detect table rules in an *empty* vertical strip (no text). A strip through text turns glyphs into false "rules". The same strip with no rules found is the evidence that a table (Linear) has no dividers.
- Alignment of icon to label: compare the icon ink centre with the label's cap-height centre (not the line box). V2 sits 0.75 CSS px low because flex centring uses the line box.
- In Git Bash, `cat > "$UNSET_VAR/file"` with no heredoc waits on stdin and hangs the call; write scripts with the Write tool or a heredoc only.

## 2026-12-03 · Measuring color on Mobbin JPEGs and Playwright renders

**What happened.** While measuring colour and surfaces (`02-design-studies/color-and-surfaces.md`), several measurements misled on the first pass:
- Body text read 10–25 levels lighter than its true ink, because Mobbin downsampled the captures from 2x.
- Corner-radius fits failed whenever an icon or text sat inside the corner box.
- V2's renders showed 0.6–1.1% "saturated" pixels, which turned out to be coloured fringes on antialiased text (blue at hue 202° paired with orange at 22°/37°).
- One help-centre PNG (Ramp 01) was palette-quantised, so its values repeat exactly. That makes it more precise, not less.

**Why it matters.** Each of these produces a confident but wrong hex or radius. The fringing would have made V2 look over-coloured when its accent share is actually inside the reference range.

**Do instead.**
- Sample surfaces with `mode` over a large region and report the noise. Noise above 3 means text or an edge got into the patch.
- Treat body-text inks as an upper bound on lightness. Trust inks only from titles and bold text.
- Measure hairlines by walking a line across them (`colorprobe.edge`) and report WCAG contrast. Treat the result as a lower bound.
- Measure shadows as a pixel profile outward from the edge: report reach in CSS px and peak darkness in %.
- Always save 6x corner crops and check each radius fit by eye. Cap the threshold (done in `corner_radius`) so icons do not raise it.
- Before computing accent share, mask text, or compare by hue to the brand only. Never use a raw "all saturated pixels" figure on renders.
- Crop presentation frames (Rillet's purple frame, Ramp's green frame) before computing any share. Rillet's share stays unreliable even after cropping.
- Inks sampled at the 5×5 centre of small coloured dots are accurate to about ±10 levels on JPEG.

## 2026-12-03 · Mobbin scale is not always 1.333: test for whole CSS pixels

**What happened.** The Perplexity 05 recreation found its 1920 px Mobbin capture came from a 1512 CSS viewport (scale 1.2698). At 1.2698 the sidebar (200), header (55), line pitch (26) and composer (720) all land on whole CSS px; at 1.333 none do. Mercury rows (63.5 image px) give 47.6 CSS at 1.333 but exactly 50.0 at 1.2698, so earlier "Mercury 48" values may really be 50. **Update:** Perplexity 05 and Linear 19/36 are 1.2698. Mercury 24 and 25 are also 1.2698 (corrected: an earlier hand-built `tools/scaletest.py` spec put them at 1.333 because bordered boxes were scored as fill edges; both were rebuilt at 1.2698 and re-fit to the 216 / 220 sidebars of Mercury 02 / 01). Scale can differ per capture, so always test, and score 1 px borders at their centres. Mercury 01 and 02 (transactions table and drawer) are 1.2698, counting 1 px borders: rows are **50** CSS, drawer **394** with a **7** inset, sidebar 216–220. So the studies' "Mercury rows 48, drawer 374, inset 8" are 1.333 readings of a 1.2698 capture and must be corrected before Phase 6 tokens use them.

**Do instead.** For every Mobbin screen, convert 4–6 clear edges at both 1.333 and 1.2698 and use the scale that puts them on whole CSS px. Record it in notes.md and in the product index. Treat CSS values from earlier studies that assumed 1.333 as provisional until a screen is calibrated.

**Update (Phase 3 calibration, `01-reference-library/SCALES.md`).** All 50 cited Mobbin screens are 1.2698, including Mercury 24 and 25: their sidebars are pixel-identical to Mercury 02 and 01, so the hand-built 1.333 results above were wrong (bordered-box edges scored as fill edges). Two checks catch this: `tools/scalematch.py` (a screen whose shell matches a calibrated anchor at k = 1 has its scale) and `tools/autoscale.py` (scores rules on the half-px grid, where Chrome snaps borders at 2x; validated on V2 downsampled to a true 1.333).

## 2026-12-03 · Pixel scores reward tracing; require real layout

**What happened.** The first recreations scored well, but most were traced: hundreds of `position:absolute; top:…px` values at fractional coordinates taken from the reference (Linear 19 had about 225 `top:` and about 690 fractional px, Attio 27 had no flex or grid at all). A traced page matches pixels and recovers none of the product's system: no spacing scale, no row rhythm, no type scale.

**Do instead.** Recreations put a token block first (whole-px type, colour, spacing, radii, widths), then use flow, flex and grid; absolute positioning only for layers that float in the product. Where the system cannot reach the reference, keep the system and record the difference as a finding. Reviewers grep for `top:`/`left:` and fractional px before looking at scores. Rule added as step 7 of `04-coded-recreations/README.md`.
