# Interaction design: states, feedback and flows

Phase 2 study. What the reference products do when something is hovered, selected, loading, empty, edited, undone, confirmed, triaged, approved or filtered, and why. Each pattern says what breaks if it is removed and maps to Reclaim decisions (mainly **D4** side panels and triage, **D5** proof tiers, **D8**, **D10** approver, **D11** undo window).

Notation: **M:** measured (method stated; raw output in `evidence/interaction/measurements.txt`, scripts in `evidence/interaction/scripts/`), **E:** estimate. Crops: `evidence/interaction/*.png` and, for AI-related flows, `evidence/ai/*.png` (built by `evidence/ai/specs/make_specs.py` with `tools/sidebyside.py`).

**Important limit.** The library holds still images. There are no saved multi-frame sequences: Phase 1 agents deleted the source videos after extracting single frames. Only three frame pairs show a before/after (§12). Everything said about motion beyond those is **E:** and reasoned, not observed.

---

## 1. Row states: hover, selected, focus, active

| Product | State | M: color (5×5–6×6 px patch means) | Other change |
|---|---|---|---|
| Linear `04` | Hover | row #f6f6f6 on canvas #fcfcfc (Δ ≈ 6 levels) | Checkbox appears at row start; row band 56 image px tall (M: luminance edges at y 393 and 449) ≈ 44 CSS at the calibrated 1.2698 (was 42 at an assumed 1.333; `01-reference-library/SCALES.md`). Nothing else moves |
| Linear `10` | Selected (inbox list) | #f1f1f1 on list #fcfcfc (Δ ≈ 11) | Rounded fill inset from the list edges; the preview opens on the right |
| Linear `02` | Multi-select | Rows are **not** tinted (M: #ffffff on #fcfcfc); selection is carried by the checkboxes and a floating pill "6 selected · Actions" | Bulk action bar floats bottom-centre over the list |
| Mercury `12` | Selected while drawer open | #f7f7f9 on #ffffff (Δ ≈ 7) | Drawer opens on the right, the table stays readable |
| Notion `07` | Multi-select | Blue tint #e1edfb | Bulk bar replaces the header |
| Ramp `30` | Current item in the review queue | Warm #e3dedb on #ffffff (Δ ≈ 30) | Strongest selection fill in the set: this is the "where am I in the queue" marker |
| V2 Findings | Selected | #f4f4f5 on #ffffff (M: source CSS) | No checkbox, no left rule; V2 defines **no row hover** (the only `:hover` rule in the source is `a:hover{color:#00803a}`) and no focus style |

**Why it works:** hover is a whisper (Δ ≈ 6) because it fires constantly; selection is louder (Δ ≈ 7–11) because it is a state the person chose; the triage "current item" is loudest (Ramp Δ ≈ 30) because losing your place in a queue costs the most. Multi-select moves the signal off the row (checkbox + floating count) so many selected rows do not turn the table into a block of color (Linear `02`).

**If removed:** without hover, a dense table gives no sign that rows are clickable; without a distinct current-item fill, auto-advance (D4) becomes disorienting because the person cannot see where the cursor went.

**Focus:** no reference screenshot shows a keyboard focus ring (Mobbin captures are mouse-driven). E: for Reclaim, keyboard triage needs a visible focus distinct from selection; the current-item fill can double as focus inside the queue, but buttons and chips need a 2 px outline ring. This is a gap to verify in Phase 3.

Evidence: `evidence/interaction/selected-hover-rows.png`.

---

## 2. Empty states

| Reference | Treatment |
|---|---|
| Mercury `31` Payments inbox | Message centred over **blurred ghost rows of the real table**; one-line title ("Your inbox is empty") and an instruction with a copyable forwarding address. Headers stay real. |
| Linear `16` search | One centred grey line, nothing else. |
| Linear `08` filtered | "14 issues hidden by filters · Clear Filters" inline where rows would be. |
| Stripe `13` filtered | Grey panel "No results / Clear all". |
| Notion `14`, Attio `13` | Icon or small line illustration, one line, one link/button; toolbar stays visible. |
| Ramp `11`, `08` | "There are no vendors." in the table body; "No spend yet". |
| Airwallex `04` | Illustration + bold title + three lines of why + one CTA (heavier; the most "template" of the set). |

**Why it works:** the best empty states keep the structure (headers, toolbar, ghost rows) so the person learns what will appear, and say the *one* action that fills it. Filtered-empty differs from truly-empty: it must say how much is hidden and offer to clear (Linear). **If removed:** a blank table after a filter looks like data loss, which in a money product reads as a bug.

Reclaim mapping: Findings "Needs review" at zero after triage should be a success state ("All 9 November findings reviewed · 3 ready to request"), not an illustration. Payments with no import: ghost rows + "Connect QuickBooks or import a CSV". Ghost rows are for the shape of the customer's own data only, **never for paid AI features** (D6: no fake or blurred AI previews).

---

## 3. Loading and generating

| Reference | Treatment | M |
|---|---|---|
| Mercury `15` | Toolbar, column headers and filters render immediately; only data cells are grey bars; a thin progress line sits under the toolbar | skeleton bar #edeef2 on #ffffff |
| Mercury `27` | Charts as stippled ghost shapes + a pale red banner explaining degraded data | — |
| Rillet `16` | "Generating AI explanation…" lavender row **in the slot the text will occupy** | fill #e6d8f5, border #aea6c4 |
| Attio `17`, Mercury `45`, Cursor `03` | One grey word or line ("Thinking", "Loading skill capabilities", "Working for 15s"); input becomes "Esc to cancel" with a stop button | — |
| Notion `13` | Import progress dialog that says you can leave and will be emailed | — |

**Why:** the frame is real and stable so nothing jumps when data lands; only the unknown parts are placeholders. **If removed:** a spinner on a blank page hides whether the page is broken, and layout shift on load makes the first click land on the wrong row. Reclaim: import and sync ("QuickBooks · 6:00 AM") should use Mercury's skeleton and Notion's "you can leave" message; AI verdicts being computed use Rillet's in-slot placeholder.

Evidence: `evidence/interaction/loading-empty.png`.

---

## 4. Inline editing and save feedback

| Reference | Pattern |
|---|---|
| Mercury `12` | "✓ Saved" appears inline beside the drawer title after an edit; no Save button |
| Mercury `39`, Ramp `34`/`35` | Value with a pencil icon (Memo ✎); click to edit in place |
| Rillet `15` | AI text in a bordered editable box (M: border #e0e0e0) with "Created by / Edited by" lines underneath |
| Attio `02` | Unsaved view changes surface as "Discard changes / Save" in the header, not a modal |
| Linear `21` | Natural-language date field |
| Attio `14` | Unknown facts as "Set …" grey placeholders in the field list |

**Why:** autosave plus an inline "Saved" tick removes a whole category of "did it save?" anxiety and keeps the drawer free of footer buttons for ordinary fields; explicit Save is kept only for *views* (shared state). **If removed:** a Save button on every field doubles the clicks; silent autosave with no tick makes people re-check. Reclaim: proof fields (D5) autosave with "Saved"; changing a money figure is never inline (D8: needs an explicit action with Undo).

---

## 5. Undo and toasts

| Reference | Look | Position | M |
|---|---|---|---|
| Linear `14` | White card, trash icon, "Chat deleted", **Undo as a bordered button**, × | bottom-right, above the status bar | card #ffffff |
| Mercury `12`, `43` | Dark pill, green check icon, message | bottom-centre | #1e1e28 |
| Airwallex `14`, `03` | Green-bordered toast "You successfully approved a bill" + counts in the queue cards update | top/centre | — |
| Mercury `32` | "Recipient created · Send Payment": the toast carries the **next action** | bottom-centre | — |
| Cursor `13` | "Bugbot found 1 potential issue (103.92s) · View" | bottom-right | — |
| V2 Findings | Black pill #171717, white 13 px text, **Undo in accent green #00fd74**, no close, no timer | in document flow under the table (M: `align-self:center; margin-top:12px` in source), not fixed to the viewport | — |

**Why:** Undo-after beats confirm-before for reversible actions in a queue: it keeps the flow at one keystroke per item and still protects against mistakes (D4 requires it). A toast that names the object ("Bayview Equipment Rental confirmed") lets the person verify without looking back. A toast with the next action (Mercury `32`) turns feedback into navigation. **If removed:** either every Confirm/Dismiss needs a dialog (slow) or mistakes are permanent (unsafe).

V2 notes: the green Undo on black is the only place V2 puts the brand accent on a dark surface, which competes with green's meaning ("primary action and money proven back", D9). In the static mockup the toast sits in the page flow; as built it must be fixed to the viewport or it scrolls away. Reclaim needs two toast types: **reversible** (Undo, ~5–8 s, E) and **send-with-delay** (D11: "Sending to Harbor Dairy in 30 s · Undo", persistent until sent, then "Sent · View email").

Evidence: `evidence/interaction/toasts-undo.png`.

---

## 6. Confirmation patterns

| Reference | Pattern |
|---|---|
| Airwallex `11` | Reject is a **split menu**: "Reject" / "Require resubmission". Approve is solid. Comment box above |
| Ramp `14`, Cursor `08` | Final money/merge action as a split button: "Release payment ▾ (Pay now / Pay on a specific day)", "Squash and merge ▾" |
| Ramp `35` | "Reject ▾" (red outline) next to "Approve ⌘↵" |
| Ramp `02`, Linear `18` | Destructive item last in the menu, separated, red text; Ramp groups "Admins only" actions |
| Attio `33` | "Create attribute ↵" / "Cancel ESC" on the modal buttons |
| Stripe `33` | Review modal before sending an invoice: recipients, schedule, live preview |
| Mercury `34` | Full-screen review step with the source PDF beside the summary, sticky Back / Schedule Payment |

**Why:** confirmation is proportional to irreversibility. Reversible triage → Undo toast. Choosing *how* to do an irreversible thing → split button (one click for the default, menu for variants). Sending money or messages outward → a review surface that shows exactly what will go out (Stripe `33`, Mercury `34`). **If removed:** uniform "Are you sure?" dialogs train people to click through them, which is worse than none.

Reclaim mapping: Confirm/Dismiss a finding → Undo. Dismiss needs a reason (§10). "Request return" → review surface showing the email exactly (D8, D11). Marco's "Approve and send" → one button, with the 30 s undo and business-hours hold explained in one line under it (V2 already has "Sends from dana@copperkettle.cafe · 30 seconds to undo", which is good copy).

---

## 7. Keyboard affordances

| Reference | Affordance |
|---|---|
| Ramp `28`, `35`, `39` | Key chips **inside** the primary button: "Create bill ⌘↵", "Approve ⌘↵"; "Comment C" beside the link |
| Mercury `41` | Palette footer: ↑↓ Navigate, ↵ Open page, ⌘↵ Open in new tab |
| Mercury `44` | Searchable shortcut sheet including "Mark transaction as reviewed ⌘R", "Open selected row in side panel ⌘E" |
| Attio `08` | Shortcuts right panel |
| Linear `17`, `18`, `06` | Shortcut hints right-aligned in every menu ("G then S"); filter menu opens with F |
| Glean `08` | "Skip (Esc)" on the clarifying card |
| V2 | "⌘K" in the search bar; "Confirm C" key chip in the drawer button (M: Geist Mono 11 px, rgb(0 0 0/.5)); no hints on Dismiss / Needs info / arrows |

**Why:** a key chip on the button teaches the shortcut at the moment of use, without a tutorial; the shortcut sheet is the reference for power users. **If removed:** shortcuts exist but nobody finds them, so triage stays mouse-speed. Reclaim: every triage action shows its key (Confirm C, Needs info I, Dismiss D, next J / previous K, E: conventional), the palette footer shows navigation keys, and "?" opens the sheet.

Evidence: `evidence/interaction/keyboard-affordances.png`.

---

## 8. Drawer open and expand behaviour

| Reference | Width (E: from screenshot) | Behaviour |
|---|---|---|
| Mercury `02`, `12` | ~28% of the window | Table stays visible and usable; selected row tinted; header holds prev/next, expand, close (`03`) |
| Mercury `03`, `04` | Floating panel | Header icons: ↑↓ prev/next, edit, comment, link (Match bill / Match payroll menu), **expand to full page**, close |
| Notion `04` | ~50% | Page behind dimmed; ">>" close and expand-to-full-page icons top-left of the peek |
| Airwallex `10`, `11` | ~50% | Overlay over a dimmed list; footer holds the decision |
| Linear `09` | Full page | "2 / 5" pager with arrows top-right: the full page still knows its queue |
| Ramp `13`, `28`, `30` | Three-pane review | Queue left, record centre, document right; sticky footer |
| V2 Findings | M: **400 px = 27.8%** of 1440 (Playwright `aside` box; also 400 at 1280 and 1920, so `flex: 1 1 400px` does not grow. *Corrected:* first written as "~33%"; `evidence/corrections/scripts/v2_drawer_width.cjs`) | "1 of 9", up/down arrows, expand, close in the header; shadow `-16px 0 40px -24px rgb(0 0 0/.18)` |

**Why:** a narrow drawer keeps the list as context for quick checks; expand-to-page is for work that needs room (D4: findings can expand to a full page). The pager in the header ("1 of 9") preserves queue position across both forms. **If removed:** opening a modal over the list loses context; opening full pages for every item loses the queue.

**Reclaim:** V2's drawer header is right. What it lacks is a **sticky footer** for the decision (§9) and a per-item **document/evidence pane** when expanded (Ramp's invoice on the right; for Reclaim: the two payment records side by side).

---

## 9. Triage flows (next / previous, auto-advance)

Observed:
- **Ramp `28`/`30`/`35`:** queue in a left column **grouped by state** ("Missing info", "Ready for review"; or by person in `35`), current item filled; Prev / Next links at the bottom of the queue; record in the centre; sticky footer with Reject / Approve ⌘↵; document on the right.
- **Linear `10`:** inbox list + full preview; selected row filled.
- **Linear `09`:** "2 / 5" pager on the full page.
- **Cursor `13`/`14`:** "Issue 1/1" pager with ⌃⌄ arrows, ✕ / ✓ per change and "Fix All".
- **V2:** "1 of 9" with ⌃⌄ in the drawer header; Confirm (C) / Needs info / Dismiss exist in the drawer, but the decision buttons are not pinned, so longer content would push them off screen (`evidence/review/v2-fold-artboard-artefact.png`). *Corrected:* the earlier reading "below the fold at 938 CSS px in a 1440×900 viewport" (M: Playwright, `evidence/interaction/scripts/v2_findings_buttons.cjs`) measured the mockup's `min-height:1000px` artboard, not the layout: at 100vh the buttons sit at 838–876 and are visible.

**Auto-advance:** not observable in stills. E: Ramp's grouped queue plus a sticky Approve ⌘↵ strongly implies the next item loads after a decision (the queue order and Prev/Next exist for that), but no frame pair shows it. D4 requires it; the design must make the move legible: the current-item fill moves down one row, the toast names the item just decided with Undo, and the drawer content changes in place (E: a fast cross-fade, no slide, so the eye stays on the verdict position).

**Why it works:** the decision always sits in the same screen position (sticky footer), so the hand and eye do not travel; grouping the queue by state shows how much is left in each kind of work. **If removed:** if the decision buttons scroll with content (V2), each item costs a scroll plus a search for the button, and keyboard users cannot trust that C acted on the item they see.

Evidence: `evidence/interaction/triage-queue.png`.

---

## 10. Approval flows (approve / reject with reason, who acts next)

| Reference | What it shows |
|---|---|
| Ramp `03` | "0 of 1 approval", **Next approver "Oscar, or 3 others"**, Remind action, due "In 3 days" in red |
| Ramp `29` | Status "0 of 2 approvals", "Needs your approval", Approve per row |
| Ramp `26` | Approval chain as a numbered list of people and roles, then notification and release steps |
| Ramp `14` | Approvals list with ✓ "Approved by David Wallace, Oct 21, 2024" beside the money action |
| Ramp `09` | Bank-change approval drawer: **New → routing/account**, approver named, Reject / Approve |
| Airwallex `11` | Status chip "Pending your approval", "Submitted by Sam Lee on 2025-11-27"; Reject menu "Reject / Require resubmission" (reason as choice); comment box |
| Airwallex `14` | After approve: toast, chip changes to "Awaiting payment", queue counts update |
| Mercury `06` | Vertical status timeline Submitted → Pending Review in the panel |
| Ramp `39` | Approver view: recommendation, findings, Comment / Ask Ramp / Reject / Approve ⌘↵ sticky |
| V2 Home | "Waiting: Marco to approve · Harbor Dairy Co. · $3,600.00 · 2 days · Nudge" (good: matches Ramp's Remind) |
| V2 Approval (phone) | Request, verdict (one reason sentence + "Quick check done by Dana"), full email, attachments; Approve and send is not pinned, so a longer email would push it off screen (`evidence/review/v2-fold-artboard-artefact.png`). *Corrected:* the earlier "847 CSS px in a 390×844 viewport, below the fold" comes from the 1000 px artboard; at 100vh it sits at 691, visible. On a real phone the browser chrome leaves ~660–750 px, where this page does overflow |

**Why:** naming who acts next (and since when) converts a stalled approval into an action for someone ("Nudge"). Reject-with-reason as a short menu (Airwallex) gives the preparer something to fix without a free-text form. Showing the before → after for sensitive changes (Ramp `09`) is what makes a bank-detail approval safe. **If removed:** approvals stall silently; rejections arrive without a reason and bounce back and forth.

Reclaim mapping: Marco's page = Ramp `39` structure on a phone: verdict + two reasons, the email exactly as it will send, sticky Approve and send / Reject ▾ ("Needs more proof", "Don't contact this vendor", "Other…"). Dana's side shows "Marco · 2 days · Nudge". Bank details changed (Risk) uses Ramp `09`'s old → new layout. Dismissing a finding asks for a reason from a short list (Already refunded / Not a duplicate / Other) because the reason trains the Check.

Evidence: `evidence/ai/compare-approval-phone.png`.

---

## 11. Filters and saved views

| Reference | Pattern |
|---|---|
| Linear `06`, `07`, `08` | Filter menu (opens with F) whose **first item is "AI Filter"**, then properties with icons; submenus show **counts per value** ("Todo 3 issues"); applied filters as chips "Status is In Progress ×" under the tabs; hidden-count line |
| Mercury `13`, `29`, `36` | Two-pane filter menu (categories left, values right) with "AI Filter" first; chips "+1 more", Reset, **Create view**; saved view as a bookmark chip with toast "View saved" |
| Attio `02`, `06` | View changes held as unsaved ("Discard changes / Save"); views dropdown with search |
| Ramp `01` | Options menu: Reset filters / Reset view / Save as new view; footer "1–3 of 3 matching bills · $175.00 total" |
| Stripe `14`, `18`, `21` | Saved segments as pills; KPI cards that double as filter tabs |
| Mercury `09` | Amount filter with plain examples ("In (e.g. deposits, refunds)") and =, ≥, ≤ |
| V2 Findings | Status tabs with counts (Needs review 9, Ready to request 2, Dismissed, All) and a single "Filter" button; no chips, no saved views, no footer total |

**Why:** counts in tabs and filter values let people predict results before clicking; chips make the active filter visible and removable; a footer total ("$175.00 total") answers the money question for the current view. **If removed:** people forget a filter is on and believe findings are missing.

Reclaim: keep V2's status tabs with counts; add applied-filter chips, "Describe a filter" as the first filter entry (AI as a mode of an existing control, D7), Save view, and a count footer ("9 findings"). *Corrected:* the earlier footer "9 findings · $3,962.00 flagged for review" is wrong against the sample data: $3,962.00 includes Bayview ($460.00), which is not one of the nine, and the nine also hold Payments-to-verify and Prevention rows, so the figure reads as the list's total (D2; review §2.2). Money in a footer only as one figure per track with the track named, wording for the founder.

---

## 12. Motion and transitions (observable only)

Frame pairs that exist in the library:

| Pair | Interval | What changes | What stays |
|---|---|---|---|
| Rillet `15` → `16` (video 2:21 → 2:22) | ~1 s | In `15` the pointer is on "Regenerate with AI"; in `16` the explanation box is replaced, in the same slot, by the lavender "Generating AI explanation…" row. The "AI Draft" chip and "High confidence" stay visible during generation. The drawer content is also scrolled to the top in `16` (a Period Comparison card is visible above the entity table) | Drawer header and width |
| Cursor `13` → `14` (video 4.0 s → 5.9 s) | 1.9 s | After "View" on the toast, the diff jumps to the issue card; toolbar switches from "5 Pending Changes" to "1 Issue Found"; "Commit" becomes "Fix All" | Window, file header |
| Ramp `13` → `14` (GIF frames 175 → 290) | GIF, unknown timing | Drawer scrolled from line items to the Approvals list; split-button menu opened | Drawer position over the table |

**E (not observed):** durations, easing and whether drawers slide or fade cannot be read from stills. Reasoned guidance for Reclaim: (1) content that replaces a placeholder should appear in place without moving surrounding elements (the Rillet pair shows the placeholder taking exactly the slot of the text it replaces); (2) the triage advance should change drawer content in place, because a sliding drawer would move the verdict the eye is anchored on; (3) toasts enter from their edge and leave on a timer; (4) respect reduced-motion. Claims about specific products' timing (for example Linear's) are **not verified here** and should not be cited until a Phase 3 capture measures them.

---

## 13. V2 interaction faults (summary)

1. **Decisions not pinned:** the decision buttons are not pinned, so longer content would push them off screen (`evidence/review/v2-fold-artboard-artefact.png`). The drawer Confirm and the phone Approve read as off-screen (938 in a 900 viewport, 847 in 844) only because the mockups use a 1000 px artboard; at 100vh they sit at 838–876 and 691. On a real phone (~660–750 px after browser chrome) Marco's page does overflow. Fix: sticky footers.
2. **No row hover, no focus styles** in the source; selected row is the only state (#f4f4f5).
3. **Key hints only on Confirm** ("C"); none on Dismiss, Needs info, next/previous.
4. **Toast** in document flow, accent green Undo on black, no close or timer; no send-delay toast for D11.
5. **Filters:** one Filter button, no chips, no saved views, no footer total.
6. **Triage context:** "1 of 9" pager without a visible queue; no grouping by state or vendor; no evidence pane when expanded.
7. **Proof column as dots (●●○):** reads as a rating, not as "2 of 3 confirmations"; Ramp and Linear use counts ("0 of 2 approvals", "2 of 3"). The drawer already says "Quick check 2 of 3": use that wording in the table.

---

## Rules for Reclaim V3 (draft)

1. **Three loudness levels for row state:** hover Δ ≈ 5–6 luminance levels, selected Δ ≈ 10, current triage item clearly stronger (E: Δ ≈ 25–30, warm or accent-tinted (contested, see visual-taste.md); the Δ 25–30 rests on one Ramp video frame) plus a visible keyboard focus ring on controls.
2. **Multi-select is shown by checkboxes and a floating "N selected" bar**, not by tinting every row.
3. **Decisions are always visible:** every drawer, review page and phone approval has a sticky footer with the primary decision and its key hint.
4. **Undo after, not confirm before,** for reversible actions; toasts (look (contested, see visual-taste.md)) name the object and offer Undo; send actions get a persistent "Sending in 30 s · Undo" toast (D11).
5. **Confirmation strength matches irreversibility:** Undo for triage, split button for variants, a full review surface for anything that leaves Reclaim.
6. **Every keyboard-capable action shows its key on the control;** "?" opens a searchable shortcut sheet.
7. **Drawers keep the list visible and know their queue** ("1 of 9", next/previous); expand to a full page with an evidence pane.
8. **Triage queues are grouped by state** and the current item moves visibly on auto-advance, with Undo.
9. **Approvals say who acts next and since when,** with a Nudge; rejects and dismissals take a reason from a short list.
10. **Filters show counts, chips and a hidden-count line;** views can be saved; the footer shows the count. Money in the footer only as one figure per track, track named, wording approved by the founder (D2) (contested, see visual-taste.md).
11. **Loading keeps the frame real** (toolbar, headers) and puts placeholders only where data will land; empty states keep the structure and name the one action that fills them (ghost rows only for the customer's own data, never for paid AI, D6); filtered-empty says how much is hidden.
12. **Autosave ordinary fields with an inline "Saved";** never edit money figures inline.
13. **Motion is in place and brief:** content swaps without moving surrounding layout; no motion claims about other products without a measured capture.
