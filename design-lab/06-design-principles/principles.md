# Reclaim V3 principles

Phase 6a, 2026-12-03. Twelve rules for every Reclaim V3 screen. Each one has a plain statement, the evidence behind it, what it rules out (named V1 and V2 mistakes), and how it shows on the three surfaces that matter most: **Findings** (the list), the **drawer** (one finding), and **Ask Reclaim** (the docked panel and the AI workspace).

Values are tokens from `tokens.css` (rationale in `tokens.md`); components are in `components.md`. Evidence abbreviations: **VT** `02-design-studies/visual-taste.md` (P1–P13, conflicts C1–C21, D-1–D-5), **V2C** `02-design-studies/v2-critique.md`, **AI** `02-design-studies/ai-layer.md`, **INT** `interaction-design.md`, **REC** `04-coded-recreations/<id>/` token blocks and notes, **REF** `03-targeted-references/NN-*.md`. M: = measured, E: = estimate, as in `AGENT-BRIEF.md`.

The user's direction for V3 is the frame: Reclaim's own brand; AI as a native layer, not a chatbot; no cards, nested containers, badges, gradients, KPI grids or predictable SaaS layouts; Mercury, Linear and Attio lead, Ramp is for workflow only; green on buttons only, never for status.

---

## 1. Rank by size and place, never by weight or by boxes

**Statement.** The page title is the largest text and sits top-left. Everything else is ranked by size and position. Weight 400 is the default for all content, including every money figure. 500 is kept for the selected nav item, buttons, section labels and tags. There are six sizes and no others: 12, 14, 16, 20, 28, 40.

**Evidence.** Mercury sets title, balance and cells in one weight (VT P1, darkness 0.333 vs 0.327). Linear: one size jump on the object, 13 → 23 (REC `linear-19-project` `--fs-title 23`). Attio: 14 / 400 everywhere, 500 for column headers (REC `attio-27-ask-panel` `--t-body 400 14px/20px`). Ramp 39: a 40 / 400 title over a flat 14 px world (REC `ramp-39-approval` `--t-title 400 40px/50px`). V2: 500 declared 64 times across 12 sizes 1 px apart (VT P1, P2).

**Rules out.** V1's "so much text in boxes": hierarchy made by putting text in containers. V2's 500 as default emphasis, the selected row turning 500 and reflowing, sizes 1 px apart (14 company name over 13 nav), no page title on Findings or Home (V2C Findings 4, Home 3), and the drawer header stacking three emphasised sizes (V2C Approval 3).

**On Findings.** "Findings" at 28 / 400 top-left; rows 14 / 400; column headers 12 / 400 `--ink-2`. **In the drawer.** The amount is the one 28 px figure; the verdict line is 16; facts are 14. **In Ask Reclaim.** The question is the page title in the workspace (28); answers are 16 / 26 prose; the panel title is 14 / 500.

## 2. Separate by surface and space; draw a line only at a real edge; never put a box around a group

**Statement.** The sidebar is a faint step from the canvas. Groups are made by space (8 inside, 24 between, 48 between sections). A rule appears only between rows of clickable records and between drawer sections. Nothing is wrapped in a card. Nothing is nested in a second container. The only bordered objects are things that really are objects: an input, a draft email, a menu, the drawer, the one risk box.

**Evidence.** References separate surfaces with 1.5–3.5% steps confirmed by ~1.10 hairlines (VT P3; Mercury sidebar `#fbfcfe` + `#ececef` rule, REC `mercury-02-drawer`; Attio `#fbfbfb` / `#ededed`, REC `attio-27-ask-panel`). Linear has no row rules at all (VT P3, M: empty-strip test). Mercury's drawer has two rules only, between sections (REC `mercury-02-drawer` notes, "two full-width section rules"). Linear 36 settings uses bordered groups only because a settings group is one object (REC `linear-36-settings` `--r-group 10`).

**Rules out.** V1's grey boxes around every block. V2's sidebar the same white as the canvas with one 1.18 line doing all the work (V2C Home 7), every fact row, activity entry and Returns line hairlined (V2C Recovery 7), and the stat-card strip (V2C Home 1). Also the "predictable SaaS" layouts the user named: KPI card grids, cards inside cards, a card per insight.

**On Findings.** No table card, no zebra, rules `--line-subtle` full-bleed from the sidebar edge. **In the drawer.** One rule under the verdict section, one above the footer; the fact grid has no rules (label column 96, pitch 28). **In Ask Reclaim.** The panel is separated from the page by one rule; the answer has no bubble; the produced draft is the only bordered thing in it.

## 3. Normal is silent; only an exception earns structure

**Statement.** A row that needs nothing shows nothing. Workflow state is a small drawn glyph and a word, in grey. A passive fact ("Unusual amount") is coloured *words*. A state the person must act on gets a pale tinted tag (at most one per row). The single most dangerous state, **bank details changed**, gets the strongest line on the page: the one bordered, tinted box. No status is ever green.

**Evidence.** Mercury shows one pink "Failed" tag and nothing on successful rows (VT P10, REC `mercury-01-table` `--pink #b04a73` / `--pink-line #ecdfe4`). Linear's status is a glyph column, not a badge (VT P9). Ramp's fraud verdict is the one tinted, bordered box on its page (VT P10, COL §5). Airwallex, a badge on every row, is the counter-example (VT P10). The user: "green only on buttons, never for status".

**Rules out.** V2's red warning triangles on three different finding types in borrowed Material red (V2C Findings 8), the unlabelled dot-meter for proof (V2C Findings 7), and V1's black "AI" badges.

**On Findings.** Status column: glyph + word in `--ink-2`; a "Risk" tag only on Golden State; no other tags. **In the drawer.** The Golden State drawer opens with the bordered risk box; every other drawer has none. **In Ask Reclaim.** Answers never badge rows they list; a risk row in an answer table keeps the same single tag.

## 4. Green is the button

**Statement.** `#00fd74` appears as a fill on the one primary action in view and on the brand mark. Nowhere else: not on status, not on text, not on links, not in charts, not as a toast action, not as a hover. Text on green is the green-black `--on-accent`. Every other button is ink outline or text.

**Evidence.** Median accent share on reference screens is 0.05–0.27% (VT P5, COL §7.6). One filled button per view in Mercury, Attio and Ramp (VT P5, CMP §6). `#00fd74` is 1.37:1 on white, so it can only be a fill (VT P5); on it, `#08130c` gives 13.8:1 (computed). D9 and the user's V3 note.

**Rules out.** V2's green Undo text on a black toast, the brightest pixel on the Findings page and a link, not a button (V2C Findings 9); green used for both "start" and "approve" and the logo; any green status chip or progress fill.

**On Findings.** No green in the list; the drawer's Confirm is the only green. With no drawer open, "Import payments" in the title row is the primary. **In the drawer.** Confirm (C) in the pinned footer. **In Ask Reclaim.** No green until the answer proposes something a person can apply; then the single "Apply filter" or "Send" is green.

## 5. Money is set like money, and different kinds of money never line up to be added

**Statement.** Every amount is tabular, right-aligned to its header, with a true minus. Tables and proof keep full-size cents in the same ink (a bookkeeper matches `$2,180.00` against a bank line character by character). Figures at 20 px and above take raised cents at 0.7 em. Each of D2's eight money figures is shown alone with its exact D2 name, never in a row of matching big numbers, never with a total.

**Evidence.** Mercury: one right edge for amount and header, raised cents 73% top-aligned (REC `mercury-01-table` `--cents .73em; --cents-raise .36em`, "amount right edge 1012 = header right edge"). Stripe: tabular amounts with one right edge (VT P9). D2 forbids addition; the review found the V2 footer figure $3,962.00 included Bayview, a row not in the list (VT D-2).

**Rules out.** V2 Home's four 26 / 500 stat cards with full cents that "look like a sum waiting to happen" (V2C Home 1), V2 Recovery's money strip with a sentence jammed into it (V2C Recovery 2), and the "9 findings · $3,962.00 flagged" footer (V2C Findings 10). KPI grids generally.

**On Findings.** Amount column 14 / 400 tabular, full cents; the footer says "9 findings", no money. **In the drawer.** `$2,180.00` at 28 / 400 with raised cents; the two-payment proof keeps full cents and aligns both columns to one edge. **In Ask Reclaim.** Answers name each D2 figure by its D2 name and never add two kinds; a table in an answer follows the table rules.

## 6. The window is one object with a top, a width and an end

**Statement.** One 48 px band runs across sidebar and main with one hairline. The page title, tabs, toolbar and the first column's content share one left edge, 24 px in from the sidebar. Gutters are equal. Each page type has a chosen width: lists fluid, Home 960, detail 720 + 48 + 280, settings 640, AI workspace 720. Every list ends in a footer that says it is complete.

**Evidence.** Attio's 48 bar with one rule across all columns (REC `attio-27-ask-panel` `--bar-h 48px`, "M: 48.0"); Mercury's band hairline across both columns (REC `mercury-02-drawer` `--band 64`, "one hairline y 80–81 across sidebar and main"); Mercury gutter 24 and shared x for title, chips, strip and checkbox (REC `mercury-01-table` `--gutter 24`). Mercury Home column 969 (REC `mercury-24-home-shell` `--column 969`), Linear settings column 640 (REC `linear-36-settings` `--col-w 640`), Perplexity composer 720 (REC `perplexity-05-answer` `--composer-w 720`). Lists end: Mercury "10 Transactions ‹ ›" (REC `mercury-02-drawer` `--foot-row 44`).

**Rules out.** V2's missing top band and the 3 px miss between the company row and search (V2C Home 3), the 11 px near-miss between head and table (V2C Findings 4), Home rows stretched to 1139 px with a 248 px hole inside each row (V2C Home 2), pages ending at 54–70% height with no floor (V2C Home 8, Findings 10).

**On Findings.** Title, tabs, toolbar and the monogram column on x = 24; footer "9 findings". **In the drawer.** It starts under the band, so the band's hairline still crosses the window. **In Ask Reclaim.** The panel's header sits on the band (48) and its rule continues the band's line.

## 7. Row height comes from what the row holds, and repeats exactly

**Statement.** 36 for the dense Payments ledger, 44 for a one-line row with a 20 px monogram, 48 for a row carrying a 32 px button, 56 for two lines. A table never mixes pitches.

**Evidence.** Attio grid 36 at 14 px text (VT C16, Attio 01 at 1.2698), Linear and Stripe 44 (VT C16; Stripe 09 rows 55.9 img = 44.0, `SCALES.md`), Mercury 50 because it carries 40 px selects (REC `mercury-01-table` `--row 50; --select-h 40`), Linear inbox 57 for two lines (VT C16). Each repeats within 1 image px over 10–13 rows (VT P8).

**Rules out.** V2's 44 px Findings row with nothing in it to justify the height (V2C Findings 3), its 31 px nav pitch that fell out of padding (V2C Home, "also measured").

**On Findings.** 44. **In the drawer.** Fact grid pitch 28. **In Ask Reclaim.** Answer tables use 36 (they are evidence ledgers), follow-up suggestions 32.

## 8. AI output takes the shape of the thing it produces

**Statement.** The AI never gets a surface of its own on a work page. A verdict is a column in the table and the first section of the drawer. A reading of a chart is a paragraph beside the chart. A follow-up is a draft email in the recovery's activity. An answer about a page goes into a docked panel that leaves the page visible, or straight into the page (a filter, a draft). The AI workspace is the one place where the answer is the page, and it is set as a document, not a chat.

**Evidence.** Ramp's suggested action as a column and its verdict titled "Review recommended" with no AI mark (AI §2, §3; REF 03 Ramp 29). Mercury Insights writes the reading beside the chart, permanently (REC `mercury-25-insights` `--reading-col 422`, "trend column beside the chart"). Attio's docked panel, 360 wide, with the produced workflow as a card and the change landing in the page as "Publish changes" (REC `attio-27-ask-panel` `--panel-w 360`). Perplexity: the answer as plain document typography in a 720 column (REC `perplexity-05-answer`).

**Rules out.** V1: "AI feels slapped on", black AI badges, grey AI boxes. V2: the star stamped in four sizes on five kinds of element (V2C root cause 4), the "Reclaim's read" free-text column (V2C Findings 1), the ⌘K answer floating over the chart it explained with a ≥70 px shadow (V2C Vendor 1), the same reading shown twice in two styles (V2C Vendor 3), drafts hidden behind a "✦ Draft" button (V2C Recovery 1). Chatbot shapes: bubbles, avatars, a sparkle on the entry point.

**On Findings.** A "Check result" column. Natural-language filtering lives inside the ordinary Filters menu and becomes ordinary chips (REF 11, Mercury 53). **In the drawer.** Verdict section first. **In Ask Reclaim.** A docked 360 panel on the band line, scoped by a chip ("About: Pacific Produce Co."); answers land as page changes the person applies.

## 9. A verdict is a word, one sentence and its sources; never a percentage

**Statement.** Every check result has the same shape: a **verdict word** from a short fixed vocabulary per check, **one sentence** that names the vendor and the money, and **1–3 reasons, each ending in a record chip** (`INV-88213`, `ACH Nov 6`, `Check 1047`). Sources are always shown; a claim without a record is not shown. Certainty lives in the word ("Holds up", "Doubtful", "Can't tell"), never in a number. When the AI cannot check something it says what is missing, inside the verdict, and points to the proof step. Long reasoning collapses to "3 checks passed ›". One quiet disclaimer per surface.

**Evidence.** Ramp 30/39: verdict heading, one sentence, findings with evidence chips (REF 04; REC `ramp-39-approval` notes, "Recommendation … Findings as bullets"). Perplexity: a source pill after each claim (REC `perplexity-05-answer` `--text-cite 10px`, `--r-cite 4px`). No reference shows a confidence percentage; Rillet's "High confidence" is the weakest element in its drawer (AI §4). Ramp 39 names the contract it could not load inside the verdict (AI §8). D7.

**Rules out.** V2's verdicts as free text ("Clear", "Call to confirm", "Bulk order, likely fine") with "—" on 2 of 9 rows (V2C Findings 1); the drawer verdict as one small line with a grey "Why" link (V2C Findings 2); sources as underlined grey words (V2C Vendor 4); any "AI confidence 92%".

**On Findings.** The column holds the word only, sortable and filterable. **In the drawer.** Word + sentence at 16, reasons at 14 with record chips, "3 checks passed ›". **In Ask Reclaim.** Every sentence that states a fact ends in its record chip; a "Sources" line closes each answer.

## 10. Machine output is marked until a person confirms it

**Statement.** One device, one meaning: a **1 px dashed line** under an AI-filled word or value, or beside an AI-written block (a draft, a reading). It means "not yet confirmed by a person". It disappears the moment someone confirms, edits or sends. After that, provenance lives in words in the activity log: "Suggested by Reclaim · confirmed by Dana". No glyph on buttons, inputs, headers, columns or the Ask Reclaim entry point, which is named in words.

**Evidence.** Linear's suggestions are dashed while pending and solid with ✓ when accepted (VT P11, REF 04 Linear 28). Mercury's ✦ sits only inside an AI-filled value and clears with × (VT P11, REC `mercury-02-drawer` notes, "AI sparkle on Google.pdf"). Rillet and Ramp record AI as an ordinary actor in activity (V2C Recovery 4). AI rule 2 and 12.

**Rules out.** V2's star that never goes away and so cannot mean "unchecked" (V2C Findings 1, Home 6), "✦ drafted by Reclaim" credits (V2C Recovery 4), V1's black "AI" badge. A filled sparkle is a cliché and is not used anywhere.

**On Findings.** "Holds up" carries a dashed underline until Dana confirms the finding. **In the drawer.** The verdict word is dashed; the Confirm click removes it and writes the activity line. **In Ask Reclaim.** A proposed filter appears as dashed chips until applied; a produced draft has the dashed rule at its left until sent.

## 11. The decision sits next to the verdict and never scrolls away

**Statement.** Every drawer, review page and phone approval has a pinned footer holding the one primary decision with its key hint, directly after the verdict. Triage confirms with **undo after**, not a dialog before, and the drawer advances in place. Confirmation strength matches irreversibility: undo for triage, a full review of the outgoing email for anything that leaves Reclaim, and a send delay with undo after that.

**Evidence.** Ramp 39: recommendation, then a fixed footer with Approve ⌘↵ (REC `ramp-39-approval` `--footer-h 62`, "the only positioned element is the fixed decision footer"). Mercury's drawer pins its composer (REC `mercury-02-drawer` `--composer-h 139`). Linear's Undo is a real button in a white toast (INT §5). V2's buttons followed the content via `margin-top:auto` and were visible only while content was short (V2C Findings 6, Approval 4, corrected in `review-phase2.md` §2.1).

**Rules out.** V2's unpinned decisions, the Quick check sitting between verdict and decision (V2C Findings 2), Reject and Comment as equal twins with no reason (V2C Approval 5), the library toast in document flow (V2C Findings 9).

**On Findings.** Confirm / Dismiss advance to the next row; the toast "Pacific Produce Co. confirmed · Undo" sits bottom-left of the list. **In the drawer.** Footer 56: Confirm (C) green, Needs info (I), Dismiss ▾ (D) with reasons. **In Ask Reclaim.** When an answer proposes an action, the action button sits directly under the proposal, not at the end of the thread.

## 12. AI prepares, people send

**Statement.** The AI may draft, propose, filter and explain. Anything that contacts a vendor or changes a money figure is a person's click on the page, never the AI's. The outgoing email is always shown in full (From, To, Subject, body, attachments) before Send, and Send is the single primary. The AI never dismisses findings, marks money returned, changes bank details or emails someone new; where Ask Reclaim acts, that list is visible as fixed rows in AI & automation settings, and auto-apply cannot be switched on for them.

**Evidence.** D8, D11. Glean 10 and Attio 19: the outgoing message shown in full with Send as the only fill (V2C Recovery 1; REF 05 Attio 19 "You can review and edit it before sending"). Attio 27: the AI's change waits in the page for a person to publish it (REF 11). Mercury 43: "Answers are grounded in your Mercury data, and actions require your approval" (REF 12). Linear 32: per-suggestion "Show" vs "Auto-apply" (REF 13). VT D-5.

**Rules out.** V2's "✦ Draft" button that produced off-screen text (V2C Recovery 1), the approval email laid out as page text with no From line (V2C Approval 2), any AI-initiated send, any blurred or fake AI preview on Free (D6).

**On Findings.** Bulk actions never contact vendors. **In the drawer.** Confirm records a finding; contacting the vendor is a later, separate step with its own review. **In Ask Reclaim.** "Draft the request to Harbor Dairy" produces the email as a draft object with Send · Edit · Discard; sending shows the 30-second undo toast and sends from dana@copperkettle.cafe.

---

## Not covered here

- Dark mode values are in `tokens.css`, but no dark screen has been rendered or checked.
- Motion values are chosen, not measured; the library has no motion captures (INT §12).
- Three founder questions stay open (`tokens.md`, "Founder questions"); the defaults above are reversible.
