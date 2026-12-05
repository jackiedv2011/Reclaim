# Typography study (Phase 2)

> **Scale correction (Phase 3, 2026-12-03).** The Mobbin screens measured here are **1.2698 image px per CSS px (1512 viewport), not 1.333** (`01-reference-library/SCALES.md`). Mobbin sizes are corrected inline as **"new (was old)"**: *old* is the reading at an assumed 1.333, *new* the same measurement ×1.05, or the recreation's fitted size where one exists (Mercury 01: DM Sans 15 / 14 / 12 / 20 / 25; Linear 19/36: Inter 13 / 12 / 15; Attio 27: Inter 14 / 12 / 16). The calibration on V2 (§0) is unaffected. Ratios (cents 73%, title/body) do not change.

Status: **done (Phase 2)**. Author: design-study agent, 2026-12-03. Evidence: `02-design-studies/evidence/typography/` (14 annotated PNGs, rebuilt by `py -3 tools/type_evidence.py`).

Red line = measured baseline, blue line = measured cap/figure line, label = derived value. All crops are rescaled so that every panel in one image shares one CSS scale.

## 0. Method (how every number here was obtained)

- Tool: `design-lab/tools/typemeasure.py` (new). For a crop it takes the background as the median of the crop border, marks "ink" where the max channel difference from the background is above **50% of the crop's peak difference** (a half-contrast edge, which cancels most anti-alias blur), splits ink into lines (row bands) and glyphs (column runs), then reports per line: baseline (most common glyph bottom), **tall height** (mode height of glyphs within 85% of the tallest: capitals, figures, ascenders), **x-height** (median of the shorter cluster), ink colour, and a **darkness** weight proxy (mean soft ink inside the x-height band; heavier weights give a darker band; only comparable between samples of similar size and scale).
- Font size = tall height in CSS px / cap-height ratio of the face. Inter 0.727 (from the font file's OS/2 table, read with fontTools), Arial 0.716, Segoe UI 0.700.
- Tool: `design-lab/tools/interfit.py` (new). Renders the exact string in Inter (variable woff2 from the Dryrun project's fontsource package) at candidate sizes and weights at the screenshot's scale, measures it with the same tool, and reports the letter-spacing implied by the width difference. Pillow's basic layout applies no kerning, so width is good to about ±1.5–3%.
- Scale: Mobbin images are 1920 px wide for a **1512** px CSS viewport, **1.2698 image px per CSS px** (corrected in Phase 3; this study first assumed 1440 and 1.333); the bottom 120 px is the Mobbin band and was never measured. Ramp help-centre PNGs over 2400 px wide were assumed 2x; the corrections pass settled Ramp per source: docs 06 = 2.00x (anchor), docs 01 = 1.80x, video frames 26–31 = 1.73x, docs 39 = 1.60x (`evidence/corrections/ramp-scale-calibration.png`). The Ramp 06 values below are at 2x and stand. V2 renders are 2x.

### Calibration on V2 (known CSS values, Geist)

Evidence: `evidence/typography/01-method-calibration-v2.png`. V2 renders are the only screens where the true CSS is known, so the method was checked on them, both at 2x and after downsampling the 2x render to 1920 px wide (the same 1.333 scale Mobbin gives).

| Sample (V2 CSS) | 2x render: tall height | at 1.333x: tall height | Derived size |
|---|---|---|---|
| Table cell 13px/400 "Possible duplicate" | M: 9.00 css | M: 9.00 css | 12.7–12.9px (true 13) |
| Table amount 13px figures | M: 9.50 css | M: 9.75 css | true 13 |
| Drawer amount 30px/500 figures | M: 22.50 css | M: 22.51 css | true 30 |
| Drawer vendor 18px/500 | M: 13.00 css | – | 18.3px (true 18) |
| Column header 12px | M: 8.00–8.25 css | M: 8.25 css | 11.3–11.8px (true 12) |

Findings from calibration:
- **Geist proportions (M):** letters with ascenders and caps measure 0.69–0.72 em; **figure strings measure 0.73–0.75 em** because round figures (0, 3, 6, 8, 9) overshoot the cap line and baseline. So size from a figure string must use about 0.75, from letters about 0.70.
- **Precision at 1.333x is ±1 image px = ±0.75 CSS px of height = about ±1 px of font size for 13 px text.** Averaging several rows that sit at different sub-pixel phases narrows it; widths (100+ px) are far more precise than heights and are used to settle size and tracking where the face is known (Inter).
- **Darkness separates 400 from 500 at the same size:** V2 13px 400 = 0.435–0.453, 13px 500 = 0.479–0.499 (about +10%). Proxy only.
- **Ink colour from thin text at 1.333x reads 5–15 levels lighter than the CSS colour** (V2 #737373 read #6e6c6a–#6f7378, #171717 read #070a0f–#100805 because of JPEG-like ringing); colours below are therefore sampled on the darkest pixels of thick strokes and given as approximate.

## 1. The short version

1. **Every reference uses at most two weights in its working surfaces, and the default is 400.** Mercury sets its page title, its balance and its table in the same regular weight (M: darkness 0.333 title vs 0.327 cell); hierarchy comes from size alone. V2 declares `font-weight: 500` 64 times and 600 ten times.
2. **Size steps are few and far apart.** Linear: 12 / 13 / 15 / 23 px (title was ~22 at an assumed 1.333). Mercury: ~12 / ~15 / ~20 / ~25–27 px (was ~12 / ~14 / ~18 / ~23–27). V2 uses 12 distinct sizes, six of them between 10 and 15 px (1 px apart). Steps of 1 px are not hierarchy, only noise.
3. **Money is set like money, not like a KPI.** Mercury's balance is regular weight with cents at ~73% size, aligned to the top of the dollars (M). Stripe sets the amount semibold and the currency code regular grey at the same size. Both are tabular (M: Stripe `$0.75`, `$0.50` and `$1.00` are all 38.6 CSS px wide (was 36.8) with identical right edges). V2 sets every figure in 26–34 px / 500 / −0.02em with full-size cents, which is the default stat-card look.
4. **Greys are tinted toward the brand.** Mercury's greys lean violet (#515055, #8b8a8f), Stripe's lean navy (#0a111d, #2b3642, #3f444d), Ramp's lean warm (#1a1919, #6d6a68). V2 uses Tailwind's stock neutral scale verbatim (#171717 / #525252 / #737373 on #f4f4f5 / #e4e4e7 / #d4d4d8).
5. **Every page has a title, and it is the largest text on the page.** Mercury ~25 px regular (was ~23), Stripe ~26 px bold (was ~25), Ramp ~40 px regular, Linear's issue title ~23 px (was ~22). V2 Findings and V2 Home have no title: the first text on the page is a 13 px search placeholder.
6. **Sentence case everywhere; no uppercase labels.** In the screens measured here, the only uppercase text is Mercury's one tracked eyebrow ("TRANSACTION", ~10.5–11.5 px, was ~10–11) on its transaction panel. Airwallex uppercases its table headers (index note), and it is the most "enterprise template" looking product in the library.

## 2. Typefaces

| Product | Face (identification) | Evidence | Free substitute |
|---|---|---|---|
| Mercury | Proprietary neo-grotesk, wide proportions, large x-height (E: Mercury's own brand face, publicly called "Arcadia"; not verifiable from pixels) | Wide round `o`/`a`, low-contrast strokes, tabular figures with a flat-sided `0` | Inter at default tracking is the closest width; Geist runs narrower |
| Linear | **Inter** (body) and **Inter Display** (issue title) | M: `interfit.py` renders "Create user personas (internal users)" in Inter 13 px at 223.6 css vs 229.2 measured (was 218.3 at an assumed 1.333; +2.5%, inside the no-kerning error); the Linear 19/36 recreations fit 13 UI strings to Inter 13/12 px within 0.5% with Chromium at the calibrated scale; title width matches Inter Display ~23 px (was 22) | Inter / Inter Display (free) |
| Attio | **Inter** | M: "No communication" 119.7 css measured (was 114.0 at an assumed 1.333); "Employee range" 105.5 css (was 100.5, an exact Inter 13/500 fit at 1.333). At the calibrated scale both fit **Inter 14** with about −0.006 em tracking, as the Attio 27 recreation found with Chromium widths (body 13.87) | Inter |
| Stripe | Söhne (E: by letterforms: the narrow `t`, the flat-ended `S`, Stripe's dashboard has used `sohne-var` since 2020) and a monospace for IDs | Visual; Inter fits width within ~5% | Inter (slightly wider) |
| Ramp | Lausanne (E: TWK Lausanne, by the flat-topped `1` and the round `a` in "Aug 17, 2025") | Visual | Inter, or Geist for the squarer feel |
| Notion | System UI stack (E: Segoe UI / SF) | Index note | system-ui |
| Airwallex, Rillet | Neutral grotesks (E) at small sizes; not measured in depth | – | – |
| **V2** | **Geist** (Geist Mono for `⌘K` and the `C` shortcut) | CSS | – |

**Why it matters.** None of the references uses Geist. Geist is Vercel's typeface and the default face of the Vercel / shadcn ecosystem; set at 13 px with Tailwind's neutral greys and weight 500 it is recognisably "the Next.js dashboard starter". Mercury, Stripe and Ramp pay for proprietary grotesks precisely so their type does not read as a default. D9 fixes Geist for Reclaim, so the face is not the lever. The weight, colour, scale and figure decisions below are what make Geist read as crafted or as default. (Open question for the orchestrator at the end.)

M: **Geist proportions** from the calibration: capitals and ascenders 0.69–0.72 em, figure strings 0.73–0.75 em (overshoot of round figures), x-height about 0.54 em (7 css at 13 px). Inter: cap 0.727, x-height 0.546 (font file). The two faces are close enough that Inter-measured sizes transfer to Geist one-to-one.

## 3. Type scale per product (measured)

All values are CSS px (corrected to 1.2698; "was" = the reading at an assumed 1.333). Size = measured cap or figure height / face ratio (0.72 for unknown grotesks, 0.727 Inter); ±1 px unless refined by width fitting. "Dark" is the weight proxy from §0.

### Mercury (`evidence/typography/02-mercury-table.png`, `03-mercury-cents.png`)

| Role | Size | Weight | Colour (M, approx.) | Notes |
|---|---|---|---|---|
| Page title "Transactions" (old shell) | M: cap 17.3 → **~25 px** (was cap 16.5 → ~23; recreation 01 fits 25) | **400** (dark 0.333, same as body 0.327) | #131419 | Same weight as the table below it |
| Home greeting "Welcome," (new shell) | M: cap 19.7 → **~27 px** (was ~26) | 400 (0.350) | #121217 | |
| Books page title | M: cap 13.4 → ~19 px (was ~18) | 400 | #131217 | Books (an accountant's tool) uses a smaller title than Banking |
| Balance "$1,987" | M: figures 20.5 → **~27 px** (was ~26) | **400** (0.267) | #0d0d12 | |
| Balance cents ".85" | M: figures 15.0 (was 14.25) = **73% of dollars** | 400 | same | **Top-aligned**: cents top at y=330 vs dollars 329; baseline raised 7 img px = **5.5 css (was 5.3) ≈ 0.20 em** |
| Summary-strip label "Net change this month" | M: ~14 px (was ~13.5–14; recreation 01: 14) | 400 | #515055 (secondary) | Label above figure |
| Summary-strip figure "$1,794.44" | M: figures 13.4 → **~19–20 px** (was ~17–18; recreation 01 fits 20) | 400 (0.26–0.29) | ink; money in #105d3f | Only colour marks direction; minus is a true minus (E: U+2212, as wide as a figure) |
| Table cell (merchant, date) | M: mean of 13 rows 10.1 → **~15 px** (was ~13.5–14; recreation 01 fits 15) | 400 | #2f2e33 thin-stroke sample | Row pitch **M: 50.0 css** (was 47.6 at an assumed 1.333; sd 0.40) |
| Secondary cell (account) | ~14 px (was ~13) | 400 | #4f4f52 | Colour step only |
| Column header | M: cap 8.7 → **~12 px** (was cap 8.25; recreation 01: 12) | 400 | **~#8b8a8f (≈3.4:1)** (tertiary). *Corrected:* first read as #727177; re-measured on "Date", "To/From", "Amount", "Account", "Method" as #89888c–#908f94, 3.2–3.5:1 (review: #8b8a8f–#8e8d92; colour study: #8b8b8f; `evidence/corrections/scripts/mercury_header_ink.py`). Mercury is a quiet-header product | Sentence case, no rule-heavy header |
| Table amount, cents | M: dollars 11.25 vs cents 6.75 (with `$`/`−`), cents again raised and top-aligned. *Note:* 6.75/11.25 = 60% only because the dollar height includes the taller `$` and `−`; figure-to-figure the ratio is 0.72–0.75 in the strip, drawer and rows (review rows 11–12), which is the ~73% used in the rules | 400 | ink / green #266149 | Failed rows: amount struck through |
| Nav item idle / active | ~15 px (was ~13.5–14; recreation 01: 15) | 400 idle; E: 500 active in the new shell (0.394 vs 0.348) | #4a4b50 idle, #1e1f24 active on #edeef3 pill | |
| Nav group "Bookmarks", "Workflows" | ~11.5–13 px (was ~11–12.5) | 400 | #6a6b6f–#76777c | Sentence case |
| Panel eyebrow "TRANSACTION" | M: cap 7.9 → ~10.5–11.5 px (was ~10–11) | 400–500 | #525256 | **The only uppercase label found**, with an icon, tracked (E: +0.08 em) |
| Panel amount "$1.00" | M: figures 20.5 → ~27 px (was ~26) | 400 (0.305) | #2f2f36 | |
| Panel label / value | 13 / 14 px (were 12.5 / 13.5) | 400 / 400 | #6f6e72 / #37373b | Label above value; colour carries the difference |
| Books grid cells | ~15 px (was ~14) | 400 | | Row pitch M: 36 css (was 34.3; dense accountant grid) |
| Placeholder "Search for anything" | ~15 px (was ~14) | 400 | #99999c | |

**Why Mercury works.** Mercury has essentially one weight. A bank statement is a document, and documents do not shout. Because nothing is bold, the eye ranks by size and position: the title (25–27 px, was 23–26) is unmistakably first, the figures (19–27 px, was 18–26) second, and everything else sits in one 12–15 px band (was 12–14) that varies only in grey. The raised cents do two jobs. They keep the dollars as the figure you read, so "$1,987" lands in one fixation, and the cents stay legible for the accountant who needs them. They also give the number a printed, engraved character no stock component has. **If changed:** set the balance in 600 and it becomes a fintech landing-page hero; set cents full size and "$1,987.85" becomes a seven-glyph string where ".85" competes with "1,987"; make headers black and the 13-row table gains 13 visual lines of noise.

### Linear (`04-linear-list.png`, `05-linear-detail.png`)

| Role | Size | Weight | Colour (M) | Notes |
|---|---|---|---|---|
| Issue row title | **13 px** (Inter; confirmed within 0.5% by the Linear 19/36 Chromium fits at the calibrated scale) | **400–450** (0.340; Inter 13/400 renders 0.346, /450 0.365) | near-black (#000–#050505 sampled) | Tracking M: −0.15 px ≈ −0.01 em, i.e. default |
| Issue ID, date | ~12–13 px | 400 | #494949–#565656 | IDs right next to the title; dates right-aligned |
| Group header "In Progress 5" | 13 px | E: 500 (0.368) | #1b1a1a on #f5f4f2 band | Count in grey, same size |
| Tabs (pill) | ~12 px | 400–500 | selected #0a0a0a on #efefef, idle #525252 | |
| Nav item | 13 px | 400 idle, E: 500 active (0.42) | #3f3f3f–#484848 idle | |
| Nav group "Workspace ▾" | ~12 px | 400 | #444–#4b4b4b | Sentence case + caret |
| Row pitch | **M: 44.1 css** (56 img, sd 0.00 over 5 rows; was 42.0 at an assumed 1.333) | | | |
| Issue title (detail) | **Inter Display ~23 px** (cap 17.3; was ~22 by a 1.333 width fit) | **E: 550** (0.438, between Inter Display 500 = 0.411 and 600 = 0.464) | #050505 | Tracking ≈ 0 to −0.01 em |
| Description | **15 px** (cap 11.0, was 10.5; Linear 36 recreation fits 15) | 400 (0.320) | #0f0f0f | Line pitch M: 23.6 css (was 22.5) → **line-height ~1.6** (was 1.5) |
| Section "Activity" | 15 px | E: 500–600 (0.414) | #040404 | |
| Sub-issue rows | 13 px | 400–450 | | |
| Properties labels, activity line | ~12 px | 400 | #474747–#4d4d4d | |

**Why Linear works.** Linear's scale has exactly one jump: everything is 12–15 px except the one thing you are looking at (the issue title, ~23 px, was ~22). The list is 13 px and the reading text is 15 px. The detail page enlarges prose because you read it, not because it is important, while the list stays compact because you scan it. Weight is reserved for grouping (group headers, section names), never for data. **If changed:** bold issue titles in the list would make 30 rows into 30 headlines; a 14 px list would drop the 44 px row rhythm (was 42) to fewer rows per screen and lose Linear's density.

### Attio (`06-attio-table.png`)

| Role | Size | Weight | Colour (M) | Notes |
|---|---|---|---|---|
| Page title "Companies" | M: cap 11.8 → **~16 px** (was ~15; Attio 27 titles fit 16) | 500–600 (0.398) | #0c0c0f | Tiny; it sits in a 48 px header bar (was 44), and position, not size, makes it the title |
| Column header | **14 px** (was 13: Inter 13/500 matched exactly at an assumed 1.333; at 1.2698 it is 105.5 css, Inter 14 with −0.006 em) | **500** | **black** #030406 | Plus a grey icon per column. Headers are black because the grid is the content |
| Cell | **14 px** (was 13) | 400 | #020107 | Tracking ≈ −0.006 em |
| Record name "Intercom" | 14 px (was 13) | 400–500 | | Logo carries identity |
| Empty value "No contact" | 14 px (was 13) | 400 | **#8f8f95 (3.2:1)** | Deliberately below AA: absence should recede |
| Currency "$240,800,000.00" | 14 px (was 13) | 400 | ink | Right-aligned, full cents, same size as text |
| Footer "13 count", "+ Add calculation" | 14 px (was 13) | 400 | ink / #8d8f90 | |
| Nav item | ~15 px (was ~14) | 400 | #0b0b0d | |
| Nav group "Favorites" | ~12 px (was ~11–12) | 400 | #656467 | |
| Row pitch | **M: 36.0 css** (was 34.3) | | | Spreadsheet density |

**Why Attio works.** One size (14 px, was 13) for nearly everything in the work area, two weights, and colour used only for *absence* (grey "No contact") and *category* (pastel chips). The grid lines and the column icons do the structuring, so the type does not have to. **If changed:** grey headers (the default in most component kits) would make the header row disappear into the empty-value grey; Attio needs black headers because its empty cells are grey.

### Stripe (`07-stripe-table-tabular.png`, `08-stripe-detail.png`)

| Role | Size | Weight | Colour (M) | Notes |
|---|---|---|---|---|
| Page title "Transactions" | M: cap 18.9 → **~26 px** (was ~25) | **bold** (0.442) | #1c1c23 | |
| Sub-tabs "Payments" | ~12.5 px (was ~12; E: 14 px if Söhne's cap is lower) | semibold (0.44) | selected #0a111d, idle #282e39 | |
| Column header "Amount" | M: cap 7.9 → ~12 px (was ~11–12) | **semibold** (0.387) | **dark** #262d38 | Headers are dark and bold, not grey |
| Amount "$0.75" | ~14 px (was ~13.5) | **semibold** (0.336 thin) | #050d18 | **Tabular, M**: `$0.75` ×5, `$1.00` all 38.6 css wide (was 36.8), right edge at x=515 on every row |
| Currency code "SGD" | same size | regular (0.396 → lighter strokes) | grey #2b3642 | Unit after the number, de-emphasised by colour and weight |
| Cell text / date / email | ~14 px (was ~13.5) | 400 | #0c141d–#181e25 | |
| Monospace ID `pi_3TX…` | ~14 px (was ~13.5) | 400 | ink | Mono only for machine IDs |
| Status badge | ~12 px (was ~11.5) | 400–500 | e.g. #315b1f on #e7ffd9 | |
| Nav section "Products" | ~12 px (was ~11.5) | 400 | #3f444d | |
| Row pitch | **M: 44.0 css** (was 41.9) | | | |
| Detail amount "MYR 2.00" | M: cap 19.7 → **~27 px** (was ~26) | **bold** (0.404) | #101f32 | followed by **"MYR" grey regular at the same size** |
| Section "Recent activity", "Payment breakdown" | ~19–21 px (was ~18–20) | bold (0.46–0.48) | #0b0b11–#0f1b29 | |
| Right-rail label "Payment ID" | ~14 px (was ~13.5) | **bold** (0.431) | #0d1524 | **Label heavier than its value** |
| Right-rail value "Admin fee" | ~14 px (was ~13.5) | 400 (0.321) | #191f29 | |

**Why Stripe works (and where it differs).** Stripe is the one reference that uses bold freely, but always by *role*, never for emphasis inside content: headings, labels, column headers and amounts are semibold; everything a user typed (descriptions, emails, names) is regular. So bold means "structure or money" and regular means "data". Its greys are navy-tinted so even the black reads as Stripe. **If changed:** bolding descriptions would erase the structure/data distinction; for Reclaim the lesson is the *consistency of the role rule*, not the boldness itself, because Reclaim's founder brief (D3 note) points to Mercury/Linear/Attio restraint.

### Ramp (`09-ramp.png`)

| Role | Size (06, 2x PNG) | Weight | Colour (M) | Notes |
|---|---|---|---|---|
| Vendor title "Salesforce" | M: cap 28.5 → **~40 px** | E: regular/book (not bold) | #1a1919 | By far the largest thing on the page |
| Section "Bills →", "Vendor details" | **~20 px** | E: 400–500 | #1a1919 | Arrow makes the heading a link |
| Tabs | ~13–14 px | 400; selected black + 2 px underline, idle #6d6a68 | | |
| Table header | **~12 px** | 400 | #6d6a68 | |
| Cell, amount | **~14 px** | 400 | #1a1919 | Amount right-aligned, regular, not bold |
| Due-state "Overdue" | ~12 px under the date | 400 | #a74925 rust | Two-line cell: fact then state |
| Key/value label vs value | **14 px / 14 px** | 400 / 400 | #6d6a68 / #1a1919 | **Same size and weight; colour only** |
| Pager "1–5 of 7 bills" | ~12 px | 400 | #6d6a68 | |

Ramp bill review (frame 30, a video frame; values as ratios to the 1.0 body line): title 2.76×, "Bill details" 2.0×, field value "December 1, 2025" **1.41×**, field label 0.88×, queue sub-line 0.88×, verdict heading "Review recommended" 1.3×. *Scale now settled at 1.73x* (corrections pass): the 17 img px body cap is 9.8 CSS, so the body is ~14 px, as in 06, and the title is ~39 px, field values ~20 px and labels ~12 px. Earlier text called this frame's scale unreliable; the ratios were right and the absolute values now hold. **Ramp enlarges the facts** (dates, amounts in the detail) to 20 px and keeps labels small, which reads as a form you can check at a glance.

**Why Ramp works.** Ramp's hierarchy is extreme at the top (a 40 px name over a 14 px world) and then perfectly flat: one size, one weight, two colours. The giant name answers "where am I?" once; the flat body lets tables carry the content. Warm near-black (#1a1919) and warm grey (#6d6a68) make the page feel like paper. **If changed:** shrinking the title to 24 px would make the page look like every admin template; adding bold to labels would turn the key/value block into a form.

### Brief notes: Notion, Airwallex, Rillet (from index notes and viewing, E)
- **Notion:** system UI at ~14 px body, very large bold page titles (30–40 px), small grey section labels in menus. Document-first: type does all the structuring.
- **Airwallex:** uppercase table headers and a near-black sidebar; the most conventional "enterprise SaaS" typography in the library, useful as a counter-example.
- **Rillet:** 12–13 px tables, navy-indigo headings instead of black, lavender total rows. Video frames are too compressed for type measurement.

## 4. Numerical typography

- **Tabular figures everywhere money is compared.** M: Stripe amounts share one right edge (x=515 on 8 rows) and identical widths for `$0.75` and `$1.00`; a proportional `1` would make `$1.00` narrower. Mercury's Books amounts all end at x=1084 (10 rows). V2 already sets `font-variant-numeric: tabular-nums` (28 declarations). Keep it.
- **Cents.** Three treatments: Mercury raises them (73% size, top-aligned, M) in balances *and* in table rows; Stripe and Attio keep them full size and rely on regular weight; Ramp keeps them full size. Raised cents work when the dollar amount is the decision and cents are the record. That is Reclaim's case for summary figures ("Outstanding $4,115.00") but not for proof tables, where a bookkeeper matches `$2,180.00` against a bank line character by character.
- **Currency.** Stripe writes the currency code after the amount in grey regular; everyone else uses a `$` prefix in the same weight. Reclaim is USD-only today; use `$` and no code.
- **Negatives.** Mercury writes `−$24.24` with a true minus (E) and never uses red for outflows; direction is colour-coded only for money *in* (dark green #105d3f). Stripe's statements use parentheses (index note on 15 and 24); Stripe's breakdown uses `- MYR 1.08`. For Reclaim, money returned is the one green number (D9).
- **Alignment.** Amount columns are right-aligned with right-aligned headers in every reference. The amount column sits next to the entity name in Mercury and Stripe (the "who / how much" pair), not at the far right.
- **Dates.** Short and human: Mercury "Sep 22", Linear "Mar 31", Ramp "Aug 17, 2025", Stripe "9 Sept 2026, …". No ISO dates outside Mercury's Books grid (accountant mode: `09/22/2026`). V2's "Nov 13" style is right.
- **IDs.** Mono only for machine IDs (Stripe `pi_…`). V2's Geist Mono is used for `⌘K` hints only, and invoice numbers (INV-88213) are set in Geist 500. Invoice numbers are human IDs, so Geist 400 is right, not mono and not 500.

## 5. Rhythm: line heights and row pitch (M)

| Surface | Body size | Row pitch (baseline to baseline) | Ratio |
|---|---|---|---|
| Mercury banking table | ~15 px (was ~14) | 50.0 css (was 47.6) | 3.3× (was 3.4×) |
| Mercury Books grid | ~15 px (was ~14) | 36 css (was 34.3) | 2.4× |
| Linear issue list | 13 px | 44.1 css (was 42.0) | 3.4× (was 3.2×) |
| Attio companies grid | 14 px (was 13) | 36.0 css (was 34.3) | 2.6× |
| Stripe payments | ~14 px (was ~13.5) | 44.0 css (was 41.9) | 3.1× |
| Ramp bills (2-line cells) | 14 px | 64 css (06 at 2x; 01 and 29 agree once calibrated) | – |
| **V2 Findings** | 13 px | 44 css (td height) | 3.4× |

Paragraph leading: Linear description 15 px on 23.6 px (~1.6; was 22.5 and 1.5); Mercury grey body ~13.5 px on 19.7 px (~1.45; was ~13 on 18.75). V2 sets 1.4 globally, which is fine for single lines but slightly tight for the AI verdict prose at 13 px. Rows: V2's 44 px is within the reference band (44–50, was 42–48 at an assumed 1.333), and equals Linear's and Stripe's, so **row height is not V2's problem**.

## 6. Colour tiers (`14-text-colour-tiers.png`)

*Correction note for `14-text-colour-tiers.png`:* its burned-in Mercury tertiary swatch (#727177) is wrong; Mercury's header ink is ~#8b8a8f (≈3.4:1), and its Ramp "tertiary" swatch is the rust state colour, not a text tier. The table below is corrected; the image is not regenerated.

Sampled as the 97th-percentile darkest ink pixels (thin JPEG text reads lighter than the CSS; treat as ±10 levels).

| Product | Primary | Secondary | Tertiary | Tint |
|---|---|---|---|---|
| Mercury | #131419 | #515055 | ~#8b8a8f (headers, ≈3.4:1; corrected from #727177), #99999c placeholder | cool violet (B > R,G by 3–6) |
| Linear | ~#0c0c0c | ~#474747 | ~#565656 | neutral |
| Attio | ~#030406 | #656467 | #8f8f95 (empty values, 3.2:1) | faint cool |
| Stripe | #0a111d | #2b3642 | #3f444d | navy (B − R ≈ 13–19) |
| Ramp | #1a1919 | #6d6a68 | none: rust #a74925 is a *state* colour (Overdue), not a text tier; Ramp has two text tiers | warm (R > B) |
| **V2** | **#171717** | **#525252** | **#737373**, fills #f4f4f5 / #e4e4e7 / #d4d4d8 | **none (Tailwind neutral/zinc)** |

**Why tinting works.** A grey with 3–15 levels of the brand's hue is invisible as colour but makes the whole page cohere with the accent: Stripe's navy text sits naturally beside its purple, and Mercury's violet greys sit beside its indigo. Stock neutral greys are what every unbranded template uses; they are a large part of why V2 "looks like a component library". **What the references leave out:** no product uses more than three text greys plus a placeholder, and no product uses a coloured heading.

## 7. How hierarchy is built (weight vs size vs colour)

| Product | First lever | Second | Third | Bold used for |
|---|---|---|---|---|
| Mercury | size (title, figures) | colour (2–3 greys) | position | almost nothing (active nav) |
| Linear | position + size (one jump) | colour | weight 500 for group/section headers | grouping |
| Attio | position (header bar, grid) | colour (absence grey) | weight 500 headers | column headers |
| Stripe | weight by role | size | colour (navy greys) | headings, labels, amounts |
| Ramp | size (one huge title) | colour | – | nothing |
| **V2** | **weight 500 everywhere** | size in 1 px steps | colour (stock greys) | names, money, rows, tabs, buttons, headings, legends |

**What excellent designers leave out:** bold inside table cells (none of Mercury, Linear, Attio, Ramp bolds a data cell; Stripe bolds only the amount, by role); uppercase or letter-spaced labels; coloured text other than one state colour; more than one display size per page; separate weights for "label" and "value" (Ramp and Mercury use colour only).

## 8. Why V2's typography reads as generic

V2 values below are exact CSS from `docs/redesign-audit/mockups/v2-quiet/*.dc.html` (counted with grep across the five files). Reference values are M: from §3.

### Fault 1: no page titles, so the page has no top (`evidence/typography/13-v2-vs-refs-page-title.png`)
- **V2:** Findings starts with a 34 px grey search field, then 13 px tabs; Home starts with the search field and then four 26 px figures. The largest text on the Findings page is the drawer's 30 px amount, which is on the *right* edge.
- **References:** Stripe "Transactions" ~26 px bold (was ~25), Mercury ~25 px regular (was ~23), Ramp ~40 px, all at the top-left and all the largest text on the page.
- **Effect:** without a title the eye has no entry point, so it lands on whatever is biggest (the money strip or the drawer amount). The page reads as a widget board, not as a place. This is also why V2 "feels assembled": components are stacked without a document structure above them.
- **Correction:** a page title on every page, top-left, 28 px / 400 / −0.015 em, #141716, about 24 px below the top bar. Findings → "Findings"; Home → the company name or "Home" (Mercury's greeting is optional).

### Fault 2: weight 500 is the default emphasis (64 declarations) (`11-v2-vs-linear-mercury-table.png`, `12-…`)
- **V2:** 500 on nav active, tabs, the selected table row (both the first cell *and* the amount become 500 on selection), every Home row title ("Review new findings"), money figures, drawer vendor name (18/500), drawer amount (30/500), section headings (15/500), fieldset legend, buttons, invoice numbers. 600 on the company name and avatar letters. Three weights total.
- **References:** Mercury's title, figures and table are all 400 (darkness 0.33 on title and cells). Linear's 13 px titles are 400–450, and only group headers and sections are heavier. Attio is 400 except column headers.
- **Effect:** when everything important is 500, nothing is; the page gets an even, slightly heavy grey that is the signature of a component kit (shadcn's `font-medium` everywhere). Using 500 for the selected row also makes the text reflow on selection, which is a tell of CSS assembled rather than designed.
- **Correction:** 400 is the default for all content, including titles and money. 500 only for (a) the selected item in nav and tabs, (b) buttons, (c) group or section labels at 13–15 px. Remove 600 entirely. Show the selected row with its fill only (#f4f4f5 is enough) and never by weight.

### Fault 3: twelve sizes in 1 px steps
- **V2 sizes (declaration count):** 13×47, 12×37, 15×13, 14×13, 22×9, 11×7, 10×6, 26×4, 20×3, 34×1, 30×1, 18×1. Six sizes live between 10 and 15 px: section heading 15/500, company 14/600, body 14 (root), rows 13, labels 12, kbd 11, avatar 10.
- **References:** Linear 12 / 13 / 15 / 23; Mercury ~12 / ~15 / ~20 / ~25–27 (were 12 / 13 / 15 / 22 and ~12 / ~14 / ~18 / ~23–26); Ramp 12 / 14 / 20 / 40.
- **Effect:** a 14 px company name over a 13 px nav, or a 15 px section heading over 13 px rows, differ by 7–15%, which is below what reads as intentional hierarchy and above what reads as identical. Users see it as "slightly off". The scale has no jumps, so V2 needs weight to make up the difference (Fault 2).
- **Correction:** five sizes: **12, 13, 15, 20, 28** (plus 40 for an entity name on a full-page vendor or recovery, after Ramp). Steps: 1.08 for meta to body, 1.15 for body to reading, 1.33 and 1.4 for headings. The 10 and 11 px sizes go; keyboard hints become 12 px tertiary.

### Fault 4: money set as stat cards (`10-v2-vs-mercury-money.png`)
- **V2:** four figures in a row, all 26 px / 500 / −0.02 em / #171717, cents full size, one in green; labels 12 px #737373 above. Drawer: 30 px / 500. Recovery and Vendor: 22 px / 500 (×10). Approval: 34 px / 500.
- **Mercury:** balance ~27 px (was ~26) / **400**, cents **73% and top-aligned** (raised ~0.20 em); summary strip figures ~20 px (was ~17–18) / 400 with a 14 px (was 13.5–14) secondary-grey label.
- **Effect:** V2's row of identical 26/500 numbers is the most common dashboard pattern there is. Because all four look equally important, Reclaim's rule that the eight money figures are *never added together* (D2) has no typographic expression: they look like a sum waiting to happen. Full-size cents add four characters of noise to each.
- **Correction:** Home figures 20 px / 400 / tabular, cents at 0.7 em raised to the cap line (`.cents{font-size:.7em;vertical-align:.3em}` gives the measured 0.20–0.21 em lift), labels 13 px secondary (not 12 px tertiary: the label is the meaning, D2). The detail amount in the drawer is 28 px / 400 with the same cents treatment. Only "Returned" is green (#00803a). Table and proof amounts keep full-size cents, 13 px / 400 / tabular.

### Fault 5: stock Tailwind greys (`14-text-colour-tiers.png`)
- **V2:** #171717 (neutral-900), #525252 (neutral-600), #737373 (neutral-500), and fills #f4f4f5 / #e4e4e7 / #d4d4d8 (zinc-100/200/300). Two different stock greys families on one page (neutral text, zinc fills).
- **References:** every product tints its greys toward its brand (Mercury violet, Stripe navy, Ramp warm).
- **Correction (draft):** one family with a faint green-grey cast to sit with #00fd74: primary **#141716** (18.0:1), secondary **#4d5450** (7.8:1), tertiary **#6b726e** (4.9:1, AA for small text), placeholder/disabled **#a3aaa6** (2.4:1, non-essential only, like Attio's 3.2:1 empty values). Fills from the same hue. Phase 6 should confirm the tint amount by eye against the green.

### Fault 6: the drawer header stacks three emphasised sizes (`12-v2-vs-mercury-stripe-detail-header.png`)
- **V2:** 12 px grey type → 18 px / 500 vendor → 30 px / 500 amount → 13 px verdict. Three weights of emphasis in 90 px of height.
- **Mercury:** one small eyebrow, one large regular amount with a chip beside it, then tabs and label/value pairs (13 grey over 14 ink; were 12.5 over 13.5). **Stripe:** amount bold plus unit in grey regular at the same size, then one 15 px "Charged to Leonard Kim" line.
- **Correction:** finding type as 13 px secondary text (sentence case, no uppercase); amount 28 px / 400 with raised cents; vendor as a 15 px / 400 link line under it ("Pacific Produce Co. · INV-88213"); verdict as 15 px reading text with 1.5 line-height. One size jump, zero weight jumps.

### What V2 already does right (keep)
- Sentence case throughout, no uppercase labels, no letter-spaced captions.
- Tabular figures declared on every amount (28 declarations); right-aligned amount column.
- Column headers 12 px tertiary grey regular (matches Mercury, ~3.4:1, and Ramp) (contested, see visual-taste.md). Row height 44 px (within the 44–50 band, was 42–48; equal to Linear and Stripe).
- Human dates ("Nov 13") and the grey count beside a tab label ("Needs review 9", the Linear pattern).

## 9. Rules for Reclaim V3 typography (DRAFT for Phase 6)

> Draft. Values come from the measurements above and must be validated in Phase 5–6 recreations before they become tokens in `06-design-principles/`.

| Token | Size / line-height | Weight | Tracking | Colour | Use |
|---|---|---|---|---|---|
| `meta` | 12 / 16 | 400 | 0 | tertiary #6b726e (contested, see visual-taste.md) | column headers (contested, see visual-taste.md), timestamps, counts, kbd hints, captions |
| `body` | 13 / 20 | 400 | 0 | primary #141716; secondary #4d5450 (contested, see visual-taste.md) | table cells, nav, controls, labels, list rows |
| `body-strong` | 13 / 20 | 500 | 0 | primary | selected nav/tab, buttons, group headers only |
| `reading` | 15 / 24 | 400 | 0 | primary | AI verdicts and reasons, descriptions, drawer prose, emails drafted by AI |
| `heading` | 20 / 28 | 400 (500 allowed at ≤15 px only) | −0.01 em | primary | section headings on full pages; Home money figures |
| `title` | 28 / 34 (contested, see visual-taste.md) | 400 | −0.015 em | primary | page titles; detail amounts |
| `entity` | 40 / 44 | 400 | −0.02 em | primary | vendor or recovery name on its full page (Ramp pattern), optional. Source: Ramp 06, which is the 2.00x anchor of the Ramp calibration, so the 40 stands |

1. **Face:** Geist for everything (D9); Geist Mono only for machine identifiers if any appear (not for invoice numbers or shortcut hints).
2. **Two weights:** 400 and 500. No 600 or 700. Never bold a data cell; never show selection by weight (contested, see visual-taste.md): components sets amounts, finding type and chart figures at 500 and monograms at 600 (review C3).
3. **Five sizes** (12, 13, 15, 20, 28) plus the optional 40. No 10, 11, 14, 18, 22, 26, 30 or 34.
4. **Money:** `tabular-nums` always; amount columns right-aligned with right-aligned headers. Figures at 20 px and above use raised cents (`font-size:.7em; vertical-align:.3em`). Table and proof amounts keep full-size cents (contested, see visual-taste.md): components proposes tertiary-ink cents (review C13). Negative = true minus `−` (U+2212). Only money proven back (Returned, Matched) uses ink green #00803a. The eight D2 figures are set separately with their labels at 13 px secondary, never as a matching row of big numbers.
5. **Colour:** three text tiers plus placeholder from one faint green-grey family (draft values above) (contested, see visual-taste.md): colour and components give different hexes (review C2). No coloured headings; state colours only for state words (Overdue, Risk).
6. **Case:** sentence case everywhere, including buttons, tabs, column headers and eyebrows. No uppercase, no tracked labels.
7. **Hierarchy order:** position → size → colour → weight. Every page has a `title` (contested, see visual-taste.md) (size: 28 here, 20/500 in spacing, review C4), and it is the largest text on that page (or `entity` on a full-page vendor or recovery).
8. **Rhythm:** table rows 44 px (13 px text); dense mode 36 px is allowed for Payments; reading text 1.5–1.6 leading.

## 10. Open questions
- **Geist vs a less recognisable face.** D9 fixes Geist, but Geist + neutral greys is the Vercel/shadcn default look. The draft rules above remove most of that signal. Inter Display for titles is **not a V3 option**: it would reopen settled decision D9, so it stays a question for the founder only (review §4).
- **Raised cents in tables:** Mercury raises them in rows too; we keep table cents full size for bookkeepers matching bank lines. Needs a Phase 6 test with the sample data.
- **13 vs 14 px body:** Linear uses 13; Attio 14 (was 13 at an assumed 1.333), Stripe and Ramp ~14, Mercury ~15 (was ~14). After the scale correction Linear is the only 13 px reference. 13 is drafted for density in Findings and Payments; the drawer and Recovery page may want 14 for the approver (Marco).
- **Stripe and Mercury sizes are ±1 px** (unknown cap ratios of Söhne and Mercury's face; scale now calibrated at 1.2698). Linear and Attio sizes are tighter (width-fitted Inter).
- **Ramp frame 30** scale is now settled at 1.73x (corrections pass); its ratios and the derived ~14 px body hold.
