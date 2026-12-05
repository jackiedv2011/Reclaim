# Phase 2 corrections to typography.md and the spacing title rule (review-phase2.md fixes). Run from design-lab/.
import sys; sys.path.insert(0, '02-design-studies/evidence/corrections/scripts')
from patch_util import patch
C = '(contested, see visual-taste.md)'
patch('02-design-studies/spacing-and-layout.md', [
 ("*Correction:* a 56-px title row (20 px / 500 title, actions right),", "*Correction:* a 56-px title row (20 px / 500 title " + C + ", actions right),"),
])
patch('02-design-studies/typography.md', [
 ("Ramp help-centre PNGs over 2400 px wide are 2x. V2 renders are 2x.",
  "Ramp help-centre PNGs over 2400 px wide were assumed 2x; the corrections pass settled Ramp per source: docs 06 = 2.00x (anchor), docs 01 = 1.80x, video frames 26–31 = 1.73x, docs 39 = 1.60x (`evidence/corrections/ramp-scale-calibration.png`). The Ramp 06 values below are at 2x and stand. V2 renders are 2x."),
 ("4. **Greys are tinted toward the brand.** Mercury's greys lean violet (#515055, #727177),",
  "4. **Greys are tinted toward the brand.** Mercury's greys lean violet (#515055, #8b8a8f),"),
 ("| Column header | M: cap 8.25 → **~12 px** | 400 | #727177 (tertiary) | Sentence case, no rule-heavy header |",
  "| Column header | M: cap 8.25 → **~12 px** | 400 | **~#8b8a8f (≈3.4:1)** (tertiary). *Corrected:* first read as #727177; re-measured on \"Date\", \"To/From\", \"Amount\", \"Account\", \"Method\" as #89888c–#908f94, 3.2–3.5:1 (review: #8b8a8f–#8e8d92; colour study: #8b8b8f; `evidence/corrections/scripts/mercury_header_ink.py`). Mercury is a quiet-header product | Sentence case, no rule-heavy header |"),
 ("| Table amount, cents | M: dollars 11.25 vs cents 6.75 (with `$`/`−`), cents again raised and top-aligned | 400 | ink / green #266149 | Failed rows: amount struck through |",
  "| Table amount, cents | M: dollars 11.25 vs cents 6.75 (with `$`/`−`), cents again raised and top-aligned. *Note:* 6.75/11.25 = 60% only because the dollar height includes the taller `$` and `−`; figure-to-figure the ratio is 0.72–0.75 in the strip, drawer and rows (review rows 11–12), which is the ~73% used in the rules | 400 | ink / green #266149 | Failed rows: amount struck through |"),
 ("Ramp bill review (frame 30, a video frame whose scale is unreliable; values as ratios to the 1.0 body line): title 2.76×, \"Bill details\" 2.0×, field value \"December 1, 2025\" **1.41×**, field label 0.88×, queue sub-line 0.88×, verdict heading \"Review recommended\" 1.3×. If body is 14 px (as in 06), the title is ~39 px, field values ~20 px and labels ~12 px.",
  "Ramp bill review (frame 30, a video frame; values as ratios to the 1.0 body line): title 2.76×, \"Bill details\" 2.0×, field value \"December 1, 2025\" **1.41×**, field label 0.88×, queue sub-line 0.88×, verdict heading \"Review recommended\" 1.3×. *Scale now settled at 1.73x* (corrections pass): the 17 img px body cap is 9.8 CSS, so the body is ~14 px, as in 06, and the title is ~39 px, field values ~20 px and labels ~12 px. Earlier text called this frame's scale unreliable; the ratios were right and the absolute values now hold."),
 ("| Ramp bills (2-line cells) | 14 px | ~64 css | – |", "| Ramp bills (2-line cells) | 14 px | 64 css (06 at 2x; 01 and 29 agree once calibrated) | – |"),
 ("| Mercury | #131419 | #515055 | #727177 (headers), #99999c placeholder | cool violet (B > R,G by 3–6) |",
  "| Mercury | #131419 | #515055 | ~#8b8a8f (headers, ≈3.4:1; corrected from #727177), #99999c placeholder | cool violet (B > R,G by 3–6) |"),
 ("| Ramp | #1a1919 | #6d6a68 | rust #a74925 for state | warm (R > B) |",
  "| Ramp | #1a1919 | #6d6a68 | none: rust #a74925 is a *state* colour (Overdue), not a text tier; Ramp has two text tiers | warm (R > B) |"),
 ("## 6. Colour tiers (`14-text-colour-tiers.png`)",
  "## 6. Colour tiers (`14-text-colour-tiers.png`)\n\n*Correction note for `14-text-colour-tiers.png`:* its burned-in Mercury tertiary swatch (#727177) is wrong; Mercury's header ink is ~#8b8a8f (≈3.4:1), and its Ramp \"tertiary\" swatch is the rust state colour, not a text tier. The table below is corrected; the image is not regenerated."),
 ("- Column headers 12 px tertiary grey regular (matches Mercury and Ramp). Row height 44 px (within the 42–48 band).",
  "- Column headers 12 px tertiary grey regular (matches Mercury, ~3.4:1, and Ramp) " + C + ". Row height 44 px (within the 42–48 band)."),
 ("| `meta` | 12 / 16 | 400 | 0 | tertiary #6b726e | column headers, timestamps, counts, kbd hints, captions |",
  "| `meta` | 12 / 16 | 400 | 0 | tertiary #6b726e " + C + " | column headers " + C + ", timestamps, counts, kbd hints, captions |"),
 ("| `body` | 13 / 20 | 400 | 0 | primary #141716; secondary #4d5450 |", "| `body` | 13 / 20 | 400 | 0 | primary #141716; secondary #4d5450 " + C + " |"),
 ("| `title` | 28 / 34 | 400 | −0.015 em | primary | page titles; detail amounts |", "| `title` | 28 / 34 " + C + " | 400 | −0.015 em | primary | page titles; detail amounts |"),
 ("| `entity` | 40 / 44 | 400 | −0.02 em | primary | vendor or recovery name on its full page (Ramp pattern), optional |",
  "| `entity` | 40 / 44 | 400 | −0.02 em | primary | vendor or recovery name on its full page (Ramp pattern), optional. Source: Ramp 06, which is the 2.00x anchor of the Ramp calibration, so the 40 stands |"),
 ("2. **Two weights:** 400 and 500. No 600 or 700. Never bold a data cell; never show selection by weight.",
  "2. **Two weights:** 400 and 500. No 600 or 700. Never bold a data cell; never show selection by weight " + C + ": components sets amounts, finding type and chart figures at 500 and monograms at 600 (review C3)."),
 ("Table and proof amounts keep full-size cents. Negative", "Table and proof amounts keep full-size cents " + C + ": components proposes tertiary-ink cents (review C13). Negative"),
 ("5. **Colour:** three text tiers plus placeholder from one faint green-grey family (draft values above).",
  "5. **Colour:** three text tiers plus placeholder from one faint green-grey family (draft values above) " + C + ": colour and components give different hexes (review C2)."),
 ("Every page has a `title`, and it is the largest text on that page", "Every page has a `title` " + C + " (size: 28 here, 20/500 in spacing, review C4), and it is the largest text on that page"),
 ("- **Geist vs a less recognisable face.** D9 fixes Geist, but Geist + neutral greys is the Vercel/shadcn default look. The draft rules above remove most of that signal; if the V3 recreation still reads generic, the orchestrator should ask the founder whether Inter Display for titles (Linear's split) is acceptable.",
  "- **Geist vs a less recognisable face.** D9 fixes Geist, but Geist + neutral greys is the Vercel/shadcn default look. The draft rules above remove most of that signal. Inter Display for titles is **not a V3 option**: it would reopen settled decision D9, so it stays a question for the founder only (review §4)."),
 ("- **Ramp frame 30** has an unreliable scale; its values are given as ratios only.",
  "- **Ramp frame 30** scale is now settled at 1.73x (corrections pass); its ratios and the derived ~14 px body hold."),
])
