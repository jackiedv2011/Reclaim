# Reclaim V3 components

Phase 6a, 2026-12-03. Rules, not pictures: each component gives its **anatomy**, **sizes** (tokens from `tokens.css`), **states**, and what it **learns from** (reference in `01-reference-library/`, recreation in `04-coded-recreations/`). Principle numbers (§1–§12) refer to `principles.md`. `token-sheet.html` renders most of these with sample data.

General rules for every component:
- Text is 400 unless the component says 500. Sizes only from 12 / 14 / 16 / 20 / 28 / 40.
- No component is wrapped in a card. A border appears only where the component is an object (input, draft, menu, drawer, toast, settings group, the risk box).
- Green (`--accent`) only on the one primary button in view.
- Every interactive element has hover (fill, `--dur-instant`), keyboard focus (`--focus-ring`) and disabled (ink-4 text, no fill change) states. Not repeated below.

---

## Shell

### Window frame
- **Anatomy.** Sidebar (left, full height) · band (top, full width) · main. Optional docked Ask Reclaim panel at the right, below the band.
- **Sizes.** Sidebar `--sidebar-w` 224 on `--surface-sidebar`, right edge `--line-subtle`. Band `--band` 48; its bottom hairline `--line-subtle` runs across sidebar **and** main (one datum, §6). Main on `--canvas`, gutters `--gutter` 24.
- **States.** With the docked panel open, main reflows (panel 360); with a drawer open, main does not reflow (drawer overlays).
- **Learns from.** Mercury 24 / 02 (band hairline across both columns, REC `mercury-02-drawer --band`); Attio 27 (48 bar, REC `attio-27-ask-panel --bar-h 48px`). Not Linear's inset canvas (VT C20).

### Sidebar
- **Anatomy.** Company switcher in the band row (mark 24, name 14 / 500, ⌃⌄ chevron) · 8 px · nav list (Home, Findings, Recoveries, Approvals, Vendors, Payments, Insights) · flexible space · Settings · data line ("QuickBooks Online · synced 6:00 AM", 12 `--ink-3`).
- **Sizes.** Nav item 36 high, radius `--r-control` 8, padding-x 8, icon 16 (stroke 1.25, `--ink-3`), icon → label 8, label 14 / 400 `--ink-2`; pitch 40 (`--nav-gap` 4). Count right-aligned, 12 `--ink-3`, tabular. Sidebar padding-x 8.
- **States.** Hover `--surface-hover-side`. Selected: `--surface-nav-active` fill, label 500 `--ink-1`, icon `--ink-1`. No left bar, no accent. Guest: a neutral "Sample company" tag beside the name (D1). Approver (Marco): only Approvals plus "Money summary" (D10).
- **Learns from.** Mercury 02 nav 36 + 4 (REC `mercury-02-drawer --nav-item`), Linear 01 icon/label alignment, Mercury 24 group label.

### Top band (main side)
- **Anatomy.** Search field (left, aligned to the page edge) · flexible space · "Ask Reclaim" text button · notifications icon button · avatar 28.
- **Sizes.** All items centred on y 24. Search 32 high, max 480, `--surface-sunken` fill, no border, radius 8, magnifier 16 `--ink-3`, placeholder "Search" `--ink-4`, two keycaps ⌘ K (18 high, 12, radius 4, `--line`). "Ask Reclaim" is a 28 text button: label 14 / 500 `--ink-2`, keycap "/" 18. No sparkle.
- **States.** Typing opens the palette (640, level 2); its last row is the hand-off "Ask Reclaim about "sierra"…" (VT C10). "Ask Reclaim" pressed opens the docked panel.
- **Learns from.** Mercury 41 (Command hand-off), Attio 15 (labelled Ask button), Linear 01 ("Ask Linear" as a named link).

## Page title
- **Anatomy.** Title (28 / 36, 400, `--tr-title`) · optional count or sub-line (14 `--ink-3`) on the same baseline · actions right, on the title's centre line.
- **Sizes.** Title row `--title-row` 56, starts 24 below the band. Tab row 40 under it (tabs 14, selected 500 `--ink-1` with a 2 px `--ink-1` underline on the tab row's hairline; counts 12 `--ink-3`). Toolbar 40 (filter chips 28, pill). Title, tabs, toolbar and the first column's content share x = gutter.
- **States.** A full-page vendor or recovery uses `--fs-entity` 40 with a 32 monogram instead.
- **Learns from.** Mercury 01 title + chips at x 24 (REC `mercury-01-table --gutter`); Linear 19 one title jump; Ramp 39 underline tabs (workflow).

## Tables

### Table row, standard (44) and dense (36)
- **Anatomy (Findings).** Monogram 20 at the page edge · 12 · vendor (14 `--ink-1`) · finding type (14 `--ink-2`) · track (14 `--ink-3`) · **amount** (14 tabular, right-aligned, full cents) · check result (verdict column) · status (glyph + word) · date (12 `--ink-3`, right).
- **Sizes.** `--row` 44; cell padding-x 12, first cell padding-left 0. Rules `--line-subtle` full-bleed from the sidebar edge to the window edge (under the drawer too). Dense (`--row-dense` 36, Payments and answer tables): no monogram, 14 text, method and bill number columns, IDs in Geist Mono 12 only for QuickBooks txn ids.
- **States.** Hover `--surface-hover` and a 14 checkbox fades in over the monogram. Current (drawer open on it): `--surface-selected` + 2 px `--ink-1` bar at the left edge, no weight change. Multi-select: checkboxes stay visible, a floating "3 selected · Confirm · Dismiss ▾ · ×" bar bottom-centre (level 2, pill); bulk actions never contact vendors (D8). Exception tag (Risk, Needs info) sits after the finding type, max one per row.
- **Learns from.** Mercury 01 (anchor column, amount and header on one edge, REC `mercury-01-table --cols`); Linear 02/04 (hover = fill + checkbox, floating selection bar); Attio 01 (36 grid at 14).

### Group header
- **Anatomy.** Group name 14 / 500 `--ink-1` · count 12 `--ink-3` · flexible · collapse chevron 16 `--ink-3`.
- **Sizes.** 36 high, `--surface-sunken` band full-bleed, no rules above or below (the band is the separation), text at the page edge.
- **States.** Collapsed: chevron rotates −90°; the band stays.
- **Learns from.** Linear 02 (`#f3f3f3` band with count, no rules, VT P3).

### List footer (D2-safe)
- **Anatomy.** Count ("9 findings", 14 `--ink-2`) · pager "‹ ›" (two 28 icon buttons) only when paged ("1–50 of 1,284 payments").
- **Sizes.** `--foot-row` 44, no rule above if it follows the last row's rule. Pinned to the viewport bottom when the list is shorter than the view.
- **Rules.** **No money figure.** Never "9 findings · $3,962.00". If the founder later allows money, one figure per track with its D2 name.
- **Learns from.** Mercury 02 "10 Transactions ‹ ›" (REC `mercury-02-drawer --foot-row 44px`), Stripe "1 – 13 of 13 results".

### Verdict column ("Check result")
- **Anatomy.** Header "Check result" (12 `--ink-2`). Cell: verdict word only, 14 / 400 `--ink-1`: **Holds up**, **Doubtful** (`--ink-2`) or **Can't tell** (`--caution-ink`). No chip, no glyph.
- **Unconfirmed mark.** While nobody has confirmed the finding, the word carries a 1 px dashed underline in `--ink-4`, offset 4 (§10). It disappears on Confirm.
- **States.** Computing: a 56 × 8 skeleton bar (`--surface-sunken`) in the cell, nothing else (§AI loading). Sortable, filterable like any column.
- **Rules.** Never merged into D2's Status column; never a percentage; never "—" (if no verdict, the word is "Can't tell" and the drawer says why).
- **Learns from.** Ramp 29 (fixed verdict states as a separate column, workflow only); Linear 28 (dashed while pending).

### Status glyph (D2 workflow status)
- **Anatomy.** A 12 px drawn circle (wedges are drawn shapes, not fonts) that fills as the recovery advances, then the status word in 14 `--ink-2`.
- **Glyphs.** Needs review: empty ring. Needs info: empty ring in `--caution-ink`. Ready to request: ring with a ¼ wedge. Approved: ¼ wedge. With vendor: ½. Vendor agreed: ½ with a dot. Partly returned: ¾. Returned: full `--ink-1` disc with a 1.5 px white check. Closed (nothing returned), Dismissed: ring with a slash in `--ink-4`. Stroke 1.25, all `--ink-3` unless stated. **Never green.**
- **Learns from.** Linear's status circles (glyph column as the row's state, VT P9); Attio's dot + word.

## Drawer (finding detail)

- **Anatomy, top to bottom.** Header (queue position "1 of 9" 12 `--ink-3`, ↑ ↓ 28 icon buttons left; expand and close right) · body (scrolls): eyebrow (vendor monogram 20 + "Pacific Produce Co. · Duplicate payment", 14 `--ink-2`) → amount 28 / 400 with raised cents → **verdict section** → rule → **proof comparison** → rule → Quick check (3 confirmations, pre-filled) → activity · **pinned footer**.
- **Sizes.** `--drawer-w` 400, top = band + 8, right and bottom inset 8, radius 12, `--line-float` edge, `--shadow-1`, padding 24. Header `--drawer-head` 48. Sections separated by one `--line-subtle` rule + 24. Fact grids `--fact-label` 96 at `--fact-pitch` 28, no row rules.
- **Pinned decision bar.** `--drawer-foot` 56, `--line-subtle` rule above, padding 12 / 24. Left to right: **Confirm** (primary, green pill 32, label 14 / 500, keycap "C") · Needs info (outline pill, "I") · Dismiss ▾ (text button, "D", opens a reason menu: "Not a duplicate", "Already refunded", "Vendor credit on file", "Other…"). Always on screen (§11).
- **States.** Open: `--dur-base`, 8 px x-offset + fade. Advance after a decision: content cross-fades in place (`--dur-quick`), header becomes "2 of 9", toast appears. Expand: becomes a full page, "1 of 9" carried. Risk finding (bank details changed): the verdict section is the **one bordered box**: `--risk-fill`, 1 px `--risk-line`, radius 8, padding 16; the decision for it is "Call to confirm" (outline) and "Hold payments to this vendor" is not offered (D8: the AI never changes bank details).
- **Learns from.** Mercury 02 (geometry, raised-cents amount, overlay, REC `mercury-02-drawer --drawer-w 394px; --drawer-inset 7px; --shadow-drawer`); Mercury 03 (queue header); Ramp 30 (verdict first, sticky decision); Glean 19 (reason → figures → dated proof order).

### Verdict section
- **Anatomy.** Line 1: verdict word (16 / 24, with dashed underline until confirmed) + the sentence, same line and size: "**Holds up.** INV-88213 was paid twice, $2,180.00 on Nov 6 and again on Nov 13." Then 1–3 reasons, 14 / 20 `--ink-2`, each ending in its record chip(s). Then "3 checks passed ›" (14 `--ink-3`, opens the list in place).
- **Sizes.** 8 between reasons; reasons start with a 4 px `--ink-3` dot, not a bullet glyph.
- **Can't tell.** The sentence names what is missing: "Can't tell. Check 1047's image is not in QuickBooks." The reason links to the proof step ("Add the check image").
- **Learns from.** Ramp 30/39 (heading, one sentence, findings), Linear 30 ("Why this looks like a duplicate"), Perplexity 05 (a source after each claim).

### Two-payment proof comparison (Reclaim's own; no reference has one)
Designed from §2 (no box), §5 (money set like money) and §9 (the sentence states the proof).
- **Anatomy.** Section label "Proof" (14 / 500). A grid: label column 96 + "First payment" 128 + "Second payment" 128 = 352 (the drawer's inner width; this grid is why the drawer is 400). Column heads 12 `--ink-3`. Rows at pitch 28, no rules: Paid (Nov 6 / Nov 13), Method (ACH / Check 1047), Bill (INV-88213 / INV-88213), Amount ($2,180.00 / $2,180.00), Account (Operating ••4410 / Operating ••4410), From (QuickBooks sync / QuickBooks sync). One sentence under it: "Same bill and amount, paid 7 days apart." (14 `--ink-2`).
- **The match mark.** Where both values are identical, the second column opens with a 12 px "=" in `--ink-3` in a 16 px slot; where they differ, the slot is empty. So the duplicate reads down the right column as a ladder of "=" on bill, amount and account, and the differences (date, method) stand bare. Values are 14 `--ink-1`; amounts tabular with full cents and right-aligned to the column's edge, so the two amounts sit on parallel edges.
- **States.** Hover on a value: the matching value in the other column gets `--surface-sunken` (the pair lights together). A row the AI could not read: value "Not in QuickBooks" in `--ink-4` and the verdict becomes "Can't tell".
- **Learns from.** Rillet 22 (bank vs ledger in one row with a stated difference, as a modal), Rillet 27 (difference column), Mercury 03 (label/value grid). Principles over references here.

### Evidence chip (record chip)
- **Anatomy.** The record's own name: `INV-88213`, `ACH Nov 6`, `Check 1047`, `Email from Priya, Nov 18`. No icon.
- **Sizes.** `--chip-h` 20, padding-x 6, radius `--r-tag` 4, `--neutral-fill`, 12 `--neutral-ink`, tabular. 4 px from the preceding word.
- **States.** Hover: fill `--line` and a level-2 preview card (280 wide, radius 12) with the record's key facts after 300 ms. Click opens the record in the drawer or page. Missing record: dashed `--line` outline, `--ink-4` text, no fill.
- **Learns from.** Perplexity 05 inline pills (REC `perplexity-05-answer --r-cite 4px; --lh-cite 20px`), Ramp 30 evidence chips, Mercury 25 entity chips.

### Timeline (activity)
- **Anatomy.** A 1 px `--line-subtle` vertical rule at x 4; per event a 9 px dot on the rule (hollow `--ink-4` for past, filled `--ink-1` for the latest); actor + verb 14 (actor `--ink-1`, verb `--ink-2`); time 12 `--ink-3` right-aligned; optional quoted line 14 `--ink-2` under it.
- **Sizes.** Text starts at 20; 16 between events; no row rules; grouped by period with a 12 `--ink-3` label ("This week").
- **Rules.** AI is an actor in words: "Suggested by Reclaim · confirmed by Dana". No glyph.
- **Learns from.** Stripe 10 (dot timeline on a rule), Attio 11 (grouped by period), Mercury 02 (two-step timeline in the drawer).

## Feedback states

### Toast with undo
- **Anatomy.** Message 14 `--ink-1` naming the object ("Pacific Produce Co. confirmed") · Undo (outline pill 24, 12 / 500) · close × (icon 16).
- **Sizes.** `--toast-h` 44, white, `--line-float`, radius 12, `--shadow-2`, padding 12 / 16, bottom-left of the main area, 24 from the gutter and the bottom (never over the drawer's footer).
- **States.** Reversible: `--toast-time` 7 s, paused on hover. **Send delay** (D11): "Sending to Harbor Dairy Co. in 30 s" with a 2 px `--ink-3` progress line along the bottom edge, persists until sent, then "Sent from dana@copperkettle.cafe · View". Night approval: "Approved · sends 9:00 AM Mon · Undo" with an `--info` tag.
- **Learns from.** Linear 14 (white card, Undo as a bordered button, ×). Not the dark library pill, not green text (V2C Findings 9).

### Empty
- **Anatomy.** The frame stays (title, tabs, headers). In the list area: one sentence 14 `--ink-2` ("No findings to review. The next check runs after QuickBooks syncs at 6:00 AM tomorrow.") and at most one button.
- **Rules.** No illustration, no ghost rows for AI features (D6). Filtered-empty says how much is hidden: "No findings match. 9 are hidden by filters · Clear filters".
- **Learns from.** Airwallex 20 ("You're up to date"), Attio 16, INT §2.

### Loading
- **Anatomy.** Frame and headers render at once; skeleton bars (`--surface-sunken`, radius 4, 8 high, widths from the column) only in cells. A 2 px `--ink-3` progress line under the toolbar for sync. AI verdicts still computing: a skeleton in the verdict cell only.
- **Learns from.** Mercury 15 (skeleton in data cells only), Mercury 47 ("Composing…" in the slot), Rillet 16 (placeholder in the exact slot).

### AI failure
- **Anatomy.** In the slot the output would fill: one sentence that says what failed and what still works, in 14 `--ink-2`, then "Try again" (text button). No red box, no apology paragraph.
- **Variants.** *Could not check*: inside the verdict ("Can't tell. One payment record is missing.") and route to proof. *Service down*: "Check results are paused. Findings still work; results return when the checks run again." with an `--info` tag "Paused". *No answer* (Ask): "Nothing in your payments answers this. Payments cover Jan 1 – Nov 27, 2026." *Plan* (D6): "Ask Reclaim is on paid plans. Your findings and checks still run." + "See plans". No blurred preview.
- **Learns from.** Ramp 39 (names the unloadable contract inside the verdict), Stripe 25 (plain no-data answer), Claude 13 (retry in the thread), supplementary 12–15.

## AI layer

### Docked Ask Reclaim panel
- **Anatomy.** Header on the band (48): title 14 / 500 ("Ask Reclaim"), new-thread and close icon buttons; rule continues the band's line · thread (scrolls) · follow-ups · composer.
- **Sizes.** `--panel-w` 360, full height under the band, left edge `--line-float` + `--shadow-1`, padding 16. Answer prose 14 / 22 `--ink-1` (the panel is narrow; 16 is for the page). Composer: 32 min height input on `--surface-sunken`, radius 8, scope chip above it ("About: Pacific Produce Co. ×", neutral chip), send is an ink icon button (not green: sending a question is not the page's primary action).
- **States.** Opening reflows main (`--dur-base`). Working: "Reading 1,284 payments…" 12 `--ink-3` in the answer's slot; Esc stops. Answer that proposes a change: the proposal sits in the thread as dashed chips or a draft, with **one** green action under it ("Apply filter", "Use this draft"); applying writes into the page and the panel says what changed.
- **Fixed line** at the panel foot, 12 `--ink-3`: "Reclaim prepares; you send. It never dismisses findings, marks money returned or changes bank details." (one disclaimer per surface).
- **Learns from.** Attio 27 (REC `attio-27-ask-panel --panel-w 360px`, header on the page datum, produced object as a card, Publish in the page), Notion 15 (scope chips), Stripe 25 ("AI may make mistakes" line).

### Inline AI answer with sources
- **Anatomy.** The verdict first as a 16 / 24 sentence; then 1–3 sentences of support; every factual sentence ends in its record chip(s); a table if the answer is a list (dense 36 rows, table rules); a closing line "Sources: 4 payments, 2 bills ›" (12 `--ink-3`); actions row (copy, "Open as findings", "Filter Payments to these") as text buttons.
- **Sizes.** In the AI workspace: column `--w-ai` 720, prose `--w-prose` 640 at 16 / 26; 16 between blocks, 8 inside a topic. The question is the page title (28). "Checked 1,284 payments · 61 vendors ›" collapses the work above the answer.
- **Rules.** No bubble, no avatar, no bold lead-ins. D2 figures named exactly; never two kinds of money added.
- **Learns from.** Perplexity 05 (REC `perplexity-05-answer --answer-w 710px; --composer-w 720px`, pills after claims), Linear 38 (collapsed "Worked for 17 seconds"), Mercury 43 (grounding line).

### AI draft (email) with Send
- **Anatomy.** A bordered object (it really is one: the email that will leave Reclaim): header rows From / To / Subject (label 12 `--ink-3` 64 wide, value 14), body 16 / 26 `--ink-1` max 640, attachments as record chips, then the action row: **Send** (green pill 32) · Edit (outline) · Discard (text). Above the card, one line 12 `--ink-3`: "Drafted by Reclaim · not sent".
- **Sizes.** Width `--w-main` 720 or the panel width, `--line` border, radius 12, padding 16 / 24, rows at 28. A 1 px dashed `--ink-4` rule along the inside left edge marks "not yet confirmed" (§10); it disappears when Dana edits or sends.
- **States.** Send → send-delay toast (30 s, Undo). Outside business hours: Send becomes "Schedule for 9:00 AM" (D11). Edited: the dashed rule and "Drafted by Reclaim" line go; activity records "Drafted by Reclaim · edited and sent by Dana".
- **Learns from.** Glean 10 and Attio 19 (outgoing message in full, Send the only fill), Ramp 54 (claim email wording, figures in plain sentences), Attio 39 (business-hours window).

## Approval phone page (Marco, D10)
- **Anatomy, top to bottom.** No app chrome. Brand mark 20 + "Copper Kettle Café" 12 `--ink-3` · "Ready to request" (14 `--ink-2`, D2 name) · amount `--fs-title` 28 with raised cents · "Harbor Dairy Co. · HD-20931" 16 · verdict (16: "Holds up. HD-20931 was paid on Nov 3 and again on Nov 10.") · two reasons with chips (`ACH Nov 3`, `Check 1044 · Nov 10`) · "Quick check by Dana" with the Returned-style check glyph · the email as the draft object (From dana@copperkettle.cafe, To, Subject, body) · pinned footer.
- **Sizes.** Width 390, padding 24 (the gutter unit). Footer pinned: "Approve and send" full-width green pill `--control-lg` 44; under it "Reject ▾" full-width outline pill 44 with reasons ("Needs more proof", "Don't contact this vendor", "Other…"); then "Sends from dana@copperkettle.cafe · 30 seconds to undo" 12 `--ink-3`. Footer padding 12 / 24, `--line-subtle` rule above, white.
- **States.** After approve: "Approved. Sending in 30 s · Undo" in place of the buttons. Night: "Approved · sends 9:00 AM Mon". Already decided by someone else: one sentence and no buttons.
- **Learns from.** Ramp 39 (REC `ramp-39-approval --footer-h 62px`: verdict above a fixed decision bar), Airwallex 22 (phone: pinned full-width Approve over Reject ▾), Mercury 51 (one amount with raised cents).

## Vendor profile header
- **Anatomy.** Monogram 32 (radius 8) · name `--fs-entity` 40 · sub-line 14 `--ink-3` ("Supplier since 2023 · 44 bills · 45 payments") · actions right on the name's centre line (outline "Open in QuickBooks", no green unless an action is pending) · facts row: "Paid this year" label 12 `--ink-2` over `$95,342.50` at 20 with raised cents; "Average bill" `$2,012.33`; "Discount taken" "4 of the last 10 bills". Each fact stands alone: separated by 48, no dividers, no cards, never summed.
- **Tabs.** Overview · Payments 45 · Bills 44 · Findings 2 · Recoveries 1 · Contacts.
- **Learns from.** Attio 34 (prev/next "1 of 20", tab counts), Ramp 06 (vendor page structure, workflow), Mercury 01 strip (labelled figures at 20 / 400, REC `mercury-01-table --fs-fig 20px`).

## Leak-focused chart (D12)
- **Anatomy.** Above: the figure and its comparison in words ("Average bill $2,012.33, up 18% since June"). Chart: monthly bars Jan–Nov, `--chart-bar` for history, `--chart-bar-recent` for the last 3 months, only the flagged part of a month marked, as a stacked segment in `--risk-fill` outlined 1 px in `--chart-flag` (Sierra November: $12,840.00 grey + the $9,950.00 bill outlined), with its value labelled in risk ink ("$22,790.00 · includes a $9,950.00 bill flagged Nov 21"); 3 horizontal gridlines `--chart-grid`; month labels 12 `--ink-3`; no y-axis line; values on hover. Beside it (not over it): the **reading**, 14 / 22, each sentence ending in chips and one "Review" text action; a dashed left rule until Dana reviews it.
- **Sizes.** Chart about 450 × 200 in the 720 main column; the reading column 240 to its right at 32 gap (or below at narrow widths). Bars share the width with 10 gaps, radius 2 top only.
- **Rules.** No green, no gradient, no black bar, no legend for a single series, no second series that would invite a sum.
- **Learns from.** Mercury 25 (reading beside the chart, REC `mercury-25-insights --reading-col 422px`; its toolbar widths are not used), Mercury 21 (figure + comparison in words), Attio 21 (one-colour bars).

## Settings row
- **Anatomy.** Title 14 / 400 `--ink-1` · description 12 `--ink-3` under it · control or value + chevron on the right.
- **Sizes.** Rows padding 14 / 16, min 64 (two-line); a group is a bordered object: `--line` 1 px, radius 12, white, rows separated by a `--line-subtle` rule inset 16 both sides. Column `--w-settings` 640 on the page edge (left-aligned at the gutter), not centred: it lines up with the title, tabs and content of every other page, so the left edge does not jump when moving between pages. Section heading 16 / 500 + optional explanation 14 `--ink-3`; 16 to the group, 48 between sections.
- **Toggle.** 32 × 18 track, on = `--ink-1` (not green), off = `--line`.
- **"Can only be made stricter" (D5).** A segmented control of the tiers (Quick check · Standard · Full) where the tiers **below the company's floor are drawn but disabled** (`--ink-4`, no hover) with a 12 `--ink-3` description under the title: "Your default is Standard. Companies can only make checks stricter." The current choice is the filled segment (`--surface-nav-active`, 500). Moving up is allowed; moving below the floor is impossible, not warned.
- **Fixed rows (D8).** In AI & automation, rows such as "Contact vendors", "Dismiss findings", "Mark money returned", "Change bank details": value "Always a person" in `--ink-2`, no chevron, no control.
- **Learns from.** Linear 36 (REC `linear-36-settings --col-w 640px; --srow-pad 14px; --r-group 10px`, row grammar, danger zone as text buttons), Linear 32 (Show vs Auto-apply per AI behaviour), Mercury 38 (rule as a sentence).
