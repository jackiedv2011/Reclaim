# Phase 2 corrections: settle Ramp's per-source scale in the reference index, close the lesson, log STATUS. Run from design-lab/.
import sys; sys.path.insert(0, '02-design-studies/evidence/corrections/scripts')
from patch_util import patch
P = '01-reference-library/ramp/index.md'
s = open(P, encoding='utf-8').read()
# Frames 26-30 share one cell text; replace each row's scale cell by file name.
lines = s.split('\n')
for i, l in enumerate(lines):
    for f in ('26-', '27-', '28-', '29-', '30-'):
        if l.startswith('| ' + f) and '| 2560×1322 | E: 2x' in l:
            lines[i] = l.replace('| 2560×1322 | E: 2x (1280×661 CSS) |', '| 2560×1322 | M: 1.73x (~1480×764 CSS; calibrated) |').replace('| 2560×1322 | E: 2x |', '| 2560×1322 | M: 1.73x (calibrated) |')
open(P, 'w', encoding='utf-8').write('\n'.join(lines))
assert s.count('E: 2x (1280×661 CSS)') == 1 and open(P, encoding='utf-8').read().count('M: 1.73x') == 5
patch(P, [
 ("Frames from video `ayjnY1g6XLo` are 2560×1322 (E: 1280×661 CSS at 2x; no camera zoom unless noted).",
  "Frames from video `ayjnY1g6XLo` are 2560×1322 (no camera zoom unless noted).\n\n**Scale calibration (Phase 2 corrections, 2026-12-03).** The \"2x\" in the Scale column was an assumption from pixel width and is wrong for several files. Measured by matching identical strings and rows at native pixels against 06 (\"Overview\", \"Amount\", \"Recurring bills\", the two-line bill row): **06 = 2.00x** (the anchor: an unframed retina PNG whose 14 px body and 64 px rows fit exactly), **01 = 1.80x**, **video frames 26–30 = 1.73x** (the earlier 1.6–1.7x estimate from the body cap was close), **39 = 1.60x**. Cross-check: the two-line bill row is 64 CSS in 06, 01 and 29 once each file's own scale is used. Evidence: `02-design-studies/evidence/corrections/ramp-scale-calibration.png`, script `02-design-studies/evidence/corrections/scripts/make_ramp_scale.py`. Other files keep their indexed scale unverified; 40 and the remaining 2x crops have not been calibrated, so use them for proportions only."),
 ("| 2986×1686 | 2x (~1493 CSS) |", "| 2986×1686 | M: 1.80x (~1659 CSS; calibrated, was indexed 2x) |"),
 ("| 3304×1800 | 2x (~1652 CSS) |", "| 3304×1800 | M: 2.00x (~1652 CSS; calibration anchor) |"),
 ("| 1478×1650 | 2x crop |", "| 1478×1650 | M: 1.60x crop (calibrated, was indexed 2x) |"),
])
patch('08-lessons-learned/README.md', [
 ("**Do instead.** For video frames and docs composites, report cap heights in image px and as ratios (title/body), and only convert to CSS px after checking the scale against a UI element of known size. Note the uncertainty next to the number.",
  "**Do instead.** For video frames and docs composites, report cap heights in image px and as ratios (title/body), and only convert to CSS px after checking the scale against a UI element of known size. Note the uncertainty next to the number.\n\n**Resolved (Phase 2 corrections).** Calibrated per source by matching identical strings against the 2x anchor (06): 01 = 1.80x, frames 26–30 = 1.73x, 39 = 1.60x (`02-design-studies/evidence/corrections/ramp-scale-calibration.png`). Even docs PNGs can be off; calibrate every source before converting."),
])
patch('STATUS.md', [
 ("settle Ramp's scale, add Payments-ledger and docked-AI-panel measurements.\n",
  "settle Ramp's scale, add Payments-ledger and docked-AI-panel measurements.\n- 2026-12-03 Phase 2 corrections applied to the six studies: fold wording restated as \"not pinned\" (938/847 explained as the 1000 px artboard), factual misses re-measured (Mercury header ~3.4:1, V2 drawer 400 = 27.8%, composers 686/720 CSS, Mercury drawer 2 rules), Ramp scale settled per source (06 2.00x, 01 1.80x, frames 1.73x, 39 1.60x; `evidence/corrections/`), new Payments list (components §1a) and docked AI panel (ai-layer §2a) sections, contested rules marked \"(contested, see visual-taste.md)\" but not resolved.\n"),
])
