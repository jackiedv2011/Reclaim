# Spacing and layout: a measured study

> **Scale correction (Phase 3, 2026-12-03).** Every Mobbin screen cited here was calibrated (`01-reference-library/SCALES.md`): they are **1.2698 image px per CSS px (a 1512 CSS viewport), not 1.333**. Mobbin CSS values are corrected inline as **"new (was old)"**: *old* is the Phase 2 reading at an assumed 1.333, *new* the same image measurement at 1.2698 (×1.05), or the recreation's token where one exists (Mercury 01/02, Linear 19/36, Attio 27). Image-px values, percentages, ratios, Ramp, Rillet and V2 values are unchanged.

Phase 2 study. Covers shell proportions, sidebar, top bar, gutters and max-widths, tables, drawers and side panels, vertical rhythm, alignment lines, grouping, and density. Mercury, Linear, Attio, Stripe and Ramp are covered in depth; Airwallex, Rillet and Notion briefly. It ends with why V2's spacing reads as generic, and draft rules for V3.

## Method and how to read the numbers

- **Tools.** `design-lab/tools/layout_measure.py` (PIL + NumPy) finds 1-2 px dividers (`vlines`, `hlines`, with `hline_extent` for how far a rule runs), text bands and their pitch (row-projection of "ink" pixels, more than 60 luminance levels away from the canvas), fills (`runs_along`: selected rows, group headers, panels), text blocks (`segments`: bands split at blank gaps of 24 CSS px or more) and shared left edges (`alignment_lines`: a left x shared by 3 or more blocks, ±3 image px). `design-lab/tools/spacing_overlays.py` redraws every overlay and side-by-side in `evidence/spacing/` from the anchors below. Rerun it from `design-lab/`.
- **Scale.** Mobbin (Mercury, Linear, Attio, Stripe, Airwallex, Notion): 1920 px wide, bottom 120 px band removed, **M: 1.2698 image px per CSS px (1512 CSS viewport)**, corrected from the E: 1.333 (1440 viewport) first assumed (`01-reference-library/SCALES.md`). Ramp scales were first assumed to be 2x; the corrections pass settled them against Ramp 06 (an unframed 3304 px retina docs PNG, 2.00x): **Ramp 01 = 1.80x, Ramp video frames 26–31 (incl. 29) = 1.73x, Ramp 39 = 1.60x** (same strings measured across sources, `evidence/corrections/ramp-scale-calibration.png`, `evidence/corrections/scripts/ramp_scale.py`). Ramp values below give the corrected CSS value first and the original 2x reading in brackets. Ramp 06 is 2x, a 1652 CSS px viewport with no sidebar. Rillet frames are E: 1x of a 1728 px window. V2 renders are exactly 2x (1440×900).
- **Precision.** With the scale calibrated, Mobbin values are good to about ±1 image px (±0.8 CSS px). Mercury's row pitch measures 50.0 CSS px (was 47.6 at an assumed 1.333, read then as a designed 48). Values are written as measured. Where a round design value is likely, it is given as `E:`.
- All values below are **M:** (measured from pixels) unless marked E:. "px" means CSS px unless written "image px".

## 1. Shell proportions (captures at 1512, was "at 1440")

| Product (screen) | Sidebar | Sidebar % | Top band | How the top band is made | Main area |
|---|---|---|---|---|---|
| Mercury (02, 24) | M: 216 (273 image px; was 205 at an assumed 1.333) | 14.2% | M: 64 (hairline at 80 image px; was 60) | One hairline runs across sidebar **and** main | 1296 (was 1235) |
| Linear (01, 05, 09) | M: 244 (309; was 232) | 16.1% | M: 44 header inside an inset canvas (was 42) | Canvas card inset M: 8 (was 7.5) top and right, rounded. Sidebar row centre and canvas header centre both at M: 30 (was 28.5) | 1260 (canvas; was 1200) |
| Attio (01) | M: 274 (348; was 261) | 18.1% | M: 48 (hairline at 61; was 46) | One hairline across the full width (0 to 1919 image px) | 1238 (was 1179) |
| Stripe (09) | M: 239 (303; was 227) | 15.8% | E: ~59 (was ~56; search centre and account-name centre on one line, M: ~29.2, was ~27.8), no rule | Shared centre line, no rule | 1273 (was 1213) |
| Ramp (29, video, 1.73x, ~1480 CSS window) | M: 220 (380 img; was 190 at 2x) | 14.8% | M: 45 (rule at 78 img; was 39) | Rule across main only | 1260 |
| Ramp (01, docs, 1.80x) | M: 238 (428 img; was 214 at 2x) | 15.0% of the window | none (title zone instead) | none | — |
| Airwallex (03, 17) | M: 239 (303; was 227) | 15.8% | M: 55 (rule at 70; was 52.5) | Rule across main; dark sidebar | 1273 (was 1213) |
| Notion (07) | M: 270 (343; was 257) | 17.9% | — | — | 1242 (was 1183) |
| Rillet (14, E: 1x) | M: 263 of 1728 | 15.2% | — | — | — |
| **V2** (Findings, Main) | M: 220 (440 at 2x; CSS `flex: 1 1 220px`) | 15.3% | **none** | No band. Search box sits inside the content column at y 14 | 1220 |

**Why it works.** Every reference sidebar sits at 14–18% of the viewport (216–274 CSS at the captures' 1512; was 205–261 at an assumed 1440): wide enough for a 20-character label plus a count, narrow enough that the main area keeps more than 1230 px (was 1180). The more telling decision is the **top band that both columns share**. Mercury and Attio draw one hairline across the whole window, and Linear and Stripe put the workspace name and the header or search on one centre line. Either way the eye reads one horizontal datum, and the shell looks built as one piece. Remove that band and the sidebar and the content look like two components placed side by side, which is what V2 does (section 8, F1).

Evidence: `evidence/spacing/01-mercury-02-shell-table-drawer.png`, `03-linear-05-list-rhythm.png`, `05-attio-01-grid.png`, `sbs-1-top-band.png`.

## 2. Sidebar internals

| Product | Item pitch | Active item | Item text left | Group gap / labels | Notes |
|---|---|---|---|---|---|
| Mercury 02 (new shell) | M: 40 (51 image px; was 38.3) | Grey pill M: 36 high (46; was 34.5), inset M: 11 left / 11.5 right (was 10.5 / 11), 192 wide (was 183) | M: 56 (was 53) | "Workflows" label, M: ~55 from the last item above (was ~52) | Airy: 10 items fill 567 px (was 540) |
| Mercury 01 (old shell) | M: 36 (was 34; recreation: 30 pill + 6 gap) | — | — | Pitch varies 34–39 (was 32–37) | Denser old build |
| Linear 01/05 | M: 29.3 (37.25; was 27.8; recreation 28 row + 1 gap) | Grey fill | M: 22.8 (icon), text 42.5 (were 21.8 and 40) | Group labels ("Workspace", "Your teams"), M: ~45–51 pitch around labels (was ~43–49). Sub-items indent M: +15 (was +14) | Densest |
| Attio 01 | M: 29.2 (was 27.8) | Grey pill, inset ~8.4 (was ~8) | M: 16.6 (was 15.8) | "Favorites / Records / Lists" labels | Bottom block (Invite, Help, trial) pinned |
| Stripe 09 | M: 30 (38; was 28.5) | Purple text, no fill | M: 24.5 (was 23.3) | "Products" label, M: 59 gap (was 56) | Expand chevrons right-aligned at one x |
| Airwallex 03 | M: 39.4 (50; was 38) | Orange tick | M: 18.2 / 51.2 nested (was 17.3 / 48.8) | — | Dark slate |
| Ramp 29 | M: 36 (62 img at 1.73x; was 31 at 2x) | Grey pill | M: 14 (was 12) | Rules between groups | Count badges right-aligned |
| Notion 07 | M: 30.8 (was 29.3) | — | M: 19.7 (was 18.8) | — | — |
| **V2** | **M: 31** (from CSS `padding: 6px 10px`, 13 px × 1.4 line, 1 px gap) | `#f4f4f5` pill, radius 6 | M: 23.5 | One 20 px gap, no labels | 7 items, Settings pinned at bottom |

**Why it works.** The references take one of two clear positions. **Dense** (Linear, Attio, Stripe: 29–30, was 28 at an assumed 1.333) treats the sidebar as a long index you scan. **Airy** (Mercury, Airwallex: 39–40, was 38) treats it as a short menu of destinations, where each row is a target you can hit without aiming. Both pitches are a decision: Linear's 28 row + 1 gap fits a 16-px icon plus 6 px of air above and below a 13-px line, and Mercury's 40 gives a 36-px pill with 4 px between pills (was "38 gives a 34-px pill"). *Scale note:* V2's 31 is now only 1–2 px from the dense position (Linear 29, Stripe 30), so it is not "neither" by size; what remains true is that it falls out of padding rather than being chosen. It falls out of `6px + 18.2px line + 6px + 1px gap`, a padding default rather than a chosen pitch. If Linear went to 31 it would lose its index-like tightness, and if Mercury dropped to 31 its pills would stop reading as buttons.

## 3. Page gutters, page heads and content max-widths

| Product (screen) | Left gutter (sidebar to page edge) | Right gutter | Page head (below top band, to table top) | Content width |
|---|---|---|---|---|
| Mercury 02 transactions | M: 24 + 1 border (32 image px; recreation `--gutter 24`) | Table runs under the drawer | Title (M: 25 px, was E: ~26) + filter chips + summary strip; table top at M: 263 (was 250) | Fluid |
| Mercury 24 home | M: 165 (centred; was 157) | M: 164 (was 156) | Greeting + action pills | **M: 969 max-width column, centred** (482→1712 image px; was 922) |
| Linear 05 list | Canvas inset 8, then row text M: 43 from the canvas edge (was 41; group caret and status icon in between) | 8 | Header 44 (was 42) + tab row; table top at M: 131 (was 125) | Fluid, edge to edge |
| Linear 09 detail | M: 62 from the canvas edge (was 59) | — | Title directly under the header | **Main M: 804** (was 766) + gap M: 66 (was 63) + properties M: 318 (was 303) |
| Attio 01 | Grid starts at the sidebar edge; first text M: 52.5 in (was 50) | Grid runs off the right edge | Three bars: M: 48 + 49 + 51 (were 46 + 46.5 + 48.8), table top at M: 187 (was 178) | Fluid, horizontally scrolling |
| Stripe 09 | M: 41 (52; was 39) | M: 40 (51; was 38) | Title at M: 83 (was 79), tabs rule at M: 151 (was 144), pills M: 39 high (was 37), table top at M: 257 (was 244.5) | Fluid, 1193 between gutters (was 1136) |
| Stripe 10 detail | M: 41 (was 39) | M: 79 (was 75) | — | **Main M: 881** (was 839) + gap M: 49 (was 46.5) + rail M: 222 (was 211.5) |
| Ramp 29 | M: 58 (100 img at 1.73x; was 50) | — | **Title zone M: 181** + toolbar 49, table top at M: 275 (were 156.5 / 42 / 237.5 at 2x) | Fluid |
| Ramp 06 vendor | M: 54 | — | Title + tabs, then a 40 gap | Table M: 1022, gap M: 66, kv rail |
| Notion 07 | M: 79 (100 image px; was 75) | — | — | Page margins |
| **V2 Findings** | **M: 40 (`padding-left: 40px`)** | **M: 28 (`padding-right: 28px`)** | Search 34 + 20 + tabs (underline at M: 103) + 20; table header top at M: 123 | Table **M: 750** (52% of the viewport), squeezed by the drawer |
| **V2 Main** | M: 40 | M: 40 | Search, then KPI row | **None: rows stretch M: 1139** |

**Why it works.**

- **Symmetric gutters.** Stripe's 41/40 (was 39/38; E: 40/40) frame the table like a page with equal margins. Mercury's 24 is tight because the summary strip and filter chips align to the same edge, which needs little air to read as a margin. V2 Findings is asymmetric (40 left, 28 right), so the table looks shifted rather than framed.
- **Width discipline on overview and detail pages.** Mercury Home caps its column at about 969 (was 922) and centres it, and Linear and Stripe cap the reading column at 804–881 (was 766–839) with a fixed rail beside it. A row is then something the eye takes in at one glance: in Mercury's Accounts card the label and the amount are under 567 px apart (was 540). When content stretches to 1139 (V2 Home), a 120-px label and its vendor end up 248 px apart (measured below), and the row stops reading as one sentence. Lists and tables are the exception: they stay fluid in every reference, because more width means more columns, not wider gaps.
- **Head height is a product choice.** Linear (131, was 125) and V2 (123) put the table high, which suits triage. Ramp spends 181 on a title zone because its tabs are the workflow, and Stripe and Mercury sit around 257–263 (was 245–250) because they carry a title, tabs, filters and a summary. V2's head height is fine. What V2 lacks is a title row and a shared edge (section 8, F3).

Evidence: `02-mercury-24-home-centered-column.png`, `04-linear-09-detail-columns.png`, `06-stripe-09-list.png`, `07-stripe-10-detail-rail.png`, `sbs-4-width-discipline.png`.

## 4. Tables

| Product (screen) | Header row | Body row pitch | Row type | Rules | Cell / first-column treatment | Ending |
|---|---|---|---|---|---|---|
| Mercury 01/02 | M: 41 (52; was 39) | **M: 50 (was 47.6, E: 48, at an assumed 1.333)**, repeats 63–64 image px (63.5 over 12 rows) | One line, avatar 28 (was 26) | Hairline per row, **full-bleed** from the sidebar edge to the window or drawer (274→1411, 280→1919 image px) | Checkbox at the page edge, text column M: 35 further in (was 33); amounts right-aligned with superscript cents | "10 Transactions ‹ ›" footer at M: 875 (was 833) |
| Linear 05 | Group header M: 36 fill (was 34.5), inset 8 | **M: 44 (56; was 42 at an assumed 1.333)** | One line | **None**; whitespace only. Group headers are fills | Row text at M: 43 from the canvas edge (was 41) | Reaches the bottom (98%) |
| Linear 09 sub-issues | — | M: 36 (was 34.5) | One line with chips | Rule only around the block | Metadata chips right-aligned to one edge | — |
| Linear 10 inbox | — | M: 57 (was 54) | Two lines | none | — | — |
| Attio 01 | M: 36 (was 34.5) | **M: 36.0** (45.75 image px; was 34.3) | One line | Full grid: row rules full-bleed **and** vertical column rules (columns M: 250 / 468 / 180 / 215, were 238 / 446 / 171 / 205) | Column-type icon in each header | "10 count · Add calculation" footer row |
| Stripe 09 | M: 50 from the pill bottom (206) to the rule (257) (were 48, 196.5, 244.5), header text in between | **M: 44 (56; was 42)** | One line | Hairline per row, **inset to the gutters** (355→1869 image px) | Checkbox at the page edge; amount right-aligned in the first data column | "1 – 13 of 13 results" at M: 848 (was 808) |
| Ramp 29 | M: 32 (was 28) | **M: 64.5 (111.5 img at 1.73x; was 56 at 2x)** | Two lines (name / submitter · date) | Full-bleed rules; vertical rule after the sticky first column | Avatar 32, status chips | "1–7 of 7 bills · $634,235.35 total", pinned |
| Ramp 01 | M: 32 (was 29) | M: 64.4 (116 img at 1.80x; was 58) | Two lines | Full-bleed | — | "1–3 of 3 matching bills · $175.00 total", pinned |
| Ramp 06 vendor | M: 33 | M: 64 (128) | Fixed height (one or two lines) | Bordered card with column rules | — | Grey footer band "1–5 of 7 bills →" |
| Notion 07 | — | M: 37 (47; was 35) | One line | Rules | — | — |
| **V2 Findings** | **M: 33** (`th` 32 + 1) | **M: 45** (`td` 44 + 1) | One line | Hairline per row, inset 261→1011.5 | `padding: 0 10px` puts the first text **11 px inside** the search/tabs edge | **None**: the table stops at M: 561 |
| **V2 Home** | — | M: 49 (48 + 1) | One line, grid `20 / 1.4fr / 1fr / 110 / .9fr / 92` | Hairline per row | — | None |

**Why it works.**

- **Row pitch matches the row's job.** 36 (Attio; was 34 at an assumed 1.333) is a spreadsheet you edit in place. 44 (Linear, Stripe; was 42) is a list you scan and open. 50 (Mercury; was 48) gives a money ledger room for 28-px logos and 40-px inline selects. 64 (Ramp, the same in 06, 01 and 29 once each source's scale is applied) carries two lines because the second line (submitter · date, "Overdue") is part of the decision. V2's 45 (44 + 1) is now the Linear/Stripe height. It is not the problem on its own.
- **Rule extent says what owns the row.** Mercury, Attio and Ramp run row rules **full-bleed** (sidebar edge to window or drawer edge) while text sits on the gutter. The row then belongs to the page, and the gutter is padding inside it. Stripe insets the rules to the gutters, so the table reads as a block on a page with margins. Both are coherent. V2 insets its rules to the content column but then indents the text another 10 px, so the rule, the search box, the tabs and the first column are three different left edges (section 8, F3).
- **A list ends with a footer.** Mercury, Stripe, Attio and Ramp all close the table with a count, and Ramp adds the money total. That line tells the reader the list is complete and gives short lists a floor. Without it, a 9-row list followed by 260 px of white looks unfinished.
- **Left out on purpose:** no card or padding box around the table (Mercury, Linear, Stripe, Ramp lists), no zebra stripes, no header fill (Attio, Mercury and Stripe headers sit on the canvas), no vertical rules except Attio's grid and Ramp's sticky-column divider.

Evidence: `sbs-2-table-rows.png`, `05-attio-01-grid.png`, `08-ramp-29-bills-approval.png`, `09-ramp-06-vendor-profile.png`, `sbs-6-list-endings.png`.

## 5. Drawers and side panels

| Product (screen) | Width | % of viewport | Construction | Inner padding | Internal grouping |
|---|---|---|---|---|---|
| Mercury 02 transaction | **M: 394** (1411→1910; was 374 at an assumed 1.333) | 26.0% | **Floating card**, inset M: 7 (was 7.5, E: 8) from the top bar, the right edge and the bottom; overlays the table, which does not reflow | M: 24 + 1 border (33; was 24.8) | Full-width rule only **between sections**: **two** rules, at y 481 and 1013 image px (both span 1412→1909). *Correction:* the line at y 688 is the top border of the Notes box (it runs 1443→1877, inset like the field), not a section rule (review row 23; re-measured with `rules_y` + extent). Fields inside a section grouped by whitespace |
| Linear 22 projects panel | M: 388 (1406→1898; was 369) | 25.6% | Inside the inset canvas, white on `#fcfcfc` | — | Section labels + whitespace |
| Linear 09 properties | M: 318 (was 303) | 21.0% | Column of small section cards | M: ~16 (was ~15) | Card per group |
| Attio 11 record | M: 474 (1318→1920; was 451.5) | 31.4% | Full-height right column with a rule | M: ~15–21 (was ~14–20) | Label/value rows, M: 35–36 pitch (was 33–34) |
| Stripe 10 rail | M: 222 (was 211.5) | 14.7% | Page column, not an overlay | 0 | Label over value, no rules |
| Airwallex 17 | M: 480 (1310→1920; was 457.5) | 31.8% | Full-height modal drawer, page dimmed | — | Tabs + sections |
| Ramp 06 kv rail | label column M: 129 + values | — | Page column | — | **kv pitch M: 28, no rules**, sections separated by M: 46.5 headings |
| **V2 Findings** | **M: 399** (`aside` flex-basis 400, edge at 1041) | 27.7% | Full height from y 0, left border + shadow; the table **reflows** to 750 | `14px 24px 24px` | **Every kv row ruled** (M: 33 pitch, `padding: 7px 0; border-top`) plus header blocks |

**Why it works.** Width is not V2's problem: 388–400 px (26–28%; was 369–400) is the reference band for a record peek, and Mercury's drawer (394) is within 6 px of V2's 400, enough for a 2-column fact grid at 13 px with about 45 characters per line. Wider panels (Attio, Airwallex, 31%) belong to records with many fields. What makes Mercury's drawer feel crafted is **construction and grouping**:

- It floats 7 px (was 8) inside the top bar and the window edge. That keeps the shell's top band intact and makes the drawer an object over the page, not a third column.
- It overlays the table without reflowing it, so the rows the user was scanning keep their position. V2 reflows, which shifts every column when the drawer opens. That is defensible for triage (all columns stay visible), but then the drawer should start under a top band, not at y 0.
- It uses one rule per *section* and whitespace inside sections. V2 rules every fact row and also has blocks above and below, so the drawer reads as a form.

Evidence: `sbs-3-drawers.png`, `01-mercury-02-shell-table-drawer.png`.

## 6. Vertical rhythm and the spacing scale

**References.** Measured values cluster on a 4-px grid with an 8-px rhythm, within the ±3% scale error. Mercury: top bar 64 (was 60), gutter 24, row 50 (was 48), card padding 24 (M: 24.2, was 23), card gap 24 (M: 23.6, was 22.5), drawer inset 7 (was 8, M: 7.5), drawer padding 24 + 1 border (M: 25.2, was 24.8). Linear: canvas inset 8, nav 28 + 1 gap (was 28), rows 44 (was 42), group header 36 (M: 36.2, was 34.5), detail gap 66 (was 64, M: 63). Stripe: gutter 40 (M: 41, was 39), rows 44 (was 42), pills 39 (M: 38.6, was 36.8), rail gap 49 (was 48, M: 46.5). *Scale note:* at the calibrated scale most values still sit on the 4 grid (64, 24, 44, 36, 40, 48), but Mercury's row (50), drawer inset (7) and Linear's nav (29) do not, so "on a 4-px grid" is a tendency, not a rule the references keep. Ramp: rows 64 (at the calibrated scales), kv 28 (06, 2x), gap 64–66. Each product picks **one row pitch** and repeats it exactly. The row repeat varies by at most 1 image px across 10–13 rows (Mercury 63/64, Stripe 56, Attio 45/46 image px), and spacing between groups is a multiple of that unit.

**V2.** Tallied from the five `.dc.html` sources: **24 distinct padding, gap and margin values, only 32% of 328 uses on the 4-grid.** The commonest are 10 px (99 uses) and 6 px (59), followed by 7, 14, 18, 22, 28, 36 and 56. Heights mix 28, 32, 34, 38, 44, 46, 48 and 50. There is no repeated unit, which is why V2's gaps feel "about right" without ever locking together.

| Kind of gap | Mercury | Linear | Stripe | V2 |
|---|---|---|---|---|
| Inside a control (icon ↔ label) | E: 8 | E: 6–8 | E: 8 | 8–10 |
| Between related lines (label ↔ value) | E: 4 | E: 4 | E: 4 | 2–4 |
| Between items in a group | 0 (rows abut) | 0 | 0 | 0 |
| Between groups / sections | E: 24–32 | E: 24 | E: 32–48 | 20, 24, 28, 32, 36 (varies per page) |
| Page gutter | 24 | 8 + 35 (was 8 + 33) | 40 (M: 41) | 40 / 28 |

## 7. Alignment lines, grouping and density

**Alignment lines** (`segments` + `alignment_lines`, 3+ text blocks sharing a left edge, measured relative to the content area):

| Screen | Text blocks | Shared left edges | What shares the page edge |
|---|---|---|---|
| Linear 05 | 31 | **2** (row text; one right meta column) | Header crumb and rows differ by design (icon column) |
| Mercury 02 list | 78 | 9 (most are table columns) | **Title, filter chips, summary strip and checkbox all at 24** (was 23) |
| Stripe 09 | 116 | 8 | Title, tabs, pills and checkbox at 40 (was 38) |
| Attio 01 | 80 | 7 | Grid columns |
| Ramp 29 | 82 | 6 | Title at 58; avatars at 69 (were 50 / 60 at 2x) |
| Linear 09 | 52 | 6 | Title, body, sub-issues and activity on one edge |
| **V2 Findings list** | 69 | 7 | **Search and tabs at 40, but table text at 51: nothing in the head shares the body's edge** |
| V2 Main | 38 | 5 | KPI row and list share 40; the list's columns float on fractional widths |

The count of lines matters less than **what shares the first one**. In Mercury and Stripe the title, toolbar and the table's first column (the checkbox) sit on one vertical line, so the page reads top to bottom as one column. In V2 the head sits at 40 and the body at 51, an 11-px near-miss, which reads as a mistake rather than an indent. Evidence: `sbs-5-left-edges.png` (cyan lines are labelled with their x and member count).

**Proximity vs dividers.** Linear uses no row dividers at all, and Ramp's and Stripe's kv rails use none either: pitch and whitespace alone group the facts. Mercury rules between sections only. Attio rules everything, but Attio is a spreadsheet, where the grid *is* the content. V2 rules table rows, drawer kv rows, activity entries, Home rows and the Returns list. With dividers everywhere, none of them signals a boundary.

**Density** (content area only; "ink" = pixels more than 40 levels from the canvas; "last text" = lowest row with at least 20 ink pixels):

| Screen | Ink | Rows containing text | Last text at | Rows visible |
|---|---|---|---|---|
| Mercury 02 | 3.3% | 51% | 93% of the height | 10 + footer |
| Mercury 01 | 3.9% | 46% | 98% | 13 |
| Linear 05 | 2.6% | 31% | 98% | 3 groups + 15 |
| Stripe 09 | 3.6% | 38% | 95% | 13 + footer |
| Ramp 29 | 4.6% | 48% | 98% | 6 (two-line) + footer |
| Attio 01 | 3.2% | 27% | 60% | 10 + footer row |
| **V2 Findings** | 3.1% | 35% | **70%** | 9, no footer |
| **V2 Home** | 1.4% | **17%** | **54%** | 5 |
| **V2 Recovery** | 1.7% | 26% | 63% | — |

V2's ink density per screen is normal. What differs is **where the content ends**: V2 pages stop at 54–70% with nothing anchoring the bottom. Attio also stops at 60%, but closes the table with a footer row. Part of this is sample data (9 findings), so V3 should design for both the short and the long case.

**Characters per line** (E: 13 px Geist or Inter, about 6.6 px average advance). Mercury's drawer body is about 342 px wide (was 325; about 52 characters), Linear 09's description column about 798 px (was 760; about 115 characters; Linear wraps at 2 lines), and V2's drawer verdict about 352 px (about 53 characters, fine). V2 Recovery's activity column is 773 px (about 115 characters): the quote line runs 770 px and needs a 640 max.

## 8. Why V2's spacing and layout read as generic

Each fault is a specific decision, with the reference that does it better and a measured correction.

**F1. No shared top band; the shell is two parts.** V2 has no top bar. The sidebar company row is centred at M: 27.8 and the search box (inside the content column, 14 px from the top) at M: 30.8, a 3-px miss with no rule to explain it. *Reference:* Mercury's 64-px band (was 60) with one hairline across both columns; Linear's and Stripe's shared centre line. *Correction:* a 48-px top band spanning the window, company switcher in its sidebar part, search / Ask Reclaim in its main part, both centred on y = 24, with one hairline at 48. `sbs-1-top-band.png`.

**F2. Off-grid, derived spacing.** 24 distinct spacing values, 32% on the 4-grid, the commonest being 10 and 6. The nav pitch of 31 falls out of padding. *References* repeat one unit (Mercury 24/50, Linear 8/28/44; were 24/48 and 8/28/42). *Correction:* the scale 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 for layout, with 2 and 6 allowed only inside controls. Nav pitch 32, row 44, gutter 32 (rules below).

**F3. Three left edges in the list head and body.** Search and tabs at 40, rule start at 40, first text at 51, with nothing in the 11-px strip. Right gutter 28 against left 40. *References:* Mercury and Stripe put the title, toolbar and first column on one line, and gutters are symmetric. *Correction:* table text starts on the page edge (cell padding-left 0 on the first column, or a checkbox or icon column whose left edge is the page edge), equal 32 gutters, and row rules run full-bleed from the sidebar edge to the drawer edge (Mercury) so the gutter is padding inside the row. `sbs-5-left-edges.png`, `10-v2-findings-overlay.png`.

**F4. No page title row.** Findings opens with a search box and tabs, so the page has no name at its top-left. Every reference list (Mercury "Transactions", Stripe "Transactions", Ramp "Bill Pay", Linear's breadcrumb in the 42-px header) names the page at the start of the reading path. *Correction:* a 56-px title row (20 px / 500 title (contested, see visual-taste.md), actions right), then tabs and toolbar on a 40-px row. Head stack 96–136 below the top band, which stays as compact as V2's 123.

**F5. Content stretches with no max-width on Home.** V2 Home rows span 1139 px. "Review new findings" ends at 420 and its vendor starts at 668, a 248-px dead gap, then another 212 and 247 before the amount and the button. The KPI row ends at 902 while the list runs to 1400, so the page has two right edges. *Reference:* Mercury Home's 969-px centred column (was 922). *Correction:* Home max-width 960, centred in the main area, rows using fixed columns (title 1fr, vendor 200, amount 112 right-aligned, status 120, action 88), and the KPI row spanning the same 960. `sbs-4-width-discipline.png`, `11-v2-main-overlay.png`.

**F6. The drawer is a third column, not an object.** Full height from y 0, border + shadow, every kv row ruled at a 33 pitch, padding `14 24 24`. *Reference:* Mercury's 394-px floating card (was 374), inset 7 (was 8) under the top band, with rules only between sections. *Correction:* keep the 400 width (27.8%). Start it under the 48 band, inset 8 right and bottom, radius 12, padding 24 on all sides. Fact grid with no row rules (label 96 px, 28 pitch), one rule plus 24 px of space between sections.

**F7. Lists don't end.** Findings stops after 9 rows with 29% of the height empty, and Home and Recovery stop at 54% and 63%. *References* close every list with a footer: a count (Mercury, Stripe, Attio), plus a money total (Ramp). *Correction:* a 44-px footer row on every table, holding the count ("9 findings"). **Corrected:** the earlier example "9 findings · $3,962.00 flagged for review" is wrong against the sample data: $3,962.00 = 2,180 + 1,240 + 43.60 + 38.40 + 460, and the $460.00 is Bayview, which is not one of the nine rows; the nine rows also hold Payments to verify ($12,653.00) and Prevention ($96.80) items. A single figure next to a row count reads as the list's total, which D2 forbids. Any money in the footer is one figure per track with the track named, and that wording goes to the founder (open question 3). Pin the footer to the bottom of the viewport when the list is short. `sbs-6-list-endings.png`.

**F8. Dividers everywhere.** Table rows, drawer facts, activity, Returns and Home sections are all hairlined, so no rule marks a real boundary. *Correction:* rules only where a row is a clickable record (tables) or a section ends. Facts and timelines are grouped by pitch and whitespace (Ramp kv 28, Stripe rail).

What V2 already does right, and V3 should keep: sidebar width 220 (in the reference band), row height 44/48, drawer width 400, head height 123, no card wrapper around tables, no zebra striping, right-aligned tabular amounts.

## 9. Rules for Reclaim V3 spacing and layout (draft, for Phase 6)

Draft. Values are chosen from the measured reference bands above and need validation against the Phase 4 recreations.

| Area | Rule (CSS px at 1440) | Source |
|---|---|---|
| Base unit | 4. Layout spacing only from **4, 8, 12, 16, 24, 32, 48, 64**. 2 and 6 only inside controls (icon gaps, chip padding) | Section 6 |
| Shell | Sidebar **224** (15.6%). One **48** top band spanning sidebar and main, hairline at 48; all top-band content centred on y = 24 | Mercury, Linear, Attio |
| Sidebar | Item **32** pitch (30 tall + 2 gap), padding-x 8, icon 16, icon gap 8, active pill radius 6. Group gap 24, group label row 28. Settings and user pinned at the bottom (contested, see visual-taste.md): 32 averages Linear 28 and Mercury 38 (at the calibrated scale Linear 29 and Mercury 40), the fault §2 diagnoses in V2 (review §2.4); a position (dense or airy) must be chosen | Between Linear 29 and Mercury 40 (were 28 and 38) |
| Page gutter | **32 left = 32 right** on every page (contested, see visual-taste.md): averaged between Mercury 24 and Stripe 40 (review §2.4) | Mercury 24, Stripe 40 |
| Page head | Title row **56** (title 20/28 (contested, see visual-taste.md): typography drafts 28/400, review C4; actions right-aligned on the same centre), tab/toolbar row **40**, then the table. Total ≤ 136 below the band | Linear 125, Stripe 245 |
| Shared edge | Title, tabs, toolbar and the first table column's content share the page edge. The first cell has padding-left 0, or a 32-wide checkbox/icon column whose left edge is the page edge | Mercury, Stripe |
| Tables | Header **36**, one-line row **44**, two-line row **56** (**unconfirmed**: it came from Ramp 29 read at 2x; at the calibrated 1.73x Ramp's two-line row is 64 in all three Ramp sources, and Linear's two-line inbox is 57 (was 54 at an assumed 1.333). Choose from those, or test 56 in Phase 4), cell padding-x **12**. Amounts right-aligned, tabular. Row rules full-bleed from the sidebar edge to the drawer or window edge; no header fill, no zebra, no wrapper card | Mercury, Ramp |
| List footer | **44** footer row: the count. Money only as one figure per track with the track named, wording approved by the founder (D2; see F7) (contested, see visual-taste.md). Pinned to the viewport bottom when the list is short | Mercury, Stripe, Ramp |
| Drawer | Width **400** (min 360, max 480) (contested, see visual-taste.md): width (400 vs components 420), footer and shadow conflict across studies (review C6), and 400 sat between Mercury 374 and V2 (review §2.4); at the calibrated scale Mercury's drawer is 394, so 400 is Mercury's width, not an average. Starts under the top band, inset **8** right and bottom, radius 12 (contested, see visual-taste.md), padding **24**. Opening it does not move the list's left edge | Mercury 394, Linear 388 (were 374 and 369) |
| Drawer content | Fact grid: label column 96, row pitch **28**, no row rules. One hairline + **24** between sections. Primary actions in a sticky footer, height 56 (contested, see visual-taste.md) (components: 64) | Ramp kv 28, Mercury |
| Max-widths | Lists fluid. **Home 960** centred. Detail and recovery: **main 720 + gap 48 + rail 280** (1048 max), left-aligned to the page edge. Running text max **640** (about 95 characters at 13 px; aim for under 80 in practice) | Mercury 969, Linear 804+318, Stripe 881+222 (were 922, 766+303, 839+211) |
| Grouping | Whitespace first. Rules only between rows of clickable records and between sections. Never a rule and a box on the same group | Linear, Mercury |
| Vertical rhythm | Between related lines 4; between items in a group 8–12; between groups 24; between page sections 32–48 | Section 6 |
| Density targets | At 1440×900 a findings list shows at least 12 one-line rows above the fold, and content or a footer anchors the bottom 10% | Mercury, Stripe |

## Open questions

1. **Mobbin scale: settled (Phase 3).** Mobbin downsampled from 1512 CSS px, not 1440: Mercury rows are 50 and Linear's 44 (`01-reference-library/SCALES.md`).
2. **Drawer: overlay or reflow?** Mercury overlays and keeps the table still, and V2 reflows. For Reclaim's triage (Confirm/Dismiss auto-advance, D4), reflow keeps the Amount and Read columns visible. This needs testing in the Phase 4 recreation.
3. **Footer totals and D2.** The earlier example ("$3,962.00 flagged for review" under the nine-row list) was wrong: that figure includes Bayview ($460.00), which is not in the list, and leaves out the Payments-to-verify and Prevention rows (review §2.2). Draft now: count only. If money is wanted, one figure per track with the track named; the founder decides the wording.
4. **Sidebar 224 vs Mercury's 216 (was 205).** Reclaim's labels are short ("Recoveries" is the longest), so 205–208 would also work. 224 is chosen to match the grid.
5. **Ramp scale: settled.** The 190 vs 214 sidebar gap came from two things: the sources are at different scales (video 1.73x, docs 01 1.80x, not both 2x) and the two sidebars are different nav versions (2025 vs 2024): corrected 220 vs 238. Ramp values in this file are now converted per source (`evidence/corrections/ramp-scale-calibration.png`).
