# The AI layer: how the best products make AI feel native

Phase 2 study. Scope: where AI output sits relative to the work, how it is marked, how verdicts are worded, how sources are shown, how AI proposals become human actions, how a full AI workspace is composed, and what happens when the AI fails. Each pattern is mapped to Reclaim decisions **D7** (AI built into pages first, plain verdicts with reasons, no confidence percentages, always with sources) and **D8** (AI prepares, people send), and to the Reclaim experiences: contextual AI assistant, full AI investigation workspace, AI in Findings / Recoveries / Insights.

Notation follows `AGENT-BRIEF.md`: **M:** measured from pixels (method stated), **E:** estimate. Raw numbers and the scripts that produced them are in `evidence/ai/measurements.txt` and `evidence/ai/scripts/`. Side-by-side crops are in `evidence/ai/`.

> **Scale correction (Phase 3, 2026-12-03).** The Mobbin screens measured here (Attio, Notion, Stripe, Mercury, Perplexity, Claude) are **1.2698 image px per CSS px (1512 viewport), not 1.333** (`01-reference-library/SCALES.md`). Their CSS values are corrected inline as **"new (was old)"** (×1.05, or the recreation's token: Attio 27 panel 360, header 48, body 14; Perplexity 05 composer 720). Percentages and cap-height ratios are unchanged. Ramp, Rillet, Glean and Linear docs values are unchanged.

**Scale (settled in the corrections pass).** Ramp's 2560 px video frames (`ayjnY1g6XLo`: 26–31) are **1.73x**, not the indexed 2x: the same strings and rows measured in Ramp 06 (a 2.00x docs PNG), Ramp 01 (1.80x) and the frames give one consistent scale, and the two-line bill row comes out at 64 CSS in all three (`evidence/corrections/ramp-scale-calibration.png`). The earlier 1.6–1.7x estimate from the 17 img px body cap was close. Ramp 39 is 1.60x. Rillet frames remain E: 1x.

---

## 1. The single most important finding

**In the products that feel native, the AI's output is a property of the work object, not a message from a separate speaker.** It occupies a slot the object already has (a field value, a status, a section of the record, a row of the queue) and it ends in the same buttons a person would press anyway (Approve, Reject, Mark as duplicate, Accept, Send). The AI never gets its own chrome on the work surface: no avatar, no chat bubble, no colored "AI" panel. The mark that says "a machine wrote this" is one small, consistent device (a glyph, a dashed outline, a lavender chip), and it **disappears or changes the moment a person accepts the output**.

Where products slip (Stripe's Assistant answer in a grey bubble, Mercury's floating chat on Home, V2's ⌘K dropdown on the vendor page), the AI is a visitor talking *about* the page from on top of it.

---

## 2. Where AI output sits relative to the work object

| Position | Reference (file) | What it does | Why it works | Reclaim use |
|---|---|---|---|---|
| **Inside a field value** | Ramp `33` Smart OCR line-item coding; Ramp `04` bill draft; Mercury `01` category chip | The AI fills the field; the value is marked (Ramp: blue text + dotted glyph; Mercury: ✦ glyph + × to clear) and becomes ordinary text when the person edits or confirms | The AI's output is the exact thing the person would have typed. No reading, just checking. Removing the mark would hide provenance; removing the inline fill would push it into a side note the person must copy over | Pre-filled proof facts (D5: "known facts are pre-filled"): vendor contact, invoice numbers, payment dates in the Request draft |
| **Status / verdict column in the table** | Ramp `29` "Suggested action" (Review recommended / Ready to approve); Ramp `38` Accounting Agent chips; Rillet `14` Status "AI Draft" vs "Draft" vs "Needs attention" | A short verdict phrase per row, in the same chip grammar as other statuses | The verdict is sortable, filterable and scannable at queue speed; it uses the status vocabulary, so it reads as part of the record | Findings table. But see §9: the column alone is not what makes it native |
| **Sub-row under the row** | Ramp `27` "Higher risk of fraud based on multiple signals" in red under the bill row | A one-line warning attached beneath the specific row | Reserved for exceptions; it interrupts the scan only where it must | Risk-track findings (bank details changed) |
| **Verdict block at the top of the record** | Ramp `30` "Review recommended", `28` "Higher risk of fraud", `35` "Approval recommended", `39` "Recommendation"; Rillet `15` Flux Explanation | Title-case verdict as a heading, one summary sentence with the numbers, 1–3 reasons with evidence chips, "N checks passed", thumbs | It is the first section of the record, above the facts it summarises, and the Approve/Reject footer is directly below. It answers "what should I do and why" in the place the person already looks | **Finding detail drawer**: the strongest single model |
| **Inline strip on the object** | Linear `28`–`30` Triage Intelligence strip ("Suggestions / Duplicate of / Related to") | A labelled key/value strip above the issue body; each suggestion is a chip; accepted ones show ✓, pending ones have a dashed outline | Suggestions look exactly like the properties they would set; acceptance is a state change on the chip | Duplicate-payment finding: "Duplicate of: payment Nov 6, check 1031" as a chip |
| **Inline card inside the work surface** | Cursor `14` Bugbot issue card inserted between diff lines 325 and 326 | Bold one-line verdict, plain reason citing line numbers, Fix in Chat / Dismiss, thumbs; "Issue 1/1" pager in the toolbar | The finding sits *at the evidence*. You read the claim with the lines it cites directly above and below | A finding shown inside the vendor's payment history, between the two duplicate payments |
| **Generated sentence beside a chart** | Mercury `25` Insights: three trend sentences left of the cash-flow chart, entity chips inline, one footer disclaimer | AI writes the reading of the chart, not a separate "AI insights" card | The words and the chart answer the same question side by side; no AI label on each sentence | **Insights** and the vendor profile's "Worth a look" |
| **Docked side panel beside the work** (measured in §2a) | Attio `27` Ask Attio beside the workflow canvas; Ramp `40` Policy chat beside the policy document; Glean `03`; Stripe `25` | Conversation in a right panel; the work stays visible and changes as the AI acts; the person publishes | The panel is scoped to the object on screen and its output lands *in* the object (Attio: "This workflow has unpublished changes · Publish changes") | **Contextual AI assistant (Ask Reclaim panel)** on a Finding, Recovery or Vendor |
| **Command bar hand-off** | Mercury `41` search palette with a "Command" button inside the input; Linear `06`/`08` and Mercury `13` "AI Filter" as the first filter entry | AI is one mode of an existing control, not a new control | Users reach AI through the gesture they already use (⌘K, Filter) | "Search or ask" bar, Filter → "Describe a filter" |
| **Full workspace** | Mercury `42`/`43` Command page; Rillet `11`–`13` Aura AI; Linear `11`–`13` Ask Linear; Claude, Perplexity | A page whose only job is the conversation; answers rendered as documents, plans and tables | Long investigations need room, history and artifacts | **Full AI investigation workspace** |

**Rule of thumb from the set:** the narrower the AI's job, the closer it sits to the object. Field fill → in the field. Verdict on one item → top of that item. Question about this page → side panel. Question across the company → its own page. No reference puts a single-item verdict in a floating overlay.

---

## 2a. The docked AI side panel, measured

Added in the Phase 2 corrections pass (review §5.1 and §9 item 8). The Contextual AI assistant is a panel docked beside the work. Measured on the Mobbin captures with `evidence/corrections/scripts/ai_panel_measure.py` at an assumed 1.333 img px per CSS px, corrected below to the calibrated 1.2698; Ramp 40 and Glean 03 are docs crops with no full window, so they give proportions only. Evidence: `evidence/ai/docked-panels.png`.

| | Attio `27` | Notion `16` (and `15`) | Stripe `25` | Mercury `18` (floating) | Ramp `40` | Glean `03` |
|---|---|---|---|---|---|---|
| Width | M: **360** (23.8% of the 1512 viewport; recreation 27; was 343 at an assumed 1.333) | M: **360** (23.8%; was 343) | M: **345** (22.8%; was 328.5) | M: **425 × 487** card (was 405 × 464) | 696 img; scale unverified (E: ~350–390) | left pane of a two-pane canvas mode, ~36% of the crop |
| Width in body cap heights (scale-free) | 32.6 | 32.6 | 33.7 | 38.6 | 38.7 | — |
| Attachment | full height, 1 px rule, the page narrows | full height, the page narrows | full height, rule | floats over the Home cards, 26 from the right edge | full height beside the document | left of the document |
| Header | M: 48 (was 46; recreation 27), chat title + star / new / history / ⋮ / × | chat title ▾ + share / comment / dock / ⋯ / » | M: 49 (was 47), "Assistant" + ⋯ / ◎ / × | "Conversation ▾", Beta, new / expand / minimise | chat title + settings / new / × | "Assistant" + « collapse |
| Text inset from the panel edge | M: 20 (was 19) | M: 20.5 (was 19.5) | M: 18 (was 17; answer inside a bubble) | M: 25 (was 24) | — | — |
| Body text | M: 14 px (Attio 27 recreation, Inter width fit; was E: ~14.6 from cap 10.5), line 20 (was 18.8) | E: ~15, line 20 (were ~14.6 and 19) | E: ~14, line 22.7 (were ~13.5 and 21.6) | E: ~15 (was ~14.6) | — | — |
| Composer | M: 338 × 116 (was 322 × 110); the open workflow as a chip, Auto mode, mic, send | M: 330 × 98 (was 314 × 93); mode + model, mic, send | M: 314 × 90 (was 299 × 85.5); attach, send; disclaimer under it | M: 399 × 48 (was 380 × 46), one row | multi-line, attach, mic, chartreuse send | rounded, + / tools / voice |
| Answer | unboxed prose, numbered steps, a draft card | unboxed; the proposal in a left-ruled block | **grey bubble** (counter-example) | unboxed, "Thought process ›" | unboxed, highlighted findings | unboxed, "Show 2 steps ›", canvas card |
| Where the output lands | in the object: "This workflow has unpublished changes · Publish changes" | nowhere until the person applies the revision | nowhere (text only) | — | as tracked changes in the policy | in the canvas |
| Follow-ups | "↳" suggestions above the composer | — | — | — | starters (41) | — |

**Why it works.**
- **A docked panel is about a quarter of the window.** Three products land within 15 px of each other (345–360 at their 1512 captures, 23–24%; were 329–343 at an assumed 1440) and two more agree in scale-free units (~33 cap heights). That holds ~45 characters per line at 14 px (Attio's text column is 316 wide, was 302) and leaves ~1,150 px for the work (was ~1,100), so the object the AI is changing stays readable beside it.
- **The panel's header shares the page's datum.** Attio's panel header rule and its page header rule are on the same line (61 img px = 48 CSS, was 46), so the panel reads as part of the shell, not a window on top. This is the same argument as the shared top band in `spacing-and-layout.md` §1.
- **The composer carries the scope.** Attio puts the open workflow in the composer as a chip and Notion pre-loads the page (15), so the question is visibly about this object. That is the scope control Reclaim needs (this vendor, this finding), and it makes model pickers secondary.
- **Floating loses the object.** Mercury's floating chat is wider (405) but covers the Accounts card it sits on, which is the overlay fault §9 finds in V2's ⌘K answer.
- **Boxed answers read as support chat.** Stripe's grey bubble is the one boxed answer; everywhere else the answer is plain prose in the panel.

**Draft rules for Ask Reclaim (docked):**
- Width **344** at 1440 (24%; the references are 23–24% of their windows, 345–360 CSS at 1512), full height under the top band, 1 px `--line-subtle` edge, no shadow; the page narrows rather than being covered. With the 224 sidebar this leaves 872 for the page.
- Open question for Phase 4: the panel and the 400 finding drawer cannot both be open beside a list at 1440 (224 + 400 + 344 leaves 472 for the table). Either the panel replaces the drawer, or the finding expands to its full page (D4) when Ask Reclaim opens.
- Header 48 on the top band's line: scope as the title ("Sierra Coffee Supply"), then new, history, close.
- Text inset 20; answer text at the reading size (contested, see visual-taste.md: typography drafts `reading` 15 for AI prose, the references sit at ~14); answers unboxed; the person's message as a grey right-aligned pill.
- Composer ~304 wide, 88–110 tall, the open object as the first chip, one filled send; one disclaimer line under it (rule 9).
- Produced objects (a draft Request, a list of payments) appear as cards that open the real page; "↳" follow-ups above the composer.

---

## 3. How AI content is marked (or not)

Measured where possible; method in `evidence/ai/measurements.txt`.

| Product, surface | Mark | Size / color | When the mark goes away |
|---|---|---|---|
| Ramp Smart OCR field (`33`, `04`) | Dotted "sparkle" glyph before the value + value text in blue | E: glyph ~12 CSS px; blue text (E: ~#2f4a8a, JPEG) | E: on edit (the value becomes the person's) |
| Ramp verdict block (`30`) | **No AI glyph at all.** The block is titled by the verdict ("Review recommended") with a ⓘ help icon and thumbs | M: 1 px hairline border #e7e7e7–#ebebeb on white #ffffff (line profiles across left and top edge); title cap 25 image px vs body cap 17 image px (ratio 1.47); evidence chip fill #e3dedb | Never: it is the record's review section |
| Ramp verdict colors (`34`, composite, ~1x, soft) | Tint + border + colored title per verdict | M: fills green #f7fff6, yellow #fbffe0, red #fbf6f4; borders (darkest edge pixel) #9da99b, #9e9a88, #a98b73; title ink #516e4e, #7c704a, #945735 (softened by downscale; E: true values more saturated) | — |
| Ramp Approve on an AI-recommended item (`35`) | The AI glyph moves **onto the Approve button** | E: same dotted glyph, white on green | It *is* the action |
| Linear Triage Intelligence (`28`–`30`, dark) | One header glyph + "Triage Intelligence" label for the strip; **pending suggestions have a dashed outline**, accepted ones are plain with ✓ | M: strip card #17181a on page #101011, border #2b2d34; row labels #9a9b9e, values #9d9fa3; heading #dddee2; row pitch 62 image px (E: 31 CSS at 2x) | On accept: dashed → solid/✓ |
| Cursor Bugbot card (`14`) | Product glyph (Cursor cube) before a bold title; neutral grey card | M: card #f3f3f3 inserted into a diff whose added-line fill is #e3eee9; card border ~#e3e3e3; title and body share the same cap height (22 image px, E: ~15 CSS at 2x): the title differs only by weight; buttons #f2f2f2 with hairline border | On Dismiss / Fix |
| Rillet Flux (`14`–`16`) | Lavender "AI Draft" chip with sparkle; lavender fill while generating | M: chip #e4d6f5, chip label ink #4e3d60 (cap 7 px at 1x, E: ~10 CSS); "Generating AI explanation…" row fill #e6d8f5 with border #aea6c4; status chips AI Draft #e2d9f3 vs Draft #f4f3fb vs Needs attention #fadfe5 | On **Approve**: the status changes from "AI Draft" to approved; "Created by / Edited by" lines record the person |
| Mercury category (`01`) | ✦ glyph + × inside an otherwise ordinary select | M: chip fill #fbfcfe = identical to an empty select (#fbfcfe), border #ebecee–#eeeff1; glyph 16 image px (E: 12.6 CSS, was 12); text cap 12 image px (E: 13–14 CSS, was 12–13) | On confirm or × |
| Mercury Insights (`25`) | **No per-item mark.** One footer line "Trends are generated and may include inaccuracies." | M: trend title cap 14 image px (E: ~15 CSS, was ~14; near-black #030307); body #434448 (E: ~14 CSS, was ~13); disclaimer #6f6e72, cap 11 image px (E: ~12 CSS, was ~11) | — |
| Perplexity answer (`05`) | No mark: the whole page is the AI's | Citation pill M: fill #ece9e4 on canvas #f9f8f6, mono text #403d38, pill text cap 9.7 image px vs body cap 15.2 (pill ≈ 64% of body) | — |
| Glean agent actions (`10`, dark) | Plain action cards; the AI's narration is unboxed prose | M: page and card both #191919 (card is outline only), primary "Send" pill #ffffff, "Always allow" #292929; caption "You can manage allowed actions in settings" #838383 | On Send |
| Stripe Assistant (`25`) | Sparkle + "Assistant" header; **answer in a grey tinted bubble** | (not measured) | — counter-example |

**What the set says about marking:**

1. **Mark the provenance once, at the smallest scale that is still legible**, and keep the text itself in the normal ink. Mercury and Ramp use a ~12–13 CSS px glyph (Mercury 12.6, was 12); neither tints the text block. Rillet tints, but only the chip and the loading state, not the explanation text.
2. **The mark is a state, not decoration.** Linear's dashed outline means "suggested, not accepted"; Rillet's "AI Draft" means "not approved yet"; Ramp's blue value means "filled by OCR, not checked". Each disappears when a person acts. This is how the AI feels like a colleague's draft rather than a permanent second author.
3. **Verdicts are not marked as AI at all in Ramp's record view.** The verdict is labelled by *what it says* ("Review recommended"), not by *who said it*. Provenance is in the ⓘ ("How does this work?") and the thumbs.
4. **One disclaimer per surface, never per item** (Mercury Insights footer; Claude `04` under the composer; Stripe `25` under the input).

---

## 4. Verdict language and the absence of confidence scores

| Product | Verdict vocabulary | Structure |
|---|---|---|
| Ramp Bill Pay agent | "Ready to approve", "Review recommended", "Higher risk of fraud" | Verdict heading → one sentence with the amount and vendor → reason bullets with evidence chips (`Line 1`, `🗎 3` past bills) → "6 checks passed" → thumbs |
| Ramp Policy agent | "Approval recommended", "Requires review", "Rejection recommended" | Bullets quoting the exact policy number ("$900 domestic limit", "$150-per-person cap") with ⓘ to the policy section (`36` opens a drawer with that section highlighted) |
| Ramp approver summary (`39`) | "Recommendation: **Approve pending normal IT/Security and Legal review.**" | Bold verdict sentence first, then "Findings" with yellow/green dots per finding |
| Ramp fraud (`28`) | "Higher risk of fraud" | Two reasons, then an instruction in bold: "We recommend calling your vendor to confirm this invoice is legitimate." |
| Linear Triage | "Why this assignee was suggested", "Why this looks like a duplicate" | Bulleted reasons, Alternatives, one button "Accept suggestion" / "Mark as duplicate" |
| Cursor Bugbot | Claim as title: "Top-P slider converts zero value to undefined, preventing minimum setting" | Title = the defect; body = the mechanism with line numbers; then the other place it happens |
| Rillet Flux | Explanation paragraph with linked entries | Shows "**High confidence**" as a grey word, right-aligned (the one reference that shows confidence; it is a word, not a percentage) |

**Patterns:** the verdict is (a) a recommended *action* or a *state*, never a probability; (b) followed by reasons that each point at a checkable fact; (c) ends with what the person should do. **No reference in the set shows a confidence percentage.** Rillet's "High confidence" is the only confidence signal and is visually the weakest element in its drawer (M: #959595). This supports D7 exactly: Reclaim says "Real duplicate" or "Review: two bill numbers" and lists why; certainty is expressed by the verdict word chosen (Real duplicate / Possible duplicate / Likely fine), not a number.

**What happens if reasons are removed:** a verdict without reasons forces the person either to trust blindly or to redo the check from scratch; both destroy the time saving. Ramp keeps reasons to 1–3 bullets on the record and hides the long version behind "6 checks passed" (a link), so the verdict stays scannable.

---

## 5. Citation and source patterns

| Pattern | Reference | Mechanism | Reclaim mapping |
|---|---|---|---|
| **Evidence chip at the end of the reason** | Ramp `30` (`Line 1`, `🗎 3`); Perplexity `05` (mono pill `health.harvard`); Cursor `04` (`server.js:6-10`) | Small grey chip, smaller than body (Perplexity pill cap ≈ 64% of body cap, M), placed right after the claim it supports | `INV-88213 ×2`, `ACH Nov 6`, `Check 1047` chips after "Same bill and amount a week apart" |
| **Hover preview of a source** | Perplexity `07` (publisher, title, excerpt, 1/2 pager); Glean `05` (doc title, updated by, team, highlighted passage) | Hovering the chip opens a card with the exact passage, without leaving the answer | Hover `Check 1047` → the payment record (date, amount, method, cleared) |
| **Source → exact rule, highlighted** | Ramp `36` Policy reference drawer, cited section outlined in blue | The verdict's ⓘ opens the source with the relevant part highlighted | "Why" on a verdict opens the Check's rule ("Duplicate payment: same vendor, same bill number, amounts within $0.01, 30 days") with the matched fields highlighted |
| **Links inside AI prose** | Rillet `15` Flux explanation links journal entries and bills inline | Every number in the explanation links to the record that produced it | Recovery activity: "Priya agreed to two credits" links to the email; "CM-1182 matched" links to the QuickBooks credit |
| **Source count + list** | Perplexity `05` "Sources 20 ›" rail and "20 sources" footer; Glean `05` "Sources used" | A count says how much the answer rests on; the list is one click away | Ask Reclaim answers: "Based on 45 payments, 44 bills" |
| **Entity chips inside generated sentences** | Mercury `25` ("Uphold", "uncategorized payments" as chips) | The nouns of the sentence are clickable records | Insights: "Average **Sierra Coffee Supply** bill up 18% since June" with the vendor as a chip |
| **Thinking / research trace** | Linear `31` "Researched…", "Looked for labels…", "Thought for 14 seconds"; Perplexity `03` "Completed 2 steps ›"; Claude `04` one-line summary ›; Glean "Show 4 steps ›" | Collapsed to one grey line by default; expandable | Ask Reclaim: "Checked 45 payments and 3 emails ›" |
| **Feedback on sources** | Glean `14` reasons: Incomplete, Inaccurate, Outdated, Missing a citation, Used incorrect citation | Feedback taxonomy centred on sources | Thumbs-down on a verdict asks "Wrong vendor / Wrong amount / Already refunded / Other" |

---

## 6. Proposed action → human approval

| Reference | AI proposes | Person's control | Notes |
|---|---|---|---|
| Glean `10` | Calendar events and a Slack DM, each as an action card | "Send" (white primary pill), "Always allow", "View"; full draft shown below the card; "You can manage allowed actions in settings" | The draft is shown **in full** before the Send button, not summarised |
| Cursor `13`/`14` | Changed lines and issue fixes | Per-change ✕ / ✓, "Fix in Chat" / "Dismiss", "Commit" (one blue primary) | Toast "Bugbot found 1 potential issue · View" announces finished background work |
| Cursor `17` | A plan with todos | "Build ⌘↵" | Plan first, execution on keypress |
| Rillet `11` | Workflow plan "awaiting approval" | "Execute Workflow" (one dark primary), Schedule, Save, Add tasks; status lines "Aura AI is requesting approval…" | The approval request is a sentence in the thread |
| Rillet `15` | Flux explanation | "Approve" (M: #200156), "Regenerate with AI" (M: #e5e4ed), "Delete" | AI text is editable in a bordered text box (M: border #e0e0e0) before approval |
| Ramp `30`/`35`/`39` | Approve/review recommendation | Sticky footer: Reject (red outline) / Approve ⌘↵ (M: #1f7935 in `30`) | When the AI recommends approval, the Approve button carries the AI glyph (`35`): the recommendation and the action are the same object |
| Linear `29`/`30` | Assignee, duplicate | "Accept suggestion" / "Mark as duplicate", 👎 | Button label names the effect, not "Accept AI" |
| Attio `19`/`27` | Email draft; workflow | "You can review and edit it before sending"; "This workflow has unpublished changes · Publish changes" | The AI's output lands as a Draft object with the normal publish control |
| Mercury `43` | (any action) | "Answers are grounded in your Mercury data, and actions require your approval." | Stated once in the empty/first answer |

**Common shape (the D8 grammar):** 1) the AI's proposal is a concrete object (draft, plan, value, status), shown in full; 2) the human control is the *normal* verb for that object (Send, Approve, Publish, Commit, Mark as duplicate), not "Accept AI suggestion"; 3) one primary button; 4) a secondary "edit / regenerate / dismiss"; 5) a quiet record afterwards ("Created by … Edited by …", activity line "Ramp: Approved transaction because it's in policy" in `37`).

---

## 7. Composer and conversation design (full investigation workspace)

- **Answers are documents, not bubbles.** Claude `04` (serif headings, table), Notion `01`, Linear `11`, Mercury `43`, Perplexity `05`, Cursor `04` all render the AI's answer as unboxed document typography at full column width; only the *user's* message is a grey right-aligned pill (Claude `04`, Mercury `43`, Attio `18`). Stripe `25` (answer in a grey bubble) is the exception and looks like a support widget.
- **Composer:** a single rounded box pinned to the bottom of a centred column. M: outer border by luminance dips along one row (`evidence/corrections/scripts/composer_edges.py`): Perplexity `05` x 399–1313 = 915 img px → **≈ 720 CSS** (the recreation's token; was 686 at an assumed 1.333); Claude `04` x 664–1623 = 960 img px → **≈ 756 CSS** (was 720); Mercury `43` x 706–1492 = 786 px → ≈ 619 CSS (was 590). *Scale history:* the first version converted Perplexity and Claude at 1.27x (719 and 754 CSS); the Phase 2 corrections pass switched all three to 1.333; Phase 3 calibration (`01-reference-library/SCALES.md`) shows all three captures are 1.2698, so **the first version was right** and the 1.333 "correction" is withdrawn. The review measured slightly narrower edges (407–1303 and 675–1609 img: ≈ 706 and ≈ 736 CSS at 1.2698; were ≈ 672 and ≈ 701); both readings are recorded. So the reading column is **~620–756 CSS px** (was ~590–720), never full width. Text area on top, a quiet tool row below (+ attach, mode/model chip, mic, send). Send is the only filled control.
- **Process:** one grey line per burst of work ("Thought process ›" Mercury, "1 tool used ›" Attio, "Worked for 8m 47s" Cursor, "Show 4 steps ›" Glean), expandable.
- **Follow-ups:** "↳" suggested prompts above the composer (Attio `19`, `27`); starter cards on empty state (Linear `13`, Mercury `42`, Ramp `41`).
- **Artifacts:** produced objects appear as cards in the thread that open beside it (Attio draft card, Claude Design file chips `11`, Perplexity `11` document panel, Rillet `13` table with Export).
- **Notify on long work:** Claude `04` "Want to be notified when Claude responds? Notify".
- **Scope at the composer:** Cursor `05` per-tool toggles, Perplexity `02`/Claude `03` model menus with one-line purpose, Ramp `44` "Mention people or vendors with @". For Reclaim the useful scope control is *which records* (this vendor, this import, all payments), not which model.
- **Clarifying questions as a form, not chat:** Claude `10`, Glean `08` ("1 of 2", radio options, "Something else…", Skip (Esc) / Continue). Faster than typing and keeps the person in control of ambiguity.
- **Plans before work:** Rillet `11` plan graph "awaiting approval", Glean `06` "0 of 3 complete" checklist, Cursor `17` "Prepared plan … Build ⌘↵".
- **Two-pane when the answer is an object:** Rillet `12` answer left, "Execution Progress" rail right; Perplexity `05` "Sources 20 ›" / "Usage 35s ›" rail; Claude Design `08` chat left, artifact right.

**For Reclaim's full investigation workspace:** a centred ~680–720 CSS px document column (inside the calibrated 620–756 range, was 590–720; Perplexity's is exactly 720), answers as typeset documents with record chips, a right rail for "Records used" (count + list, like Perplexity's Sources), a one-line collapsed trace ("Checked 45 payments, 44 bills, 3 emails ›"), and produced objects (a draft Request, a list of payments to verify) as cards that open the real Reclaim page. Clarifying questions as a small form above the composer.

---

## 8. Failure and uncertain states

The reference set is thin here (Phase 1 gap). What exists:

| State | Reference | Treatment |
|---|---|---|
| Limit / hard error | Claude `13` | Two layers: a pink banner with the reset time and "Upgrade plan" at the top of the thread, and a grey in-thread error card with "Retry" / "Report…". The composer stays usable (Send dimmed). |
| No data to answer | Stripe `25` | The assistant states plainly that there were no payments in the period and what it *will* be able to do; the page shows "No payments matching this selection". |
| Missing evidence | Ramp `39` | A yellow-dot finding: "The attached quote/contract could not be loaded… manager review should rely on the submitted business case". The AI names what it could not check, inside the verdict. |
| Data source degraded | Mercury `27` | Pale red banner says what is unavailable and how it will recover ("We'll match any missed transfers once it's back"). |
| Capability not set up | Cursor `06` | "No test" chip with a popover explaining what to set up. |
| No citation | Glean `05` (help text in the hover) | Explicitly: citations do not always appear for general knowledge or no-answer cases. |
| Generating | Rillet `16` lavender row in the slot; Attio `17` single grey word "Thinking"; Mercury `45` "Loading skill capabilities", input becomes "Esc to cancel" | The placeholder occupies the exact slot the answer will fill. |
| Long work | Claude `04` "Notify"; Cursor `13` toast "Bugbot found 1 potential issue (103.92s) · View"; Cursor `03` "Working for 15s" | Elapsed time is the progress signal; completion arrives as a toast with a link. |

E: what is missing from the set and must be designed by Reclaim: an AI verdict that **changed** (new payment imported, verdict flips from "Real duplicate" to "Already refunded"), and a verdict the AI **declines to give** ("Not enough to say: one payment record is missing"). Rule from the Ramp `39` pattern: say what could not be checked, in the verdict itself, and route to the proof step, rather than showing a weaker verdict.

---

## 9. V2: why its AI still feels attached rather than native

V2 (source `docs/redesign-audit/mockups/v2-quiet/*.dc.html`, renders in `v2-renders/`) removed V1's black "AI" badges and grey boxes. It is quieter but the AI is still a *layer* on the product rather than part of it. Measured from the source CSS (M: read from inline styles) and the renders:

| V2 element | Spec (M: source CSS) | Why it reads as attached | Reference that does it natively | Evidence |
|---|---|---|---|---|
| The four-point sparkle glyph | Same path at 10 px (table header, "drafted by Reclaim"), 11 px (Draft button), 12 px #525252 (drawer verdict, approval), 14 px (search bar, ⌘K answer) | It appears in **four sizes** (10, 11, 12, 14 px) on five kinds of element (header, button, credit, verdict, input), so it is a brand stamp, not a state. It never goes away when a person acts, so it cannot mean "not yet checked". | Linear's dashed outline (pending → solid on accept); Rillet "AI Draft" (→ approved); Ramp's blue OCR value (→ normal on edit) | `compare-verdict-record.png` |
| "Reclaim's read" column | Header 12 px #737373 with a 10 px glyph; cells 13 px in `.ai{color:#525252}` | Named after **the speaker**, not the decision. Values are free text ("Clear", "Call to confirm", "Bulk order, likely fine", "Different vendors, likely fine") in a lighter grey than the data, and 2 of 9 rows show "—". It looks like a comment column someone added. You cannot filter or sort by it. | Ramp "Suggested action": two fixed states as chips; Rillet Status: "AI Draft" is one value of the real Status column | `compare-verdict-column.png` |
| One-line verdict under the amount (drawer) | 13 px, #171717, glyph 12 px #525252, "Why" link #737373 | The verdict is the same size as the fact rows below it and has no structure: no heading, no evidence chips, no action. The Confirm / Needs info / Dismiss buttons exist (Confirm carries a C key hint) but the decision buttons are not pinned, so longer content would push them off screen (`evidence/review/v2-fold-artboard-artefact.png`). *Corrected:* the earlier "938 CSS px in a 1440×900 viewport, below the fold" measured the mockup's 1000 px artboard; at 100vh they sit at 838–876. The Quick check sits between the verdict and the decision. The AI says something, then the page carries on as if it hadn't. | Ramp `30`: verdict is the first *section* (heading at ~1.47x body cap, sentence, reasons with chips, "6 checks passed"), and the decision footer is directly under it | `compare-verdict-record.png` |
| "Search or ask Reclaim" bar | 14 px glyph, #f4f4f5 field | Fine as an entry point (Mercury `41` does the same) (contested, see visual-taste.md): components calls this well a fault (review C10). The problem is what it opens (next row). | Mercury `41` "Command" hand-off to a full page | — |
| ⌘K dropdown answer on the vendor page | Floating panel, `box-shadow: 0 24px 60px -16px rgb(0 0 0/.25)`, 14 px question, 22 px figure, underlined grey links | The answer **covers the chart it is explaining**, is dismissed with esc and leaves nothing on the page. Its links are underlined grey words ("44 bills"), not records. Meanwhile the page's own "Worth a look" list already contains the same insight in a lower-key form, so the same intelligence appears twice in two styles. | Mercury `25`: the generated reading sits *beside* the chart, permanently, with entity chips; Attio `27`/Ramp `40`: questions about the object open a docked panel that leaves the object visible | `compare-ask-answer.png` |
| Recovery "✦ Draft" button + "drafted by Reclaim" credit | 28 px high, 12 px, #f4f4f5 inside the reply field; credit 10 px glyph #737373 | The AI's main recovery job (the follow-up email) is a **button**, and the draft itself is not on screen. After sending, the AI reappears only as a credit line. "AI prepares" is invisible exactly where D8 says the person should see what will be sent. | Glean `10`: proposed message in full under an action card with Send; Attio `19`: draft as a card, "review and edit before sending" | `compare-draft-send.png` |
| Approval page (phone) | Verdict 12 px glyph line; "Approve and send" button | The decision buttons are not pinned, so longer content would push them off screen (`evidence/review/v2-fold-artboard-artefact.png`). *Corrected:* the earlier "847 CSS px in a 390×844 viewport, 3 px below the fold" (`evidence/ai/scripts/v2_approval_fold.cjs`) comes from the 1000 px artboard; at 100vh Approve sits at 691, visible. On a real phone (~660–750 px after browser chrome) the page does overflow. The verdict has one reason sentence and "Quick check done by Dana", but no evidence chips (*corrected* from "no reasons"). | Ramp `39`: bold recommendation + findings, sticky footer with Approve ⌘↵ | `compare-approval-phone.png` |

**The underlying fault:** V2 treats AI as a **voice** to be attributed (glyph + "Reclaim's read" + "drafted by Reclaim") instead of as **work** to be reviewed. Native products do the opposite: they attribute almost nothing and instead give AI output the shape of the object it produces (a status, a field value, a draft, a review section) and the same controls a person's work would get.

**What to do instead (concrete):**

1. Delete the "Reclaim's read" column (contested, see visual-taste.md). Put the verdict into the **Status** grammar (conflicts with D2, see rule 4): a fixed set of verdict states per Check (e.g. "Real duplicate", "Possible duplicate", "Likely fine", "Call vendor"), rendered as the same chip as other statuses, sortable and filterable. Pending AI verdicts get one consistent "suggested" treatment (E: dashed 1 px outline, Linear-style) that turns solid when Dana confirms.
2. Make the verdict the **first section of the Finding drawer**: verdict as a 15–16 px heading, one sentence with the amount and vendor, 1–3 reasons each ending in a record chip (`INV-88213`, `ACH Nov 6`, `Check 1047`), "3 checks passed ›", then the Confirm / Dismiss footer directly below with key hints.
3. Use **one** AI device at **one** size (E: 12 px glyph) and only for *unaccepted machine output*. Once Dana confirms, the glyph goes; the activity log records "Suggested by Reclaim · confirmed by Dana".
4. Replace the ⌘K dropdown answer with (a) the answer written *into* the vendor page where the question belongs (a generated "Reading" line beside the monthly chart, like Mercury `25`, with entity chips) and (b) Ask Reclaim as a **docked right panel** for follow-ups that leaves the chart visible.
5. Show the **drafted follow-up in full** in the Recovery page as a Draft card with recipient, subject, body and attachments, and Send / Edit / Discard (D8, D11). Not a button that produces something off screen.
6. On Marco's phone page, a **sticky footer** with Approve and send / Reject, and the verdict as heading + two reasons.

---

## 10. Mapping to Reclaim experiences

| Reclaim experience | Pattern to use | Primary references | Decision |
|---|---|---|---|
| Findings table | Verdict as a status chip column with fixed states; suggested (unconfirmed) styling; red sub-row only for Risk | Ramp `29`, `27`; Rillet `14`; Linear `28` | D7 |
| Finding detail drawer | Verdict section first (heading, sentence, reasons with record chips, checks passed, thumbs), then facts, then sticky Confirm/Dismiss | Ramp `30`, `28`, `35`; Cursor `14`; Linear `30` | D4, D7 |
| Proof step (D5) | AI pre-fills known facts inside the fields, marked until checked | Ramp `33`, `04`; Mercury `01` | D5, D8 |
| Recovery workspace | Draft follow-up as a full draft card with Send; AI links every number in the activity to its record | Glean `10`; Attio `19`; Rillet `15` | D8, D11 |
| Approvals (Marco) | Recommendation sentence + findings dots; sticky Approve ⌘↵ | Ramp `39` | D8, D10 |
| Vendor profile | Generated reading beside the chart with entity chips; one disclaimer | Mercury `25` | D7, D12 |
| Insights | Leak insights as sentences with entity chips and a "Review" action per insight | Mercury `25`; Glean `12` (assumption sentence + sources chip) | D12 |
| Contextual AI assistant | Docked right panel scoped to the open object (344 at 1440 = 24%, §2a); produced objects land in the object with the normal publish/approve control | Attio `27`; Notion `15`/`16`; Ramp `40`; Glean `03` | D7, D8 |
| Full AI investigation workspace | Document answers, record chips, "Records used" rail, collapsed trace, clarifying form, plan approval | Perplexity `05`; Claude `04`; Rillet `11`–`13`; Mercury `43` | D7, D8 |
| Settings › AI & automation | Per-suggestion-type "Show / Auto-apply" (only for non-money actions). Never auto-applicable: dismissing a finding, contacting a vendor, changing contacts or bank details, any money figure (D8) | Linear `32`; Ramp `45`; Glean `10` "Always allow" | D8 |

---

## Rules for Reclaim V3 (draft)

1. **AI output takes the shape of the object it produces** (a status, a field value, a draft, a review section). Never a chat bubble, avatar or colored AI panel on a work page.
2. **One AI mark, one size, one meaning:** a ~12 px glyph (or dashed outline on chips) means "machine output not yet confirmed". It disappears when a person confirms, edits or sends. Never use it on buttons, inputs, headers or credits (contested, see visual-taste.md): components keeps it on the Ask Reclaim entry point (review C9).
3. **Label verdicts by what they say, not who said it.** No "Reclaim's read", "AI says" or "AI insight" headers.
4. **Verdicts are fixed states per Check**, rendered in the Status chip grammar, sortable and filterable (contested, see visual-taste.md): D2 fixes the statuses (Needs review … Dismissed) and "Possible duplicate" is already a finding type, so verdicts need their own column and short vocabulary approved by the founder, not the Status chip (review §4). Certainty is carried by the state word (Real / Possible / Likely fine), never by a percentage or "confidence" label.
5. **Every verdict has 1–3 reasons, each ending in a record chip** (payment, bill, email, rule) that opens or previews the record. Long reasoning hides behind "N checks passed ›".
6. **The decision is adjacent to the verdict:** the verdict section is first in the drawer and the Confirm / Dismiss (or Approve / Reject) footer is sticky and always visible, with key hints.
7. **AI prepares, people send, in full view:** any draft that will leave Reclaim is shown complete (recipient, subject, body, attachments) with Send as the single primary action. No "Draft" button that produces off-screen text.
8. **Answers to questions about a page live on the page** (a generated reading beside the chart) or in a docked panel that keeps the page visible. No floating overlays over the data being discussed.
9. **One disclaimer per surface**, quiet (11–12 px secondary grey), never per item.
10. **Name what could not be checked inside the verdict** ("Check 1047 image missing") and route to the proof step rather than weakening the verdict.
11. **Generating states occupy the slot the output will fill**; long work reports completion with a toast and a link.
12. **Record AI contributions in the activity log** alongside people ("Suggested by Reclaim · confirmed by Dana"), so provenance survives after the mark is gone.
