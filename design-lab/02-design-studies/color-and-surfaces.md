# Color, surfaces, borders and elevation

> **Scale correction (Phase 3, 2026-12-03).** The Mobbin screens sampled here are **1.2698 image px per CSS px (1512 viewport), not 1.333** (`01-reference-library/SCALES.md`). Sizes (shadow reach, radii) are corrected inline as **"new (was old)"** (×1.05; *old* = the reading at an assumed 1.333). Colours, contrasts and percentages do not depend on scale and are unchanged.

Phase 2 design study (2026-12-03). Covers Mercury, Linear, Attio, Stripe and Ramp in depth, and Airwallex, Notion and Rillet briefly. The V3 tokens at the end are a **draft**.

Evidence: `02-design-studies/evidence/color/`
- `scripts/` contains the probe scripts. `pr.py` wraps `tools/colorprobe.py`. Run them from `design-lab/` as `py -3 02-design-studies/evidence/color/scripts/<name>.py 02-design-studies/evidence/color/scripts`.
- `raw/` contains the unedited output of every probe. Every number in this file comes from one of those logs.
- `crops/` contains 6x nearest-neighbour corner crops used to check each radius fit by eye.
- `swatches/` contains one swatch sheet (PNG) per product, plus V2 and the V3 draft.
- `v2-compare/` contains annotated side-by-side crops of V2 next to the references.

## How the numbers were measured (read before trusting any value)

- **Scale.** Mobbin images are 1920 px wide for a **1512** CSS px viewport, so 1 CSS px = **1.2698** image px (calibrated in Phase 3; this study first divided by 1.333 for a 1440 viewport, and sizes are corrected inline). The bottom 120 px Mobbin band is cut off before any sampling (`colorprobe.load`).
- **Surfaces** are measured as the `mode` (most common colour) of a large flat region, or as the mean of a flat patch. The noise reported is the mean per-channel standard deviation. A flat UI region in these JPEGs has noise 0.0–1.5. A patch with noise above 3 has text or an edge in it and was re-sampled.
- **Text colour (`ink`)** is the mean of the darkest 4% of pixels in a box around the glyphs. Mobbin downsampled the captures from 2x, which lightens thin strokes. 13 px body text therefore reads **10–25 levels lighter** than its real ink, while large titles and bold text read close to true. Treat body-text inks as an upper bound on lightness.
- **Hairlines** are measured with `edge`, which walks a short line across the divider and finds the most extreme pixel. Contrast is the WCAG luminance ratio of that pixel against the surface it sits on. Because of downsampling, a 1 CSS px line covers 1.33 image px and gets smeared, so measured line contrast is a **lower bound**. The true line is somewhat darker.
- **Shadows** are measured with `line`, a pixel profile walked outward from the edge of a floating layer. Width is the number of pixels until the profile returns to the background. Peak is the darkest step below the background, as a percentage of 255.
- **Radii** come from fitting a circle to the corner boundary (`corner_radius`). Every fit was checked by eye on the 6x crops in `crops/`. Fits that did not match the crop are marked E or left out.
- **Warm or cool.** R−B is red minus blue on a 0–255 scale. Below about 1.5 is neutral. A negative value is cool (bluish), a positive value is warm.
- **JPEG.** Chroma subsampling bleeds colour around saturated glyphs, so saturated text and dots were sampled at their centres in 5×5 patches. Reported noise above 5 on those patches means they are approximate (±10 levels).

---

## 1. Mercury: a cool near-white built from three surface values

Measured on 02 (drawer), 09 (menu), 16 (old-shell home with cards) and 17 (dark). Raw logs: `raw/merc.txt` and `raw/merc3.txt`.

| Role | Value | Where measured | Note |
|---|---|---|---|
| Canvas | M: `#ffffff` | 02, empty table area, noise 1.5 | |
| Sidebar | M: `#fbfcfe` | 02 and 16, 100% of sidebar region | Only 1.5% darker than the canvas, **and blue-tinted** (R−B −3) |
| Sidebar divider | M: `#f1f1f3`, contrast 1.10 | 02, x 268–282 | A faint line that marks the edge without drawing a box |
| Top bar divider | M: `#f3f3f3`/`#ededed`, 1.11 | 02, x 900 | |
| Table row divider | M: `#eeeef0`/`#f0f0f2`, 1.07–1.10 | 02, x 1100 | |
| Selected row | M: `#f7f7f9` (L 97.3%, cool) | 02, Google Workspace row | Only 3% below white |
| Nav active pill | M: `#f3f4f8` (new shell), `#edeff3` (old shell) | 02, 16 | Cool, R−B −5 to −6 |
| Secondary button and segment fill | M: `#f1f1f5` | 09 (Match Receipts), 16 (Transfer) | Pill-shaped, no border |
| Input fill inside a menu | M: `#fbfcfe` | 09 | The same value as the sidebar, reused |
| Card (old shell home) | M: `#ffffff` + border | 16 | |
| Chart area fill | M: `#e6e8fc` at top → `#f9fafe` at bottom | 16 | Accent hue at very low strength |
| Drawer | M: `#ffffff`, edge line `#ebebeb` | 02 | The drawer is not tinted. It is separated only by a line and a ~5 CSS px shadow (was 4) |
| Drawer shadow | M: about 6 image px (≈4.7 CSS px, was 4.5) wide, peak −10/255 (≈4%) | 02, x 1370–1420 | Very short and tight. It reads as a crisp edge, not as a float |
| Menu (popover) border | M: `#e5e5e7`, contrast 1.26 | 09 | **Twice as strong as any in-page divider** |
| Menu shadow | M: about 28 image px (≈22 CSS px, was 21) below, peak `#ececec` (−19/255 ≈ 7.5%). About 17 image px (≈13.4 CSS px, was 13) to the side, peak ≈4% | 09 | Shifted downward (y offset), soft blur |

**Text tiers** (cool greys throughout, R−B −3 to −5):

| Tier | Measured ink | Contrast on white |
|---|---|---|
| Page title | `#18171d` | 17.8 |
| Body and amounts | `#39383d` (downsampling lightens this; E: true ink about `#1e1e24`) | 10.6+ |
| Meta (drawer timestamps) | `#6a6a6e` | 5.4 |
| Field label | `#727276` | 4.8 |
| Column header | `#8b8b8f` (re-measured `#89888c`–`#908f94` in the corrections pass, review `#8b8a8f`) | 3.2–3.5 |
| Placeholder | `#95969a` | 2.9 |

**Colour:** the indigo accent is M: `#5367e7` as the Send button fill, and M: `#4f54ac` as button text and link ink. Money in is a **muted** green, M: `#39795d` ink (5.2:1), never a bright green. Failed is a dusty pink, M: `#bc718e` text inside a hairline-bordered badge.

**Radii (checked on the crops):** drawer M: 13.0 px (was 12.4). Menu M: 15.75 px (was 15). Home card M: 10.3 px (was 9.8). Input M: 5.9–7.4 px (was 5.6–7). Send, Move Money and Match Receipts are full pills (M: fits of 15–18 px on buttons about 32–39 px tall; were 14–17 and 30–37). The Failed badge is E: about 3 px.

**Dark mode (17):** sidebar M: `#11111b`, canvas `#171721`, card `#1f1f2b`, nav active `#1d1d27`. Card border `#2b2b37` (1.27), sidebar border `#24242e`. Text is `#feffff` for headings, `#dcdce6` for labels and `#90909c` for muted text (5.2:1). Money in becomes `#95bfb0`. **The Send fill stays exactly `#5367e7`.** Every dark surface carries the same blue tint (R−B −10 to −12) as the light one. One temperature runs through both themes.

**Why it works.**
- **The sidebar is 1.5% off white, and bluish.** A 1.5% step cannot be seen as a "grey panel". It is felt as a change of material, and the 1.10-contrast hairline confirms it. The blue tint (R−B −3) is what makes Mercury feel "bank": cool, clean and cold-pressed paper. If the sidebar were a neutral `#f5f5f5`, it would read as a disabled area. If it were warm, it would read as Notion.
- **The selected row (`#f7f7f9`) is lighter than the nav pill (`#f3f4f8`/`#edeff3`).** Selection inside the content is quieter than selection in the navigation, because the content has more competing marks. A 3% fill is enough when it spans a full 1,100 px row.
- **Elevation is ranked by the edge, not by the fill.** Every surface is white, so the only thing that tells a drawer from a menu from the page is the edge: an in-page divider at 1.07–1.11, the drawer at a crisp line plus a ~5 px shadow (was 4), and a menu at a 1.26 border plus a 22 px y-offset shadow (was 21). Things that float further get a stronger edge and a longer shadow. Nothing gets a tinted background.
- **What Mercury leaves out:** coloured section backgrounds, zebra rows, shadows on in-page cards (the 16 card has a border only, measured with no gradient), and a strong red. Failure is pink at 3.6:1, so a failed $2.55 card charge does not shout.

## 2. Linear: an inset canvas and pure neutral greys

Measured on 01 and 04 (light list), 03 (dark), 06 (filter menu) and 22 (projects with a nested panel). Raw log: `raw/lin.txt`.

| Role | Light | Dark |
|---|---|---|
| Frame (sidebar and window background) | M: `#f3f3f3` (R−B 0, pure neutral) | M: `#070707` |
| Canvas, inset with a radius | M: `#fcfcfc`/`#fdfdfd`, **not white** | M: `#0f0f0f` |
| Canvas edge line | M: `#ececec`–`#eaeaea`, 1.10 | M: `#161616`, 1.11 |
| Canvas radius | M: 13.5 px (dark 12.0 px; were 12.9 and 11.4; the Linear 19 recreation's token is 12) | |
| Group header band | M: `#f3f3f3` on `#fcfcfc` (a 3.5% step, radius E: about 6 px) | M: `#1b1917` for In Progress (**warm**), `#19191f` for Done (**cool**) |
| Nav active | M: `#e5e5e5` | M: `#191919` |
| Row hover | (none captured in light) | M: `#151515` on `#0f0f0f` |
| Active tab pill | M: `#efefef`, a full pill | M: `#212121` |
| Header divider | M: `#ededed`, 1.14 | M: `#1a1a1a`, 1.10 |
| Menu | M: `#ffffff`, **whiter than the canvas**, border `#eeeeee` (1.13) | |
| Menu shadow | M: about 20 image px (≈16 CSS px, was 15) to the side, fading from `#fcfcfc` to `#f4f4f4` (peak ≈3%) | |
| Floating "What's new" card | M: shadow about 20 image px, peak `#d8d8d8` (−15%) right at the edge | |
| Nested right panel (22) | M: `#ffffff` on the `#fcfcfc` canvas, edge `#f0f0f0` (1.11) | |

**Text (light):** issue title `#070707` (19.8:1), group label `#202020`, sidebar nav `#4a4a4a`, issue ID `#505050`, date `#575757` (7.1:1). **Every grey is pure neutral (R−B 0.0).** Dark: title `#ffffff`, IDs and dates `#999999`–`#9e9e9e` (6.7–7.1:1), nav `#a0a0a0`.

**Colour lives only in glyphs.** Label dots (M, centre 5×5): green `#48b884`, cyan `#1fb8d3`, purple `#bc86fd`, orange `#ef903f`, indigo `#5f6ad6`. In Progress is yellow, E: about `#f0c000` (JPEG-smeared). Urgent priority is a filled orange square, M: about `#f4966c`.

**Why it works.**
- **A canvas of `#fcfcfc` is a deliberate 1% below white.** It means the one thing that *is* white, the menu (`#ffffff`), floats above the page by brightness alone. That is why Linear's menu needs only a 3% shadow. The nested panel in 22 uses the same trick: a white card on an off-white canvas, with a 1.11 hairline.
- **The inset canvas (a frame of `#f3f3f3`, then a rounded canvas of `#fcfcfc`) makes the whole app read as one object sitting in a frame.** The sidebar is not a column; it is the frame. That is why Linear can do without a sidebar divider.
- **Group headers are bands, not lines.** The 3.5% band gives grouping without any rule. In light mode, every band is the same neutral `#f3f3f3` (M, 06: In Progress, Todo and Backlog). In dark mode, Todo and Backlog stay a neutral `#191919`, but **the In Progress and Done bands pick up their status icon's hue**: `#1b1917` (warm, from the yellow) and `#19191f` (cool, from the indigo), a shift of 2–6 levels (`raw/lin_bands.txt`). That is so faint it reads only as "this group has a temperature". It is colour used below the threshold of notice, and only where a dark surface would otherwise swallow the distinction.
- **Absent:** coloured fills on rows, coloured buttons in lists, borders on rows. Even the indigo accent rarely appears outside the Analytics dot and selected checkboxes.

## 3. Attio: a white grid, hairline rules and tinted chips

Measured on 01 (companies table) and 04 (column menu). Raw log: `raw/att.txt`.

| Role | Value |
|---|---|
| Canvas | M: `#ffffff` |
| Sidebar | M: `#fbfbfb` (neutral, 1.6% below white) |
| Sidebar edge | M: `#efefef`, 1.11 |
| Nav active | M: `#efeff1` (barely cool) |
| Page header divider | M: `#eeeeee`, 1.16 |
| Toolbar divider | M: `#f2f2f2`, about 1.09 |
| Column grid line (vertical) | M: `#f3f3f5`, 1.11 |
| Row line inside a tinted column | M: `#f0eff4` |
| System or read-only column tint | M: `#faf9fe`/`#fbf9ff` (a lavender wash, about 1.5% below white) |
| Menu | M: `#ffffff`, border `#e6e6e6` (1.25), side shadow about 14 image px (≈11 CSS px, was 10), peak `#f4f4f4` |
| Tooltip | M: `#252529` (cool near-black) |
| Primary button (Add billing) | M: `#3d6deb` |

**Chip system** (M, mode of the chip fill and ink of the label, on 01 and 04):

| Chip | Fill | Ink | Contrast |
|---|---|---|---|
| B2C (lime) | `#f1f7cb` | `#464b1f` | 8.3 |
| Consumer Discr. (blue) | `#e3e9ff` | `#1e2a58` | 11.4 |
| E-commerce (peach) | `#f9ebe3` | `#4f2f1b` | 10.3 |
| Finance (amber) | `#fbebd5` | `#574920` | 7.5 |
| 5K–10K (green) | `#e1f3e7` | `#254232` | 9.6 |
| 1K–5K (yellow) | `#f1f5d5` | `#494f22` | 7.7 |

Rule: **the fill has lightness 89–95% in the hue; the ink is the same hue at lightness 20–23%.** Each chip reads as one colour, and its text stays at 7.5–11.4:1. Status dots are mid-saturation: weak orange `#ed934f`, very weak red `#e9675f`, strong green `#5dba82`, none grey `#cfcfd8`.

**Text:** company names `#070709` (20:1), and column headers are **also near-black**: `#0c0d0f` (19.5:1). Header rank comes from icon plus weight, not from grey. Muted "No contact" is `#95949a` (2.9:1, an intentionally faded empty value). Section labels are `#6e6e71` (5.1:1).

**Why it works.** The grid is the design, so the gridlines must sit just at the visible edge (1.08–1.16). The colour budget goes to **data** (the chips), not to chrome. The pastel chips work because they all share one lightness band. Six hues side by side read as one quiet family, and none of them shouts. The grey empty value at 2.9:1 is a deliberate choice: an empty cell should recede.

## 4. Stripe: blue-black text and an all-white chrome

Measured on 09 (payments table), 19 (menu) and 33 (modal). Raw log: `raw/str.txt`.

| Role | Value |
|---|---|
| Canvas **and** sidebar | M: `#ffffff` and `#ffffff`. **No surface step.** |
| Sidebar edge | M: `#f2f2f2`, 1.11 |
| Search field fill, Developers bar | M: `#f7f7fb` (cool) |
| Developers bar top border | M: `#d9dde0`, **1.37** (the strongest chrome line measured in any product) |
| Table row line | M: `#f1f2f6`, 1.12 |
| Menu border | M: `#dbdfe2`, 1.29 |
| Menu shadow | M: about 35 image px (≈27.5 CSS px, was 26) to the side, peak about −7% |
| Modal scrim | M: `#cfd9e5`, a **blue-grey wash**, not black |
| Modal shadow | M: about 60 image px (≈47 CSS px, was 45) below, darkening the scrim by up to 26 levels |
| Modal preview pane | M: `#f3f7f9` |
| Primary button | M: `#5539ff` (Stripe's purple). Selected nav ink `#422faf`, link ink `#4d3ea9` |

**Text is navy-black, not black** (hue about 215, R−B −14 to −21): nav `#161b24`, amount `#141c26`, description `#1a2029`, title `#222229`, **column header `#303744` (12:1, dark)**, pager `#4c5158`, section label `#484d55`.

**Status pills** (fill / ink, contrast): Succeeded `#ebffe1` / `#3a6229` (6.8). Failed `#fff5f7` / `#8c374c` (7.1). Incomplete and Cancelled `#f7f7fb` / `#60666f` (5.4–5.6). Open `#ddffff` / `#2f5993` (6.7). Radius M: about 4 px. Fills sit at **lightness 94–98%**, even paler than Attio's chips.

**Radii (checked on the crops):** modal M: 16.8 px (was 16). Filter pill M: 9.0 px (was 8.6). Status pill M: 4.0 px (was 3.8).

**Why it works.** Stripe drops the sidebar step completely and lets the blue-black ink carry the brand temperature. A navy text colour on pure white reads as "Stripe" even where no purple is in view. The page is crisp because the text is dark (headers at 12:1), not because the lines are. Lines stay at 1.11–1.12, with one exception: the dock border at 1.37, which marks a separate tool. The scrim is tinted toward the brand's blue, so even the dimming feels on-brand.

## 5. Ramp: warm paper and one loud colour

Measured on 01 (bills list, help-centre PNG, palette-quantised), 06 (vendor profile, 2x) and 28 (bill draft with a fraud verdict, video frame). *Scale corrected:* 01 is 1.80x and the video frames (28) are 1.73x, not 2x (calibrated against 06 in `evidence/corrections/ramp-scale-calibration.png`). Colours are unaffected; CSS sizes below are corrected. Raw log: `raw/ramp.txt`. Values from 01 come from an indexed-colour PNG, so they are close to exact.

| Role | Value |
|---|---|
| Canvas | M: `#ffffff` |
| Sidebar | M: `#f5f3f1`/`#f4f3f0` (L 95.3%, **warm**, R−B +4) |
| Sidebar group background (Bill Pay open) | M: `#ede9e5` |
| Toolbar band above the table | M: `#fcfbfa`/`#fdfbfb` (a 1% warm step) |
| Row and column lines | M: `#f4f3f0`, 1.11 (the **same value as the sidebar**: one warm grey does both jobs) |
| Table outer border (06) | M: `#f4f2f0`, 1.12 |
| Table footer (06) | M: `#fdfbfb` |
| Tab underline | M: `#1a1919`, 2.2 CSS px (4 img px at 1.80x; was 2 at 2x), on a `#e8e5e3` 1 px baseline |
| Document pane (28) | M: `#fbf9f7`. The invoice page sits on it with a warm shadow about 40 image px (≈23 CSS px at 1.73x; was ≈20 at 2x) wide, deepening to `#e0dedc` at the page edge |
| Queue selected item (28) | M: `#e3dfdb` |

**Text is olive-warm** (hue about 60, R−B +7 to +14), which pulls the greys toward the chartreuse: primary `#2e2e27` (13.7:1), H1 and cells on 06 `#1a1919` (17.5), secondary, headers, inactive tabs and nav `#707062` (5.0). Label `#6d6a68` (5.4).

**Accent:** chartreuse M: `#e5f325` (01), `#e1ef1d` (28) and `#e7f153` (06). It is used as a fill only, on the one primary button per view (New bill, Create bill, New) and on the count badges in the sidebar. **Text on it is the dark olive `#2e2e27` (11.2:1). It is never used as text.** The accent's own contrast on white is about 1.2:1, so it can only ever be a fill. This is the closest analogue to Reclaim's `#00fd74` (1.37:1 on white).

**Semantic colour:**
- Ready-for-review pill `#e9dda1` with black text.
- Neutral "0 of 1 approval" pill: the sidebar grey `#f5f3f1`.
- Incomplete badge `#f7f3e3` / `#755f3d` (5.4).
- Overdue and "Today" dates are red **text only**: `#b74018`/`#a74925` (5.6–5.8).
- The fraud verdict (28) is the one place colour becomes a structure: fill `#fdf7f1`, a **1 px border `#a8462b` at 5.9:1**, and ink `#993317`/`#9e3215` at 7.0:1. Error fields use the same red border with red placeholder text (`#8f351e`).

**Radii:** the Ready pill is a full pill (M: 14 px fit). The verdict box is E: about 5 px (the 9 img px fit is borderline on the video frame; 4.5 at the old 2x, 5.2 at 1.73x). Buttons are E: small, about 4 px (the fits failed on the low-contrast button corners; by eye they are nearly square).

**Why it works.**
- **The warm sidebar `#f5f3f1` and the olive greys make the whole app feel like paper and ink**, a ledger rather than a dashboard. This is the opposite temperature to Mercury, chosen for the same reason: to make the neutrals belong to the brand. The greys lean toward the chartreuse's hue, so the accent looks native, not pasted on.
- **One loud colour works because it appears about once per screen.** M: Ramp's chartreuse covers a median of 0.21% of the app area (section 7), and it is always a filled block with dark text. The loudness is spent on "the next thing to do".
- **Danger gets structure, everything else gets words.** Overdue is red text, a missing field is a red border, and only an AI fraud verdict gets a tinted box. That box carries a 5.9:1 border, the strongest line in the product, so it outranks everything without a shadow.
- **Absent:** shadows on in-page tables and cards (06 is a bordered table on white), coloured section backgrounds, and a second accent.

## 6. Briefly: Airwallex, Notion, Rillet

From the `raw/brief-survey.txt` runs, plus the chart and accent scripts.
- **Airwallex** has a near-black slate sidebar, M: `#131416`/`#15191c`, beside a white canvas. A drawer dims the page with a neutral scrim, M: `#b2b2b2` over white (black at about 30%). The violet accent is M: `#6131ff`. Cards are white with borders and soft shadows. Status chips are pastel fills. It is the most "boxed" product here; use it as a contrast case, not a model.
- **Notion** has a warm sidebar, M: `#f9f8f6` (R−B +3), a white canvas and a warm hover fill `#e8e7e5`. Its blue is M: `#1f89ef` (from the index). Structure comes from type and indentation, not from surfaces.
- **Rillet** has a white sidebar. Content sits on a faint lavender wash, M: `#f9f8fb`, with white tables. AI rows and tags carry a lavender tint, M: `#fdf5ff`/`#fbf6fe`. Teal and pink variance chips appear, for example `#dcf2f0`. The accent is a deep indigo. Its accent share cannot be measured because the purple presentation frame of the demo video (`#4d2ee9`) contaminates it, even after cropping.

---

## 7. What the references share (the measured rules)

### 7.1 Surface hierarchy

| Product | Frame or sidebar | Canvas | Step | Temperature | Selected row | Nav active |
|---|---|---|---|---|---|---|
| Mercury | `#fbfcfe` | `#ffffff` | 1.5% | cool (toward the brand indigo) | `#f7f7f9` (3%) | `#f3f4f8`/`#edeff3` |
| Linear | `#f3f3f3` (frame) | `#fcfcfc` (inset, r 13.5; was 13) | 3.5% | neutral | (light not captured) | `#e5e5e5` |
| Attio | `#fbfbfb` | `#ffffff` | 1.6% | neutral, cool UI chrome | (none captured) | `#efeff1` |
| Stripe | `#ffffff` | `#ffffff` | **0%** | carried by the navy ink | (none captured) | purple text only |
| Ramp | `#f5f3f1` | `#ffffff` | 4.7% | warm (toward the brand chartreuse) | `#e3dfdb` (queue) | `#f5f3f1` |
| Notion | `#f9f8f6` | `#ffffff` | 2.4% | warm | | `#e8e7e5` (hover) |

The rules that follow from this:
1. **The canvas is white or within 1% of white.** No reference puts content on grey.
2. **The sidebar differs from the canvas by 0–5% lightness, usually 1.5–3.5%.** That is below the point where it reads as "a grey panel" and above the point where it disappears. A hairline (1.10–1.11) usually confirms it. A 1.5% step without a line would blur; a strong line without a step reads as a boxed wireframe.
3. **The greys carry a temperature, usually the brand's.** Mercury is cool toward its indigo, Stripe's ink is navy toward its blue-purple, and Ramp is olive and warm toward its chartreuse. Only Linear is truly neutral, and it compensates with the inset canvas and its colour-coded glyphs. The tint is tiny, R−B of 3–5 on surfaces and 14–20 on text. It is felt, not seen.
4. **Selection is a 3–5% fill, never a coloured fill, in content** (contested, see visual-taste.md): interaction drafts a warm or accent-tinted current item and components a 2 px ink bar (review C8). Navigation selection may be 1–2% stronger than content selection.

### 7.2 Lines

Every in-page divider measured falls between **1.07 and 1.16** contrast against its surface: row lines 1.07–1.12, chrome dividers 1.10–1.16, and grid lines 1.11. **Lines on floating layers are stronger: 1.13–1.29** (menus: Linear 1.13, Attio 1.25, Mercury 1.26, Stripe 1.29). The strongest chrome line measured is Stripe's dock at 1.37. The strongest line of any kind is Ramp's fraud border at 5.9, the one deliberate exception.

**Why:** a 1.10 line separates things without drawing a box around them. Your eye registers it as structure rather than as an object. Making floating layers' borders 2–3x stronger lets the border do the lifting, so the shadow can stay short.

### 7.3 Elevation

| Layer | Mercury | Linear | Attio | Stripe | Ramp |
|---|---|---|---|---|---|
| In-page card or table | border only | white on `#fcfcfc` | none (grid) | none | border only |
| Drawer or side panel | edge `#ebebeb` + ~4.7 px shadow (was 4.5), peak 4%, r 13 (was 12) | panel `#fff` on `#fcfcfc`, edge 1.11 | | | split pane, no shadow |
| Menu or popover | border 1.26 + ~22 px y-offset shadow (was 21), peak 7.5%, r 16 (was 15) | border 1.13 + ~16 px (was 15), peak 3%, r 10.5–11.5 (was 10–11) | border 1.25 + ~11 px side shadow (was 10) | border 1.29 + ~27 px (was 26), peak 7% | |
| Modal | | | | blue scrim `#cfd9e5` + ~47 px shadow below (was 45) | |
| Document preview | | | | | warm shadow ~23 px, peak about −10% |

**The rule: a shadow only appears when something floats above the page, and its reach grows with how high it floats** (drawer about 5 px, menu 16–27 px, modal about 47 px; were 5, 15–26 and 45). **Peak darkness stays at or under 7.5% for everything below a modal.** In-page cards get no shadow at all. Scrims are tinted toward the brand (Stripe) or kept neutral and light (Airwallex, about 30% black). None of them is a heavy black.

### 7.4 Radii (checked on the 6x crops)

Measured (corrected ×1.05; Phase 2 values in brackets): Linear canvas 13.5 px [12.9] (12.0 in dark [11.4]), Mercury drawer 13.0 [12.4], Mercury menu 15.75 [15], Linear menu 10.5–11.5 [10–11], Linear floating card 12.6 [12], Stripe modal 16.8 [16], Mercury card 10.3 [9.8], Stripe filter pill 9.0 [8.6], Mercury input 5.9–7.4 [5.6–7], Linear nav pill 5.9 [5.6], Attio nav pill 4.9 [4.7], Stripe status pill 4.0 [3.8], and Mercury buttons as full pills. E: Linear group band about 6, Ramp buttons and verdict box about 4.

Pattern: **radius grows with the size and height of the surface.** Badges are 3–4 px, rows, nav and inputs 5–7.5, cards 10, menus and drawers 11–16, modals 17 (were 5–7, 11–15 and 16 at an assumed 1.333). Products pick one personality for buttons: Mercury and Ramp's pills use full pills, Linear uses full-pill tabs, and Ramp's buttons are nearly square.

### 7.5 Text tiers

| Tier | Mercury | Linear | Attio | Stripe | Ramp |
|---|---|---|---|---|---|
| Primary | `#18171d` 17.8 | `#070707` 19.8 | `#070709` 20.1 | `#141c26` 17.2 | `#1a1919`/`#2e2e27` 13.7–17.5 |
| Secondary | `#6a6a6e` 5.4 | `#505050`–`#575757` 7.1–8.0 | `#6e6e71` 5.1 | `#484d55` 8.5 | `#707062` 5.0 |
| Column header | `#8b8b8f` 3.4 | | `#0c0d0f` 19.5 | `#303744` 12.0 | `#707062`/`#6d6a68` 5.0–5.4 |
| Faded or empty | `#95969a` 2.9 | | `#95949a` 2.9 | | |

Primary text is close to black (17–20:1). The secondary tier sits at **5–8.5:1**, never as low as Tailwind's 4.7. The faded tier at about 2.9:1 is reserved for placeholders and empty values. Column headers split into two schools: dark headers (Attio, Stripe at 12–19:1) or quiet ones (Mercury 3.4, Ramp 5). Products with quiet headers make up for it with strong numerals and superscript cents (Mercury) or very large H1s (Ramp).

### 7.6 Accent usage (measured share of screen area)

`raw/accent.txt`: the share of app-area pixels within ±15° of the product's accent hue, with chroma at least 60, across every screen in the folder.

| Product | Accent | Median share | Mean | Max (screen) | All saturated pixels (median) |
|---|---|---|---|---|---|
| Mercury | indigo | **0.05%** | 0.11% | 0.50% (profile menu) | 0.09% |
| Linear | indigo | **0.00%** | 0.03% | 0.72% (dark insights chart) | 0.08% |
| Notion | blue | 0.17% | 0.22% | 0.85% | 0.32% |
| Ramp | chartreuse | 0.21% | 0.35% | 2.84% (AI chat) | 0.57% |
| Stripe | purple | 0.24% | 0.61% | 6.06% (customer empty state) | 0.30% |
| Attio | blue | 0.27% | 0.42% | 5.48% (viz menu) | 0.36% |
| Airwallex | violet | 0.33% | 0.34% | 0.74% | 0.55% |
| (V2, for comparison) | green | 0.02–0.19% | | 0.19% (Main) | 0.6–1.1%* |

\*V2's "all saturated" figure is inflated by red and blue colour fringing on antialiased text in the Playwright renders (hues 202° and 22°/37°). It is not designed colour.

**The rule: on a typical screen, the brand accent covers 0.05–0.3% of the pixels.** That is one button, one selected nav label, or one chart line. It rises above 2% only on chart screens and empty states. **V2 already meets this budget**, so V2's problem is *not* too much green (section 8).

### 7.7 Status and semantic colour

Two patterns, and every product uses both:
- **Tinted structure** for a state the person must act on: a pill or box with fill lightness **89–98%** in the hue and ink lightness **20–40%** in the same hue, giving 5.4–11.4:1. Examples: Stripe pills, Attio chips, Ramp's verdict box and Incomplete badge.
- **Coloured text only** for a passive fact: Mercury's muted money-in green `#39795d`, Ramp's overdue red `#b74018`, Mercury's dusty Failed pink.

Reds are never pure. Ramp's is `#993317`–`#b74018` (a burnt orange-red), Stripe's is `#8c374c` (a wine red), Mercury's is `#bc718e` (dusty pink), and Attio's dot is `#e9675f`. Greens for "good" are muted: Mercury `#39795d`, Stripe `#3a6229`, Ramp's checks `#266737`. **No reference uses its brand accent as its success colour.**

### 7.8 Chart palettes

`raw/charts.txt`, using the most common distinct saturated colours:
- **Mercury:** monochrome indigo. `#5467e8` for lines, `#bcc6f9` and `#d9e2ff` for areas, `#4658a5` for dark marks, `#97a6dc` mid, and dusty pink `#bb8698` for negative flows. Saturated pixels are under 1% even on chart pages, 3.2% on the Sankey.
- **Stripe:** a monochrome purple ramp, `#553afc` → `#9a66fe` → `#be9eff`, plus a pale green `#e9fed7` for comparison fills.
- **Linear:** a violet ramp in dark Insights (`#8756d4`, `#b879cd`, `#616acb`). In light mode, the progress chart uses teal `#98e4d9` and pink `#fec7dd`.
- **Attio:** categorical pastels at mid saturation: lime `#f4fbd1`, green `#a6e6b2`/`#4ba46e`, orange `#ed954b`, yellow `#f5e55e`, pink `#ea8aa6`. Attio is the only multi-hue palette, and it exists because reports group by category.

Rule: **a single-series financial chart is the brand hue as one ramp (dark line, light fill).** Several hues appear only for categories. Negative values take a muted warm hue, not a red alarm.

### 7.9 Dark mode

Mercury keeps its blue-black temperature (`#11111b` / `#171721` / `#1f1f2b`, steps of about 3% L). Linear stays neutral (`#070707` / `#0f0f0f` / `#191919`). Both **keep the accent fill exactly the same** (Mercury's Send stays `#5367e7`). Both make borders slightly *more* visible (1.23–1.27) than in light mode, because dark steps are harder to see. Text tiers: `#ffffff`/`#feffff` for primary, `#dcdce6` for labels, and `#90909c`–`#a0a0a0` (5.2–7.7:1) for secondary.

### 7.10 What is deliberately absent

None of the eight products use: coloured section backgrounds, zebra striping, gradients on UI chrome (Mercury's chart fill is the one gradient, and it is data), shadows on in-page cards, a pure-black (`#000`) scrim, a pure red (`#ff0000`-like) for errors, the brand accent as body text on white, or more than one accent hue in the chrome. Airwallex's orange active-nav marker is the exception, and it is part of why Airwallex reads as busier.

---

## 8. Why V2's color and surfaces read as generic

V2 values are exact, taken from `docs/redesign-audit/mockups/v2-quiet/*.dc.html` (colour usage counted with grep across the five files). Rendered values come from `raw/v2.txt`. The annotated crops are in `v2-compare/`:
- `01-shell-surfaces.png`
- `02-table-text-and-lines.png`
- `03-floating-layers.png`
- `04-drawer-edge.png`
- `05-status-colour.png`

V2 is not loud. Its accent share (0.02–0.19%) is inside the reference range. It reads as generic because **every colour value is a component-library default, and nothing has been tuned against anything else.** The faults, in order of how much they cost:

1. **The greys are two stock Tailwind ramps, mixed.** Text uses Tailwind *neutral*: `#171717` (neutral-900), `#525252` (neutral-600, 63 uses) and `#737373` (neutral-500, **102 uses**), all with R−B 0. Fills and bars use Tailwind *zinc*: `#f4f4f5`, `#e4e4e7`, `#d4d4d8` and `#a1a1aa` (cool, R−B −1 to −9). So V2 has two grey families of slightly different temperature and no brand temperature. Every reference tunes its greys toward one temperature (section 7.1, rule 3). *Correction:* one ramp, tinted very slightly toward the brand hue (section 9.1).
2. **There is no surface step, so the line does all the work.** The sidebar is `#ffffff`, the same as the canvas, separated by `rgba(23,23,23,.08)` = `#ececec` (M on the render: `#ededed`, **1.17–1.18**). Stripe, the only reference with no step, uses a 1.11 line and puts the temperature in its navy ink. Mercury, Attio and Linear use a 1.5–3.5% step plus a ~1.10 line. V2's line is only a little stronger than the references' (1.17–1.18 against 1.07–1.16, which are lower bounds because downsampling smears hairlines). But V2 has zero separation by fill, so the line carries all of it. That is the "CSS border on a div" look the founder named. *Correction:* sidebar `#f8f9f8` (a 2.5% step) with `--line-subtle` `#edefed` (1.16, the top of the reference range), or no line at all.
3. **The secondary text is the library default of 4.7:1, used everywhere.** `#737373` sets KPI labels, column headers, dates, counts and helper text alike, 102 times. The references spread secondary text over 5.0–8.5:1 and keep the faint tier (about 2.9:1) for placeholders and empty values only. V2's one mid-grey flattens every hierarchy into "black or grey". `02-table-text-and-lines.png` shows the header row receding to the same tone as the helper copy, while Attio and Stripe headers sit at 12–19.5:1. *Correction:* four measured tiers (section 9.2).
4. **The elevation is inverted: heavy where the references are light.**
   - The Ask popover uses `0 24px 60px -16px rgb(0 0 0/.25)`, which is close to Tailwind's `shadow-2xl`. Measured, it reaches at least 70 CSS px below the popover, with a peak of `#d2d2d2`–`#d9d9d9` (15–18% dark). Mercury's menu reaches about 22 px (was 21) at a 7.5% peak, and Linear's about 16 px (was 15) at 3% (`03-floating-layers.png`).
   - The findings drawer uses `-16px 0 40px -24px rgb(0 0 0/.18)` plus a border. That measures about 35 CSS px wide at a 7% peak, against Mercury's crisp ~5 px (was 4.5) at 4% (`04-drawer-edge.png`).
   - Every V2 shadow is pure black. The references are tinted or neutral-light (Stripe's scrim is `#cfd9e5`, Ramp's page shadow is warm).
   - *Correction:* the elevation scale in section 9.4.
5. **There are six line alphas and seven radii with no ladder.** The lines use `rgba(23,23,23, .05/.06/.08/.1/.12/.14)`. The radii are 2, 4, 5, 6, 7, 8, 10 and 12 px plus 50%; buttons alone use 6, 7 and 8 px. The references use two line strengths (in-page about 1.10, floating 1.13–1.29) and a radius that grows with surface height. Values chosen per component, rather than from a system, are exactly what reads as "assembled from patterns". *Correction:* three line tokens and a five-step radius ladder.
6. **Status is coloured words in borrowed hues.** The red `#b3261e` is the Material Design 3 error colour, and the amber `#9a5800` sits beside it. A bank-details change, Reclaim's most dangerous finding, is a red triangle plus grey text. In Ramp, the equivalent (a fraud verdict) is the *one* tinted, bordered box on the page (`05-status-colour.png`). V2 has **no tinted fill anywhere**: every non-white surface is grey. *Correction:* the tinted-structure pattern for actionable states and coloured text for passive facts (section 9.5).
7. **The brand green floats on a stock UI.** `#00fd74` appears on the logo square, the Start button, the Approve button and the Undo text in the toast. That is correct, and the restraint is right. But because the neutrals carry no relation to the green, it reads as a sticker on a Tailwind template. Ramp's chartreuse feels native because its greys lean olive. *Correction:* tint the neutrals a hair toward hue 140 and use a green-black ink (section 9.1). The green fill itself stays as it is.
8. **The charts are grey with a black last bar.** The vendor chart uses `#d4d4d8` → `#a1a1aa` → `#171717`. The black November bar is the heaviest object on the page, heavier than the money figure. The references draw a single-series money chart in a ramp of the brand hue (section 7.8). *Correction:* a ramp of the green ink for "money back", neutral for history, and the risk hue only for flagged bars (section 9.6).

## 9. Rules for Reclaim V3 color and surfaces (DRAFT)

**Draft. These are not final tokens.** They are derived from the measurements above, and contrast was computed with `colorprobe.contrast` (`raw/v3-draft-contrast.txt`). They must be validated in Phase 4/5 recreations before `06-design-principles/` adopts them. Swatch sheet: `swatches/v3-draft.png`.

### 9.1 Temperature and neutrals

The neutrals are tinted very slightly toward the brand hue (G channel +1–2 on surfaces, about hue 135 on text). The tint must stay at "felt, not seen": no surface may show visible mint. If the recreation shows a green cast, fall back to pure neutral (the Linear model) and keep only the green-black ink.

| Token | Value | Contrast | Reference basis |
|---|---|---|---|
| `--canvas` | `#ffffff` | | all |
| `--surface-sidebar` | `#f8f9f8` | 1.06 vs canvas (2.5% step) | Mercury 1.5%, Attio 1.6%, Linear 3.5% |
| `--surface-sunken` (search field, group band, input fill) | `#f2f4f2` | 1.11 | Linear band `#f3f3f3`, Stripe search `#f7f7fb`. *Note (review §7):* only 1 level from `--surface-selected` below, so in practice one value with two meanings; merge or separate them (contested, see visual-taste.md) |
| `--surface-selected` (selected row) (contested, see visual-taste.md) | `#f3f5f3` | 1.10 | Mercury `#f7f7f9` (3%) |
| `--surface-hover` | `#f8f9f8` | 1.06 | half the selected step |
| `--surface-nav-active` | `#eaedea` | 1.12 on the sidebar | Mercury `#edeff3`, Linear `#e5e5e5` |

### 9.2 Text tiers (contested, see visual-taste.md)

Typography and components draft different hexes for the same tiers (review C2).

| Token | Value | On white | Use |
|---|---|---|---|
| `--ink-1` | `#121613` | 18.3 | titles, body, amounts, column headers (Attio/Stripe school) (contested, see visual-taste.md) |
| `--ink-2` | `#454c47` | 8.8 | secondary values, nav, vendor sub-lines |
| `--ink-3` | `#646b66` | 5.5 | labels, meta, timestamps |
| `--ink-4` | `#979d98` | 2.8 | placeholders and empty values only, never information |

### 9.3 Lines

| Token | Value | Contrast | Use |
|---|---|---|---|
| `--line-subtle` | `#edefed` | 1.16 | row dividers, the sidebar edge |
| `--line` | `#e4e7e4` | 1.25 | inputs, outlined buttons, table outer edges |
| `--line-float` | `#d9ddd9` | 1.37 | menus, popovers, drawers (the border does the lifting) |

These are the only three line values. Never use an alpha line on a tinted surface.

### 9.4 Elevation

Shadows are tinted with the ink (`16 24 18`), never pure black.

| Level | Use | Treatment |
|---|---|---|
| 0 | in-page sections, tables, cards | no shadow, `--line-subtle` only, or nothing |
| 1 | drawer or side panel (contested, see visual-taste.md) | `--line-float` edge + `-2px 0 6px -2px rgb(16 24 18 / .06)` (about 4–5 px reach, peak ≤4%, as in Mercury). Radius 12 if inset from the window, 0 if docked |
| 2 | menu, popover, Ask Reclaim answer card | `--line-float` + `0 8px 24px -8px rgb(16 24 18 / .12), 0 1px 2px rgb(16 24 18 / .04)` (about 20 px reach, peak about 7%). Radius 12 |
| 3 | modal | scrim `rgb(14 20 16 / .24)` + `0 24px 48px -16px rgb(16 24 18 / .20)`. Radius 16 |

Toasts are the inverse surface (`--ink-1` background) with no shadow beyond level 2 (contested, see visual-taste.md): components drafts a white toast (review C7).

### 9.5 Radii ladder (contested, see visual-taste.md)

Components drafts only 6 and 12 (review C5).

4 (badges, status pills, checkboxes) · 6 (rows, nav items, inputs, buttons) · 10 (cards, sections that need a container) · 12 (menus, drawers, popovers) · 16 (modals) · 9999 (avatars, segmented tabs). Pick one button shape: 6 px is the draft. A full pill is the alternative to test, since Mercury's pill buttons give it much of its character.

### 9.6 Brand green, status and charts

- **`#00fd74` is a fill only.** It is 1.37:1 on white, so it can never be text on a light surface. It is allowed on:
  - (a) the one primary action per view
  - (b) the brand mark
  - (c) the marker for money proven returned (a small fill: a bar segment, a dot, a progress fill)
  - (d) text on dark surfaces (toast Undo; 13.9:1 on `#0e100f`)
  
  Text on green is `#08130c` (13.8:1). **Budget: at most 0.3% of screen pixels on work screens** (the reference median is 0.05–0.33%).
- **Green ink `#00803a`** (5.06:1) is for money-returned figures and links that mean "money back". It is not used for generic success or OK states. Those use the muted returned ink below, so the brand green keeps one meaning (D9).
- **Status, as tinted structure** for states that need action (fill / ink):
  - risk `#fdf2ef` / `#9a2b1d` (7.0:1). Add a 1 px `#9a2b1d` border **only** for the bank-details-changed verdict, the Ramp-fraud analogue.
  - warning `#fbf4e2` / `#7a5410` (6.2)
  - returned `#e8f9ee` / `#0a6533` (6.6)
  - neutral `#f1f3f1` / `#454c47` (7.9)
  Passive facts (overdue date, "Unusual amount" in a column) use the ink colour as text only.
- **Charts.** A single money series is a ramp from `#0a6533` (line or emphasis) to `#e8f9ee` (fill). History bars are neutral (`#e4e7e4` → `#979d98`). Flagged bars use risk ink. No black bars.

### 9.7 Dark (D9: black dark mode)

| Token | Value | Contrast |
|---|---|---|
| `--surface-sidebar` | `#090b0a` | |
| `--canvas` | `#0e100f` | |
| `--surface-raised` | `#161917` | 1.08 |
| `--line` | `#232724` | 1.26 (stronger than light mode, as in Mercury and Linear) |
| `--ink-1` | `#f2f4f2` | 17.3 |
| `--ink-2` | `#a6aea8` | 8.4 |
| `--ink-3` | `#7d857f` | 5.0 |

The brand fill stays `#00fd74` (D9, and the same principle Mercury and Linear follow).

### 9.8 Open questions for the orchestrator

1. **Green-tinted neutrals or pure neutral?** The tint is the only V3 value with no direct reference precedent for a green hue. It needs a side-by-side recreation test.
2. **Column headers: dark (Attio/Stripe) or quiet (Mercury)?** (contested, see visual-taste.md) The draft picks dark (`--ink-1` at a smaller size), because V2's grey headers were part of the flatness. Mercury's header is re-measured at ~3.4:1, so Mercury is firmly in the quiet school.
3. **Shell model:** a Mercury-style 2.5% sidebar step (the draft), or a Linear-style inset canvas with a frame?
4. **Buttons:** 6 px or full pill?
5. **Chart green:** whether the returned-ink ramp reads as "brand" or as generic "success" next to the `#00fd74` fill.

