# Agent brief

Every agent working in `design-lab/` reads this first. It is short on purpose; follow it exactly.

## Before you start

1. Read `README.md`, this file, `00-reclaim-context.md` and `STATUS.md`.
2. Read the documents for your phase, and **look at** (open as images) the reference screenshots your task depends on. Never write UI code for a pattern you have not looked at.
3. If you hit a design problem not covered here, search `02-design-studies/`, `06-design-principles/` and `08-lessons-learned/` before inventing an answer.

## Reference screenshots (`01-reference-library/<product>/`)

- **File names:** `NN-short-screen-slug.png` (or `.jpg`/`.webp` as downloaded), numbered in the order collected, for example `07-transaction-detail-drawer.png`.
- **Highest resolution available.** On Mobbin, take the full-size image, not the thumbnail. Record the pixel size and infer the device scale (a 2880 px wide desktop shot is 1440 CSS px at 2x).
- **Real application UI only.** Reject marketing renders, illustrations, concept shots and heavily cropped promo art. Open each image to check. Log rejects in the index with the reason.
- **Validate the product name** (for example "Rillet" the accounting product, not a similarly named one) and record it.
- **`index.md` in each product folder**, one row per screenshot:

| File | Screen | Experience tags | Source (page URL, and image URL if different) | Captured from | Pixels (W×H) | Scale | Notes |
|---|---|---|---|---|---|---|---|

  - *Captured from:* Mobbin (app version/date if shown), official docs, official video (URL + timestamp), Refero, other.
  - *Experience tags* (use these exact words): `shell-nav`, `home`, `table`, `detail-drawer`, `recovery-workspace`, `approvals`, `inbox`, `payments`, `vendor-profile`, `analytics`, `insights`, `ai-contextual`, `ai-workspace`, `investigation`, `settings`, `empty-state`, `loading`, `selected-state`, `menu`, `form`, `chart`, `command-bar`.
  - Below the table: a short paragraph on the product's overall visual character, and any gaps (screens you could not find).

## Measurement notation

- Write `M:` before a value measured from pixels, with the method: `M: 13px (cap height 9.4px at 2x, font-size from x-height ratio)`.
- Write `E:` before an estimate: `E: ~600 weight`.
- Always convert to CSS px and say which scale you assumed.
- Colors: sample with a script (below), give hex, and say where you sampled.

## Tools (already installed; do not install anything)

- **ffmpeg** (on PATH): crops, scaling, SSIM and difference maps.
  - SSIM: `ffmpeg -i ref.png -i rec.png -lavfi "[0:v][1:v]ssim=stats_file=ssim.log" -f null -`
  - Difference map: `ffmpeg -i ref.png -i rec.png -lavfi "[0:v][1:v]blend=all_mode=difference,eq=contrast=4" diff.png`
  - Crop: `ffmpeg -i in.png -vf "crop=w:h:x:y" out.png`
  - Inputs must be the same size; scale first if needed.
- **Playwright + Chromium:** `C:/Users/g0dpl/Documents/Projects/Dryrun/node_modules/playwright` (require it by absolute path from a Node script). Use it to screenshot recreations at an exact viewport and device scale, and to sample pixels or measure element boxes.
- **Python:** `py -3` has Pillow 12 and NumPy 2 (checked 2026-11-30). Use them for pixel sampling, color picking, edge and gap measurement, region crops and per-region SSIM.
- Put reusable scripts in `design-lab/tools/` with a one-line comment saying what they do.

## Downloading

- Download only images (and, for frame extraction, an official product demo video, deleted after frames are saved). Never run downloaded files.
- Use `curl -L -o <file> "<url>"`. Store everything under `design-lab/`.

## Legal and safety limits

- Recreations (`04-coded-recreations/`) are internal exercises. Never publish them, put them in an Artifact, or ship them.
- Use synthetic data, free fonts (Google Fonts or system), and no third-party logos. Replace logos with a neutral grey mark of the same size.
- Do not copy a product's proprietary illustrations or icon sets file-for-file. Draw equivalent strokes.

## Reporting back

- Your final message is short: what you saved (paths), counts, the 5 most important findings, gaps, and anything that needs the orchestrator's decision.
- **Do not claim success without evidence.** Point to the saved screenshots, comparisons or reports that prove it.
- Update `STATUS.md` with one line for your task.

## Reclaim experiences (for tagging and mapping)

Application shell and navigation · Home · Findings table · Finding detail drawer · Recovery workspace · Approval inbox · Payment records · Vendor profiles · Spending analytics · Proactive insights · Contextual AI assistant · Full AI conversation and investigation workspace · Settings and preferences.
