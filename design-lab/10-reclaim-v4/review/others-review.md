# Reclaim V4: independent fidelity review (vendor page, recoveries, approvals, Ask, settings)

2026-12-04. Reviewer did not build any of these screens. Every claim below comes from my own Playwright captures against the running V4 server (http://localhost:5543/), taken at each reference's capture scale:
- Linear, Attio and Perplexity: 1512×945 at DPR 1.2698.
- Ramp 39: 1140×1031 at DPR 1.6 for the desktop detail, so the main area is 924 wide as in the reference; 390×844 at 1.6 for the phone.
- Ramp 29: compared at 1.73, with my 1.2698 capture scaled by 1.73/1.2698.

Mobbin references are cropped to their top 1200 px, which removes the band. Images are in `review/others/`: `sbs-*.png` are full side-by-sides (reference left), `z-*.png` are native-resolution zooms, and the rest are raw captures. All sizes below are CSS px.

No console errors or page errors appeared on any of the routes I exercised: vendor, recoveries list and pages, approvals list and detail, the phone page, the Ask panel and page, and settings.

## Verdicts

| Screen | Reference | Verdict |
|---|---|---|
| `#/vendors/sierra` | attio/34 | **CLOSE** |
| `#/recoveries` | linear/02, linear/04 | **CLOSE** (the system is right; the screen is near empty) |
| `#/recoveries/r-coastline`, `r-sierra` | linear/19 | **CLOSE**: the document column is verbatim, the rail is not |
| `#/approvals?…&id=a-harbor` (detail) | ramp/39 | **VERBATIM** above the footer, **CLOSE** overall because of the footer |
| `#/approvals` (list) | ramp/29 | **CLOSE** |
| `#/approve/a-harbor` (390×844) | ramp/39 | **VERBATIM**, but the Reject menu is broken (see below) |
| Ask docked panel (`/` on `#/findings`) | attio/27 | **VERBATIM** (minor differences) |
| `#/ask` (question run) | perplexity/05 | **CLOSE** |
| `#/settings?tab=ai` | linear/36 | **CLOSE** (strong) |

## Broken or wrong things (fix first)

1. **Phone Reject menu opens 45 px off-screen to the left.** At `#/approve/a-harbor` (390 wide), tap Reject: `.menu.up.rp-menu` lands at x −45, y 647, w 240. The label "Why reject? Dana sees your reason." and all three reasons have their first letters cut off (`phone-states.png`, right panel). The builder's notes say this flow was checked, but their test used text selectors, which still click when a menu is off-screen.
   *Fix:* on the phone page, anchor the menu to the Reject button's left edge (`.rp-menu { left: 0; right: auto }`). Reject sits at x 98, so 98 + 240 = 338, which is less than 390. Alternatively, clamp the menu to `left: 16px` of the viewport.
2. **Vendor page: the shell's floating Ask button covers the chart's reading card.** At 1512×945, the `.fab` (57×57, fixed at right 34 / bottom 30) sits over the bottom-right of the "Paid each month" reading box. It covers the end of "Open finding" and the "Mark reviewed" line (`z-vendor-bottom.png`).
   *Fix:* give `.v4-a` pages bottom padding of at least 100, or hide the fab on the vendor page. The record already has two Ask entry points.
3. **Vendor tab counts render in italic.** The counts are `<i className="ct">` with no `font-style` reset, so "45", "44", "2" and "1" slant (`z-vendor-tabs.png`). Attio's count boxes are upright.
   *Fix:* add `font-style: normal` to `.a-tab .ct` and `.a-h .ct` in `records.css`.
4. **The Ask panel squeezes the page under it.** With the panel open on `#/findings`, the "Run checks" button wraps onto two lines ("Run / checks") (`z-askpanel-findings-head.png`).
   *Fix:* add `white-space: nowrap` on that button, or let the toolbar drop its icon-only items at the narrower width.
5. **Recovery page: the sticky draft action row cuts a line in half on first view.** On `r-coastline` at 945 tall, the Send/Edit/Discard bar sits on top of the draft's "From dana@…" row, which shows as a sliced line of text (`z-rc-sticky.png`). The bar is sticky by design, but the first screen reads as clipped.
   *Fix:* put a solid top edge with a short white fade (about 16 px) above the bar, or make the bar sticky only after the card's head has scrolled past.
6. **`#/ask`: the floating composer cuts through the "Related" list with a hard edge.** "Draft a note asking Sierra for the INV-3341 invoice" is sliced at its descenders (`z-ask-bottom.png`). Perplexity fades its content out above the dock.
   *Fix:* add a 24–32 px canvas-coloured gradient (`#f9f9f7` → transparent) above `.dock`, and bottom padding on the thread equal to the dock's height plus the guarantee line.

Everything else I clicked worked:
- Recovery rows open their recovery; the group toggle works; the tabs filter.
- Vendor tabs route to `?tab=`.
- An approvals row opens its detail, and Esc returns to the list. Nudge shows a toast with Undo.
- On the phone, Approve shows "Approved. Sending in 30 s" with Undo, and Undo restores the buttons.
- `/` opens the panel and Esc closes it.
- In `#/ask`, a matched question opens its thread, and an unmatched one gives a "Nothing in your payments answers this" thread.
- Toggling a setting shows the indigo "1 change not saved" bar; "Back to app" goes to `#/home`.

---

## 1. `#/vendors/sierra` vs attio/34: CLOSE

The top half (record bar, left column, tabs, Highlights grid, Activity boxes) is a faithful Attio copy. Measured:
- field pitch 34 = reference;
- card height 84 vs 85;
- card gaps 10 vs 9.5;
- left column about 363 vs 369.

The illusion breaks in three places: the Mercury shell, the chart card in the lower half, and the details below.

Differences, ranked:
1. **Lower half is a different screen.** Attio shows a short Notes row, a Tasks row and then white space from about y 620. V4 shows a 330-tall "Paid each month" chart card with a dashed reading box. This is the largest unmatched area on the page, roughly 1000×330.
   *Fix:* move the chart onto its own tab (Payments, or a new "Spend" tab). In the Overview's Notes/Tasks slots, put Attio's own pattern: a "Notes 0"-style section header with `+`, and the open findings and recoveries as Attio task rows (these already exist further down). Keep one line of reading text as the Note.
2. **Shell offset and a duplicate Ask.** The record starts 63 lower under the Mercury band (accepted by the brief). The band also has its own "Ask Reclaim /" button 47 px above the record bar's "Ask Reclaim", so two identical pills stack at the top right.
   *Fix:* drop the record bar's Ask pill, or rename it "Ask about Sierra" and remove the left-column button of the same name.
3. **Highlight card inner spacing.** The title sits 7 lower and the value 5 higher than in Attio:
   - card-top to title centre: 24 vs 17;
   - card-top to value centre: 46 vs 51;
   - so the title-to-value gap is 22 vs 32, and the cards read cramped (`z-vendor-top.png`).

   *Fix:* in `.v4-a` card CSS, reduce the top padding by about 7 and add about 10 between the title and the value, so the value sits 51 below the card top and the sub-line about 67.
4. **Avatar.** Attio has a plain 24 grey person glyph with no ring. V4 has a ringed "SC" monogram at 28.
   *Fix:* use a 24 borderless circle, `#f1f1f2` fill with grey initials.
5. **Italic tab counts.** See broken item 3.
6. **Density.** Values such as "INV-3341 · ACH" and "Nov 20 · $9,950.00", and activity rows that carry amounts plus "· Unusual amount", are longer than Attio's two-word values. Accept this, or move the trailing "· Duplicate payment" into Attio's grey verb ink so the bold run stays short.

## 2. `#/recoveries` vs linear/02 and linear/04: CLOSE

The system is copied precisely:
- tabs at y 116 (52 below the band), 28 tall;
- bands 36 tall, `#f3f3f3`, inset 8, radius 6;
- rows 44 tall with a 2 gap;
- hover fill `#f6f6f6`, identical to linear/04 (sampled 246,246,246 in both);
- checkbox appears on hover;
- 24 bordered chips with 8 dots, 18 avatars, right-aligned date.

A viewer still doesn't see "Linear's issue list", because there are only two rows (`sbs-recoveries-02.png`).

Differences, ranked:
1. **Near-empty screen.** Linear fills the canvas with about 18 rows across 3 bands. V4's busiest tab has 2 rows, then about 650 of blank canvas.
   *Fix:* add an "All" view tab in Linear's "All issues" slot (first and selected by default). Group it by D2 status with all 8–9 recoveries, so the screen has 4–5 bands and the D2 tabs stay as the filtered views. If D2 forbids a new tab, at least default to the tab with the most rows and let Closed and Returned show their bands.
2. **Linear's canvas frame is missing.** Linear's list lives on a rounded `#fcfcfc` canvas inset on a `#f3f3f3` frame, with a 44 header row inside the canvas. V4 puts the list straight on the Mercury main area. The brief accepts the shell, but the inset canvas edge (8 frame, radius 12, 1 ring) could still be drawn inside the main area at no cost.
   *Fix:* wrap `.v4-rc` in a canvas with an 8 margin, radius 12 and `box-shadow: 0 0 0 1px #ebebeb`.
3. **Right-side controls.** Linear has four 28 buttons (filter, display, chart, panel). V4 has one ringed display button, which leaves the tab row's right end bare. Builders rejected dead controls, which is reasonable; a filter button wired to the existing vendor filter would restore the cluster.
4. **The ID column is 22 wider** (72 vs 50), so the status glyph and title sit 22 right of Linear's. Acceptable. Tightening to 64 with `font-variant-numeric: tabular-nums` would recover 8.
5. **Status glyph.** Reclaim's grey pie vs Linear's yellow half-ring for in-progress. Colour it with Linear's in-progress yellow `#f2c94c` when it's Reclaim's turn.

## 3. `#/recoveries/r-coastline` and `r-sierra` vs linear/19: CLOSE

The document column is essentially verbatim (`z-rc-doc.png`):
- title 23/570;
- prose 15/24;
- Properties row pitch 38 = reference;
- Properties → Resources 54 vs 52;
- "Latest update" card bleeds 17 left, the same as the reference;
- grey-barred diff block with diamond rows at 28.

The rail is the weak half.

Differences, ranked:
1. **The rail content is not Linear's.** Linear's rail has a milestone list card, then a Progress card (Scope/Started/Completed counters, a burn-up chart, an Assignees/Labels segmented toggle with % rows), then Activity. V4 has a Details key/value card and a short Activity card, then about 500 of empty rail. It's the most visible mismatch, about 389×700.
   *Fix:* build the Progress card in Linear's form with Reclaim's money steps:
   - three counters (Requested / Returned / Outstanding), each figure once;
   - Linear's step-chart drawing, with the diamond events from the update card on its x-axis (dates);
   - the segmented toggle as "Emails / Activity".

   Move Details into Linear's Properties grid, which already has the vendor and finding.
2. **Rail activity rows have no icons.** Linear has a 16 icon per event (green update pill, calendar, people, person, red priority). V4 has 8 dots.
   *Fix:* reuse the existing `LI` icons: mail for sent, check for approved, and the D2 glyph for status changes. Use 16 px at x 14 and text at x 40, as in the reference.
3. **Details card type is too large.** It is 14/20 vs Linear's rail type at 12/17 (activity) and 13 (headers).
   *Fix:* set the rail at 12/17 with a `#6b6b6b` label column, as in the Activity card.
4. **Update card lacks its "Update" ghost button** (top right, 13, pencil icon) **and its bottom reaction pills** (two 24 round buttons). Both are visible Linear signatures. A "Edit draft" or "Open draft" ghost button in the Update slot would be functional.
5. **Thread rows.** The snippet text is right-aligned against the time with a 300+ gap after the name (`z-rc-sticky.png`). In Linear's row language, secondary text follows the title at an 8 gap in `#8a8a8a`.
   *Fix:* make the snippet `flex: 1` and left-aligned after the name.
6. Sticky draft bar slicing: see broken item 5.

## 4a. `#/approvals?tab=waiting&id=a-harbor` vs ramp/39: VERBATIM above the footer

At 1140×1031 @1.6 (`sbs-approvals-detail.png`):
- the column starts at x 101 of the main area and is 720 wide;
- logo 64;
- eyebrow / title / requested-line rhythm matches within 2 px;
- underline tabs, the `#fcfbfa` box with its hairline, the select box, the Recommendation h2, the bold verdict, and Findings with Ramp's dots are all the reference's.

Differences, ranked:
1. **The footer is not Ramp's.** Ramp's footer is the screen's strongest signature: "Comment C" on the left, and on the right "Ask Ramp", an outlined red Reject (97.5×40) and a filled green Approve (157.5×40) with key chips. V4's footer shows an underlined link, a 12 grey sentence and a square outlined "Nudge Marco" with dark ink. This is a product rule (Dana cannot approve).
   *Fix:* keep Dana's actions but use Ramp's button system. Make "Nudge Marco" the filled `#24863e` primary with a bell icon, 40 tall. Put "Preview Marco's page" in the outlined slot, styled like Reject but in ink `#1a1919` with border `#d2cecb`. Drop the grey sentence into a tooltip or the Details rows.
2. **The page starts lower** because of the Mercury band (63) plus the added "← Approvals" back link (about 34), so the logo is at about 167 instead of 12.5. That is the shell; the back link is optional.
   *Fix:* drop the back link, since Esc already returns. Breadcrumbs could go in the Mercury band.
3. **"The email" section sits between Recommendation and Details,** so Ramp's Details rows (Entity/Vendor) fall below the fold. Acceptable for Reclaim. Collapsing "The email" by default would bring Details up as in the reference.
4. At 1512 the 720 column is left-aligned, with about 580 of empty main area on the right (`z-appr-1512-small.png`). Ramp's page behaves the same way at width; no fix needed.

## 4b. `#/approvals` (list) vs ramp/29: CLOSE

The list matches ramp/29 well:
- 40 title;
- underline tabs;
- column-ruled table, 64 rows;
- 32 logo circle with name and grey sub-line;
- grey and green chips, grey status chip with icon, olive "Needs … approval", outlined green action.

Differences, ranked:
1. **No filter bar.** Ramp has a warm-grey band (`#f3f1ef`, sampled) with a pill search, a filter icon, segmented status chips and three icon buttons plus Options, about 48 tall between the tabs and the table header. V4 goes straight from tabs to the header, and the missing band is very noticeable.
   *Fix:* add the band with a working search (filter by vendor) and the segmented chips "Waiting / Decided". These are the same two states as the tabs, so either make them the filter or show "Status: Waiting on Marco" read-only.
2. **One row.** Accept it (there is one waiting request), or show the Decided requests in the same table under their state chip, as Ramp's "History" does.
3. **No row checkbox column and no kebab.** These are about 40 + 40 of Ramp's row rhythm; without them the vendor column starts at the table edge. A kebab with "Open recovery" and "Preview Marco's page" would be functional.
4. **Header has no right-side buttons** (Ramp: "Recurring bills 1" outlined and a yellow "New bill"). Optional.
5. Column widths differ: the vendor column is about 320 vs Ramp's 220, so the chips drift right. Set the vendor column to about 250.

## 5. `#/approve/a-harbor` at 390×844 vs ramp/39: VERBATIM (one bug)

`sbs-phone.png` shows the Ramp 39 sheet compressed to phone width:
- same mark, 40 title (wraps to two lines), requested line, underline tabs, box, dots;
- Ramp's footer with Comment, the outlined red Reject and the filled green "Approve and send", both 40 tall with square corners.

The Approve → "Approved. Sending in 30 s" + Undo state works.

Differences, ranked:
1. **Reject menu off-screen:** see broken item 1.
2. **"The email" heading is indented.** The chevron sits inside the column, so the heading text starts 34 right of the column edge, while every other heading aligns flush. Ramp outdents the chevron into the gutter.
   *Fix:* on the phone, put the chevron after the heading text, or outdent it into the 16 side padding (chevron at x 0–14, text at x 16).
3. The 48 section gaps push the email below the first screen. Accepted; the footer carries the decision.

## 6. Ask docked panel vs attio/27: VERBATIM (minor)

In `sbs-askpanel-strip.png`:
- panel 360 wide with a `#ededed` rule;
- 48 header;
- grey `#f5f5f5` r10 bubble;
- "Checked … ›" tools line;
- 14/20 prose (line pitch measured 20.5);
- Attio's object card with its tile, bold title and "Proposed" in the Draft slot;
- copy/up/down/retry row, ↳ follow-ups, and the composer card at r14.

Differences, ranked:
1. **The composer's bottom row is empty.** Attio shows a context chip ("Schedule follow-up em…"), "Auto", and slash/mic icons next to the send button. In V4 the 116 card is mostly blank.
   *Fix:* always show a context chip with the current page ("Findings", or the vendor), and the data-source chip "QuickBooks Online" that `#/ask` already uses.
2. **The composer opens with a blue focus border** (`rgb(201,218,251)`), while Attio's composer at rest is `#e3e3e3` with a soft shadow. That's because of `autoFocus`. Keep the focus, but render the focus state as Attio does (no blue ring, caret only).
3. **"Apply filter" blue button and the "Sources: …" grey line** sit under the card, where Attio has nothing. Acceptable (Reclaim needs the action). Move "Sources" into the tools line ("Checked 45 payments and 44 bills · 4 sources ›") to remove a line.
4. **Header has 3 icons vs 5.** Acceptable.
5. The panel makes the page underneath wrap: see broken item 4.

## 7. `#/ask` (question run) vs perplexity/05: CLOSE

Measured:
- answer column 709 wide = reference;
- rail 334 wide with 46 cards and the same chevron position;
- 56 header with back arrow, 14/470 title, tan badge, a square bordered button and a dark button;
- mono citation pills;
- action row with the task icon left and sources and thumbs right;
- composer 92 tall at r14.

Running a fresh question ("Have we paid anything else twice this year?") opens its thread with a table and proposal card. An unmatched question gives a short "nothing answers this" thread (`ask-states.png`).

Differences, ranked:
1. **The answer's typographic texture.** Perplexity's answer is long-form, with 15/600 sub-headings, indented bullet lists and a mono pill at the end of almost every line. Reclaim's answers are 3–4 plain paragraphs, so the page reads as "chat", not "Perplexity answer".
   *Fix:* render the answer data with Perplexity's structure:
   - the lead as the first paragraph;
   - each paragraph's subject as a 15/600 sub-heading ("The unusual bill", "The repeat payment", "Without both");
   - supporting facts as bullets, each ending in its record pill.

   This only restructures existing text.
2. **The composer sits 39 higher** than Perplexity's 16 bottom dock, because of the two-line 12 guarantee sentence under it.
   *Fix:* put the guarantee in the mode chip's tooltip or the empty state only, and dock the composer 16 from the bottom.
3. **Hard cut of content under the composer:** see broken item 6.
4. **The proposal card** (white, bordered, with chips and a dark button) is an invention that sits mid-answer. Perplexity has nothing there. Acceptable; its r8 radius and `#e9e9e7` border fit.
5. **The favicon stack is grey circles** vs Perplexity's coloured favicons. Use the vendor monogram colours.
6. The meta line and 24 question heading at the top: Perplexity 05 is scrolled, so no top is visible. Not a defect.

## 8. `#/settings?tab=ai` vs linear/36: CLOSE (strong)

The Linear settings frame was applied (the app sidebar and band are hidden). It has:
- a 640 content column centred in the canvas (centre 2035 vs 2038 img px across the two captures);
- rows about 64 tall;
- 32 `#eee` icon tiles;
- 13/20 titles with 12/16 `#555` descriptions;
- sections 51 apart (reference 51);
- groups white with `#f0f0f0` borders and r10.

Toggling a switch shows the indigo save bar (`z-states2.png`).

Differences, ranked:
1. **The canvas has no bottom edge or status bar.** Linear's canvas ends 36 above the window bottom with rounded corners, above a `#f3f3f3` status strip ("Business trial ends", "Ask Linear", history). V4's canvas runs off the bottom of the viewport. The right inset is correct.
   *Fix:* give the chromeless canvas `bottom: 36px` with a radius 12 on all corners. Add a 36 status strip with "?" on the left and "Ask Reclaim" (opens the panel) on the right.
2. **The settings nav has no gap before group headings.** Linear leaves about 18 above "Projects" or "Features". In V4, "Workspace" follows "AI & automation" with no extra space (35 vs 49 img px pitch). The nav also has 7 items against Linear's 30+, so the left column is mostly empty.
   *Fix:* add `margin-top: 12px` to nav group headings. Split the tabs into more entries where Reclaim has real pages (for example Checks → Proof tiers / Rules, Workspace → Members / Approvals / Sending hours).
3. **The same spark icon is on every row of the AI tab.** Linear varies the icon per row.
   *Fix:* use per-row icons: paperclip for "Attach replies", form for "Pre-fill", bell for reminders, pencil for drafts, tag for "Suggest a status", eye for "Second look".
4. **Switches instead of Linear's value-plus-chevron.** Switches are from linear/24, which is legitimate Linear. Keep them.
5. **No Danger-zone-style section.** Acceptable, since Reclaim has no destructive actions.

---

## Builders' notes vs what I saw

- **Approvals:** the note says the Ask fab overlaps the footer at 1140. In my capture it now sits above the footer, so that claim is stale. Their other claims (column x 101 and width 720) hold.
- **Approve phone:** the note says reject and undo were checked. The flow works, but the menu is drawn off-screen.
- **Vendor page:** "card title at 17 below the card top, value at 49" does not match my capture, which has 24 / 46.
- **Recoveries, recovery page, ask panel, ask, settings:** the notes' measurements and the gaps they admit match what I measured. They understate how much the recoveries list's emptiness and the recovery page's rail break the copy.
