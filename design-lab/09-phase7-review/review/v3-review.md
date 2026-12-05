# Reclaim V3 working preview: independent review (Phase 7)

Reviewer: independent; I did not build V3. Date: 2026-12-04. I ran the preview fresh on port 5546 and rendered every route again. I did not use the builders' `screens/`.

**Method.**
- **Renders:** the 52 routes and 3 flows were re-rendered into `shots/` with `tools/shoot-v3.mjs`, plus my own scripts in `scripts/`:
  - `interact.mjs`: triage, drawer, ⌘K, `/`, Send, approval
  - `bayview.mjs`: second-approval flow
  - `probe.mjs` and `tabstops.mjs`: fonts, sizes, focus, keyboard reach
  - `dark.mjs`: dark mode
  - `states.mjs`: figures after actions
  - `evidence.py`: crops
- **Logs:** `logs/*.log`. Zero console errors on every route and flow.
- **Arithmetic:** recomputed from `src/data/sample.ts`.
- **Evidence:** every image in `evidence/` was opened before it was cited.

---

## Overall verdict

**Do not hand V3 over as the direction yet. Fix two blockers and six majors first, then it is a strong base.**

**The structure is a real step past V2:**
- **Tokens:** only tokens are used. There are no px or hex literals outside `tokens.css`, and the copy matches `06`.
- **Type:** six sizes at weight 400.
- **Shell:** a 48 px band with a hairline, a title on every page, and list footers.
- **AI:** pinned decisions, and AI shaped as verdicts, readings, drafts and a docked panel.
- **Ask:** the Sierra arithmetic is right ($22,790 − $9,950 − $6,800 = $6,040; Jan–Oct average $7,255.25).

**The problems are in the money logic, not the look:**
- **Confirm ignores the proof tier.** Dana can push a finding with 2 of 3 or 4 of 6 proofs into "Ready to request" with the green button.
- **The second approval can be approved twice.** After Marco approves the Bayview request, Approvals keeps it waiting and his phone offers "Approve and send" again.
- **D2 figures go wrong.** They are assigned by finding type rather than track, and they do not follow approvals or confirmations.
- **Sending is not really delayed.** Send and Approve commit before the 30-second undo ends.

**Identity:** V3 reads as a coherent system, but as Mercury plus Linear, not yet as Reclaim (see "Identity").

**Problem counts:** 2 blockers · 6 majors · 20 minors.

## The 13 experiences

| # | Experience | Verdict | Main reasons |
|---|---|---|---|
| 1 | Shell and navigation | **Pass with fixes** | The band, title, sidebar counts, ⌘K, `/` and Esc all work. Dark mode cannot be reached (M6). The band's "Search" label is 2.51:1 (m9) |
| 2 | Home | **Pass with fixes** | No KPI grid; one finding leads. Figures go stale after actions (M2). Payments to verify includes a Recoverable finding (M1). Copy errors (m6, m7) |
| 3 | Findings table | **Pass with fixes** | Tabs follow D2 exactly and counts match rows (amendment 4). Rows cannot be reached with Tab (M5) |
| 4 | Finding drawer and full page | **Fail** | Confirm is green and live while the tier is incomplete (B1). Otherwise excellent: pinned bar at y 847–879, expand keeps "4 of 8", Esc steps back |
| 5 | Recovery workspace | **Pass with fixes** | The dashed draft, From line, business hours and "30 s to undo" are right. The send commits before the window ends (M3). A Saturday send (m3). Three chips on one line (m2) |
| 6 | Approval inbox and phone approval | **Fail** | Harbor works. The Bayview approval loops (B2). Status flips to "With vendor" during the undo window (M3) |
| 7 | Payment records | **Pass** | 36 px rows, the Geist Mono id, panel stepping, and Ask's Apply filter lands on correctly filtered Payments |
| 8 | Vendor list, preview and profile | **Pass with fixes** | Wrong average bill for 3 vendors (m4). "supplier" (m1). The chart label measures something else (m8) |
| 9 | Spending analytics (Insights) | **Pass with fixes** | Concentration shares are right (23.1% … 41.8%; total $412,386.40). Same chart label issue (m8) |
| 10 | Proactive insights | **Pass with fixes** | D12 kinds only. The discount figures are kept apart ($82.00 and $96.80). "largest supplier" (m1) |
| 11 | Docked Ask panel | **Pass** | Question left-aligned, sources, dashed proposal, the one green "Apply filter", and the D8 line under the composer |
| 12 | Full Ask workspace | **Pass** | A 720 document column, a sources rail, a proposal box. No bubbles |
| 13 | Settings | **Pass** | The D5 tiers match amendment 6 and are tighten-only. Groups have no outer border. AI never-list is fixed |

---

## Problems by severity

### Blockers

**B1. Green Confirm moves a finding to "Ready to request" with its proof tier incomplete.**
- **Where:** in the Pacific Produce drawer, the Quick check shows 2 of 3 and Confirm is live. On the Sierra unusual-amount page, the Full tier shows 4 of 6 and Confirm is still green.
- **What happens:** pressing C sets the status to "Ready to request", moves the finding into the Ready to request figure, and the toast says it "moved to Recoveries".
- **Rules broken:**
  - D2: Ready to request means the evidence gate passed.
  - D5: the tier must be complete before a request can go to the approver.
  - D8: nothing is proposed until the proof tier is complete.
  - D9: green says "go".
- **Lead "green Confirm while proof incomplete (Sierra, 4 of 6)":** confirmed. Evidence: `evidence/ev01-confirm-with-incomplete-proof.png`.
- **Fix:**
  - The decision bar reads the live checklist (`store.checks`). Until it is done, Confirm is outline (not green) and labelled "Confirm · 1 left".
  - Pressing C then shows the missing item ("Still to confirm: No refund arrived outside QuickBooks") and does not change the status.
  - Alternatively, Confirm records the finding but holds it in To review until the tier completes. That needs an orchestrator call, because D2 has no "confirmed, proof pending" status.
- **Files:** `07-reclaim-v3/src/components/DecisionBar.tsx`, `src/useTriage.ts` (`TO()` / `act()`), `src/components/FindingDetail.tsx`.

**B2. Marco's second approval never clears, and he can approve again.**
- **Flow:** Dana drafts the Bayview request and sends it to Marco, who approves on `#/approve/a-bayview`.
- **What happens:**
  - Approvals still shows "Waiting 2" and lists Bayview as "asked today".
  - Revisiting the phone link shows "With vendor" above a live green "Approve and send".
  - The Bayview recovery reads "With vendor · Waiting on Marco · asked today".
  - A second approval would send a second email to the vendor.
- **Cause:** `approvalRows()` hard-codes Bayview as `state: 'waiting'`, and `turn()` checks `asked` before status.
- **Evidence:** `evidence/ev03-bayview-approval-loop.png`, `logs/bayview.log`.
- **Lead "Approvals 1 while Waiting looks empty":** not reproduced on the Harbor path. After Harbor is approved, the nav shows no count and Waiting is empty, which agree. The real count/list fault is this one: the count agrees with the list, and both disagree with what happened.
- **Fix:**
  - Bayview's row state comes from `s.live['r-bayview'].approval`.
  - `turn()` and `steps()` for `r-bayview` handle Approved and With vendor the way Harbor does.
  - `ApprovePage` treats any request whose recovery is past "Ready to request" as already decided.
- **Files:** `src/screens/recoveryStore.ts`, `src/data/recoveries-extra.ts`, `src/screens/ApprovePage.tsx`.

### Majors

**M1. D2 figures are assigned by finding type, not by track.**
- **What is wrong:** Unusual amount is Recoverable (amendment 2), yet its $9,950.00 is counted in **Payments to verify**, which D2 defines as "payments on open Risk findings". Home says so in words: "$12,653.00 across 3 findings · … an unusual bill".
- **The cause is written down:** the code comments in `sample.ts` and `derive.ts` say "figures are per finding type, not per track".
- **Correct figures by track:** Payments to verify = $2,315.00 + $388.00 = **$2,703.00**. The $9,950 belongs to Flagged for review once it is back in Needs review. While it sits in Needs info, D2's "no one has reviewed yet" arguably leaves it out of every figure.
- **Note:** the context file's $12,653.00 predates amendment 2, so the orchestrator must restate it.
- **Evidence:** `evidence/ev02-payments-to-verify-includes-recoverable.png`.
- **Fix:** derive the figure from `track` + status in `src/data/derive.ts`, and drop `Finding.figure` from `src/data/sample.ts`. Reword the Home row in `src/screens/Home.tsx`.

**M2. Figures and lists do not follow actions, so screens disagree.**
- **(a) After a confirm:** confirming Pacific Produce raises Home's Ready to request from $4,060.00 to $6,240.00 ("Pacific Produce and Bayview and Harbor Dairy, not sent yet"). Recoveries still lists 4 recoveries without Pacific, and the toast said it moved there.
- **(b) After an approval:** once Marco approves Harbor, the Harbor page says "With vendor · Outstanding $3,600.00". Home still counts Harbor in Ready to request and says Outstanding is "$4,115.00 With Sierra and Coastline".
- **Cause:** `figures()` reads only triage statuses plus static `recoveries[].outstanding`. `Recoveries.tsx` reads the static array.
- **Evidence:** `evidence/ev05-confirmed-finding-missing-from-recoveries.png`, `evidence/ev04-figures-stale-after-approval.png` (taken after both actions), `logs/interact.log` T11/P1.
- **Fix:**
  - Derive Ready to request, Outstanding and the Recoveries list from one live source: triage statuses plus `recoveryStore` live state.
  - Add a recovery row for each finding confirmed in this session.
- **Files:** `src/data/derive.ts`, `src/screens/recoveryStore.ts`, `src/screens/Recoveries.tsx`, `src/screens/Home.tsx`.

**M3. Send and Approve commit before the 30-second undo window ends.**
- **What happens:**
  - About 1 s after Send on Coastline, the Recoveries count drops from 2 to 1 and the activity reads "sent by Dana", while the toast says "Sending … in 29 s".
  - On the phone, the status flips to "With vendor" under "Approved. Sending in 29 s".
  - Dana's Decided view says "It went out" during Marco's window.
- **Why it matters:** D11's undo window means nothing has left yet. The UI says it has. Undo does restore state correctly (`logs/interact.log`; builders' undo-isolation flow is clean).
- **Evidence:** `evidence/ev10-phone-send-commits-early.png`.
- **Fix:**
  - Add a `sending` state with a `sendAt` time. Show "Approved · sending" and "Sending 10:42" in lists during the window.
  - Commit to "With vendor" when the timer ends, even if the toast or page unmounts.
- **Files:** `src/screens/recoveryStore.ts`, `src/components/Toast.tsx`, `src/screens/ApprovePage.tsx`, `src/screens/RecoveryPage.tsx`.

**M4. Recoveries ignores D2's tabs.**
- **What is wrong:** D2 sets the Recoveries tabs: Ready to request · Approved · With vendor (With vendor, Vendor agreed, Partly returned) · Returned · Closed. V3 has no tabs and instead groups rows by whose turn it is ("Your turn / Waiting on Marco / With vendors"). Statuses still show in the column.
- **Evidence:** `evidence/ev09-recoveries-no-d2-tabs.png`.
- **Fix:** add the D2 tabs with the same `Tabs` component Findings uses. Keep "whose turn" in the Next column, or as a Group option like Findings' "Group: Track". File: `src/screens/Recoveries.tsx`.
- **Founder input:** if the founder prefers the turn grouping, D2 needs amending; it is not the builders' call.

**M5. The Findings table cannot be reached with the keyboard.**
- **What happens:** Tab runs from the toolbar straight to `BODY` (`logs/tabstops`). The rows have no `tabIndex`, and `role="grid"` has no gridcells. Payments, Recoveries and Vendors rows do use `tabIndex=0`.
- **Why it matters:** triage depends on J/K, and D4 says shortcuts are optional, so this is the main work surface failing keyboard users.
- **Also:** the group-band chevrons do nothing.
- **Fix:** give rows `tabIndex=0` with Enter-to-open (or `<a href>` rows), use the right roles, and remove the chevrons or make them collapse. File: `src/components/FindingsTable.tsx`.

**M6. Dark mode cannot be reached.**
- **What happens:**
  - With the OS set to dark, the page stays white: there is no `prefers-color-scheme` rule, and nothing sets `data-theme`.
  - There is no theme preference in Settings, although D9 keeps light/dark as a user preference.
  - Forced with `data-theme="dark"`, it mostly holds: inks 5.9:1, risk box readable.
  - The focus ring keeps a hard-coded `#ffffff` 2 px gap.
  - Canvas `#0e100f` is not the "true black" D9 names.
- **Evidence:** `evidence/ev11-dark-mode.png` (left: OS dark, still light; right: forced dark), `logs/dark.log`.
- **Fix:**
  - In `06-design-principles/tokens.css` (the source; re-copy afterwards): add a `@media (prefers-color-scheme: dark)` block for `:root:not([data-theme="light"])`, and a dark `--focus-ring`.
  - Add an Appearance row in `src/screens/Settings.tsx`.

### Minors

| # | Problem | Fix | File |
|---|---|---|---|
| m1 | "supplier" (banned by D2) appears in the vendor preview and profile subtitle ("Coffee · supplier since 2023") and in the concentration insight ("largest supplier"). `evidence/ev07-supplier-word.png` | "Vendor since 2023"; "largest vendor" | `components/VendorPreview.tsx`, `screens/VendorPage.tsx`, `data/sample.ts` |
| m2 | **Lead confirmed:** Attached shows three record chips on one line (amendment 8). The Harbor body says "Both payment records are attached" but three items are attached (amendment 7). `evidence/ev06-attached-three-chips.png` | Plain text: "Attached: ACH payment Nov 3, check 1044, invoice HD-20931". Body: "Both payments and the invoice are attached" | `components/EmailDraft.tsx`, `data/sample.ts` |
| m3 | **Lead confirmed:** weekend dates. ACH payments fall on Saturdays: Oct 17, Oct 24, Nov 7, Nov 14 (Bayview and Sierra), Nov 21 (INV-3341). The Sierra follow-up was "sent Nov 14, 9:00 AM", a Saturday, which D11 business hours forbid. `evidence/ev08-weekend-send.png` | Move the follow-up to Mon Nov 16. Move the ACH dates to weekdays and recheck the discount-window day counts | `data/sample.ts`, `data/recoveries-extra.ts`, `data/vendors-extra.ts` |
| m4 | Average bill disagrees with paid ÷ bills: Pacific $935.01 vs $971.15, Harbor $1,700.65 vs $1,652.17, Coastline $1,642.27 vs $1,250.00 (each net of its own duplicate or overpayment). The other seven reconcile. `evidence/ev12-vendor-average-bill.png` | Compute `averageBill` like `paidThisYear`, net of the finding | `data/sample.ts` |
| m5 | Northwind's discount-window finding is dated Nov 4, but NL-4471 was paid Nov 5 (ledger 18-4410-2236). "Bills a flat $1,240.00 each week, 20 bills" contradicts weekly billing over 47 weeks | Date Nov 5; say "about every two weeks" | `data/sample.ts` |
| m6 | Home: "Review 8 findings · Starts with the largest", but the queue starts with Pacific $2,180 (newest Recoverable); Golden State $2,315 is larger | "Starts with recoverable findings" | `screens/Home.tsx` |
| m7 | Home: Flagged for review is described as "Duplicates, overpayments and discounts not taken", but it contains no overpayment | Generate the line from the findings it counts | `screens/Home.tsx` |
| m8 | The chart headline "Average bill $2,012.33, up 18% since June" sits over a chart of monthly totals, which rose 23.7% from June to October | Label the chart "Paid each month"; put the average in the reading | `screens/VendorPage.tsx`, `screens/Insights.tsx` |
| m9 | `--ink-4` (2.77:1) used as text: the band's "Search" label (2.51:1 on the sunken fill), the "Invoice copy" missing chip, and failed-check dashes. `evidence/ev13-search-label-contrast.png` | Use `--ink-3` (5.47:1) | `styles/shell.css`, `styles/base.css`, `styles/drawer.css` |
| m10 | Geist Mono loads only from Google Fonts. It renders when online (id width 86.41 = Geist Mono 86.40, against Consolas 79.17) but falls back offline, which is likely what the builder saw. The README says fonts are self-hosted | Self-host the woff2 and add a local `@font-face` | `06-design-principles/fonts/`, `06-design-principles/tokens.css`, `index.html` |
| m11 | D5 tier names are put on Risk findings (Golden State "Full", Valley Fresh "Quick check"). D5 governs proof before asking a vendor for money; Risk follows Needs review → Investigating → Resolved | Call the list "Before paying again"; no tier name | `data/sample.ts`, `components/FindingDetail.tsx` |
| m12 | "3 of 3 checks passed" (Reclaim's checks) sits beside "Quick check 2 of 3 confirmed" (Dana's) in the same drawer. Two different "of 3" counts | "What Reclaim checked: 3 of 3" | `components/VerdictSection.tsx` |
| m13 | A direct link to a Needs info finding (`#/findings/f-sc-unusual`) shows "Not in this list" with dead arrows | Resolve the tab from the finding's status | `screens/FindingPage.tsx` |
| m14 | "then again by check Check 1044" (the chip repeats the word) on Approvals and the phone | "then again by check" + chip, or reword | `data/sample.ts` |
| m15 | Group-band chevrons are inert on Findings and Recoveries (a false affordance) | Remove them or make them collapse | `components/FindingsTable.tsx`, `screens/Recoveries.tsx` |
| m16 | **Lead, partly true.** Toast Undo always undoes the newest decision (`store.undo()` pops the log). Because there is one toast, the visible decision toast is always the newest, so it was not reproducible from a toast (T5). But ⌘Z after another toast has replaced it silently undoes a decision the user can no longer see (T9–T10) | Bind each toast's undo to its `seq`. Show "Undid: Pacific Produce dismissed" on ⌘Z | `App.tsx`, `useTriage.ts` |
| m17 | ⌘K lists the Sierra $6,800 duplicate under "Findings" although it is a recovery | Group it under Recoveries | `components/CommandPalette.tsx` |
| m18 | In the To review tab every row repeats "Needs review" (principle 3: normal is silent) | Hide the Status column when the tab defines the status | `components/FindingsTable.tsx`, `screens/Findings.tsx` |
| m19 | "Matched" is used for CM-1182 ("matched Nov 25", "matched to the request"). D2 reserves Matched for bank-verified returns and shows it as "—" until return matching ships. The context file uses the same word | "Recorded Nov 25", or confirm with the founder (Q5) | `data/sample.ts`, `data/recoveries-extra.ts` |
| m20 | Home lays three D2 figures out as one stage line joined by a progress rule (Ready to request → Outstanding → Returned). The "Found in November" figures sit in one aligned column. Nothing is summed, but the layout invites reading them as one pot, close to the "recovery path" D2 removed. `evidence/ev15-home-stage-line.png` | Founder question Q4; if kept, drop the connecting rule | `screens/Home.tsx` |

---

## Decisions check (D1–D12 and the amendments)

- **D2 vocabulary:**
  - Nouns and statuses are right everywhere except "supplier" (m1) and "matched" (m19).
  - Findings tabs match amendment 3 exactly. Recoveries tabs are missing (M4).
  - Tracks group 5/2/2 (amendment 2): To review shows Recoverable 4 + Needs info 1.
- **Eight figures never added:** no totals anywhere. The footers count ("8 findings", "4 recoveries"). Concentration percentages sum vendor payments, which is not a D2 figure. The figure definitions are wrong (M1) and stale (M2), and the layout is borderline (m20).
- **D5 tiers:** Settings matches the D5 floor and amendment 6 (Quick check for duplicates under $10,000). The tiers are not enforced (B1) and are put on Risk findings (m11).
- **D8 (AI prepares, people send):** satisfied in Ask, drafts and Settings:
  - AI text carries the dashed mark until a person acts.
  - The never-list shows in Settings and under the Ask composer.
  - No AI path sends.
- **D9 (green):** used for one primary per view and for returned money (green ink `#00803a`, 5.06:1, text and dot only). The violation is meaning rather than colour: green Confirm on incomplete proof (B1). "Import payments" is the green primary on Findings and Payments (founder question Q6).
- **D11:**
  - From is `dana@copperkettle.cafe` on every draft.
  - Business hours "Mon–Fri, 9 AM–5 PM" are shown, and `?at=night` schedules "9:00 AM Mon".
  - The undo window is cosmetic (M3), and the sample data contains a Saturday send (m3).
- **D4:** the panel, expand to page, pages for recoveries, and the vendor preview plus profile are all right. Triage auto-advances in place; rows do not jump during a session.
- **D7, D12:** satisfied. No confidence percentages; every verdict is a word plus a sentence plus record chips. Insights are leak-only.

## Data check (recomputed from `sample.ts`)

**Correct:**
- Sierra: $95,342.50 = sum Jan–Nov. Average $2,012.33 = ($95,342.50 − $6,800) / 44. November $22,790 = 9,950 + 6,800 + 2,060 + 2,060 + 1,920. 4.9× = 9,950 / 2,012.33. "Largest by $3,150" = 9,950 − 6,800.
- Discounts: 1% × $4,360 = $43.60; 2% × $1,920 = $38.40; 2% × $3,600 = $72.00; 2% × $1,240 = $24.80. Totals $82.00 and $96.80.
- Live figures: Flagged for review $3,502.00; Ready to request $4,060.00 (3,600 + 460); Outstanding $4,115.00 (3,400 + 715); Returned $3,400.00.
- Concentration shares (23.1%, 12.8%, 10.1%, 6.2%, 6.0%, 41.8%) and the $412,386.40 total.
- Ask answers (Sierra November, "four bills paid twice, three are findings", sources counts).
- Counts: Findings 8 (To review), Approvals 1, Recoveries 2 (Your turn). Each matches its list at load.

**Wrong:**
- M1 (figure by type), M2 (stale after actions).
- m3 (weekends), m4 (three averages), m5 (Northwind date), m6 and m7 (Home copy).

## Visual system

- **Tokens:** clean. No px or hex literals outside `tokens.css`, and the copy matches `06-design-principles/tokens.css` (`diff` identical). No gradients. Shadows only on the drawer, panel, menus and toasts.
- **Type scale:** the sizes in use across 11 routes are 10 (monogram), 12, 14, 16, 20, 28, 40, plus 19.6 (raised cents, 0.7 × 28). Weight 500 is limited to nav, buttons, labels and Settings group titles (`logs/probe.log`).
- **Rows:** Findings 44, group band 36, Payments 36 (measured), drawer facts 28. They match `tokens.md`.
- **Fonts:** Geist loads locally. Geist Mono is computed on the id column and actually renders (width match) when online; see m10.
- **Smuggled boxes:**
  - None of the forbidden kinds: no cards, KPI tiles or badges.
  - Bordered objects are the drawer, the risk box (Golden State only), drafts, Ask's proposal, inputs and menus.
  - The Ask workspace proposal is a dashed box holding dashed chips (a box with boxes), acceptable under amendment 10.
  - Insights rows each carry an outline pill button, making a column of seven pills (busy, not a violation).
- **Dashed mark:** `--ink-3`, 5.47:1 (passes amendment 10). It shows only where confirmed and unconfirmed items mix.

## Interactions

| Interaction | Result |
|---|---|
| J/K/C/I/D, auto-advance | Works. C advances to the next row; I stays in the queue and advances; D opens reasons, with 1–4 picking directly (`interact.log` T1–T8) |
| Undo | The toast restores its decision. ⌘Z undoes the newest decision silently (m16) |
| Drawer → full page | Expand keeps "4 of 8 · To review". Esc returns to the drawer; Esc again closes it |
| ⌘K | Opens with focus in the input; Esc closes |
| `/` | Opens the docked Ask with focus in the input; Esc closes |
| Ask Apply filter | Lands on `#/payments?vendor=sierra&min=5000` with two chips, showing exactly 3 rows |
| Send with 30 s undo | The toast counts down and ends "Sent from dana@copperkettle.cafe". State commits early (M3) |
| Approve / reject / comment | Harbor: all work. Reject needs a reason, with an "Other…" free text. A comment survives undoing the approval. Bayview loops (B2) |
| Sidebar counts after actions | Findings and Approvals follow their lists. Recoveries does not gain a confirmed finding (M2). Bayview stays counted (B2) |
| Pinned decisions | Drawer Confirm at y 847–879 of 900; phone Approve at y 712–756 of 844, 44 px tall |

## V2 root causes: fixed or not

1. **Library defaults with no relation between values: fixed.** The neutrals are one tinted ramp (`#121613` / `#454c47` / `#646b66`). Radii and spacing come only from tokens, and lint is clean. The product has a temperature, though a cool and quiet one.
2. **Hierarchy by weight: fixed.** Every page has a 28 px title at 400. Weights are 400 and 500 only, with 500 kept for nav, buttons and labels. The drawer has one 28 px amount.
3. **No structure above, beside or below: fixed.**
   - A 48 px band with one hairline crosses the sidebar and main.
   - Title, tabs and toolbar share x 248.
   - Home is 960 wide; Settings 640; the Ask column 720.
   - Every list ends in a counting footer.
4. **AI treated as a voice to credit: mostly fixed.**
   - No stars. Verdicts are words with reasons and record chips. The reading sits beside the chart. Drafts are inline objects. Ask is docked, not floating.
   - Left over: the verdict column is still named after the speaker ("Reclaim's check", by amendment 10), and credits recur: "Proposed by Reclaim", "Note drafted by Reclaim", "Written by Reclaim".
   - Fewer and quieter than V2, but the root cause is not gone. See Q3.
5. **Decisions not anchored: half fixed.** The decisions are pinned and sit straight after the verdict (measured above), but they are not tied to the proof (B1), and on the second approval not tied to state (B2). V3 anchors the button but not the rule.

Side by side with V2 (`evidence/ev14-v2-v3-findings.png`): the same skeleton (sidebar, list, right drawer), with V3 adding the title row, tracks, status glyphs, the pinned bar and a proof ledger. The gain is real, but it is a refinement of the same layout, not a new one.

## Identity verdict

**It reads as Mercury plus Linear, with Attio's panel and Perplexity's document, not yet as Reclaim.** Cover the green "C" mark and the green buttons, and nothing on Findings, Payments or Vendors says Reclaim:

| Element | Source it reads as |
|---|---|
| Floating rounded drawer with a 28 px amount | Mercury |
| Grey group bands, glyph statuses, underline tabs | Linear |
| Monochrome bar chart with the reading beside it | Mercury Insights |
| Docked panel | Attio |
| Ask workspace | Perplexity |

**The Reclaim-owned objects are real but few:**
- the two-payment proof ledger with `=` between matching cells (the best signature in the product);
- returned money in green ink;
- the dashed "not yet confirmed" mark;
- the bordered risk box.

The seven custom nav icons are too quiet to register.

**Ramp does not dominate.** Its influence is in workflow only, as asked: the approval list-and-detail, the pinned decision bar with key hints, the one tinted risk box, and the evidence summary on Marco's page. None of Ramp's visual identity shows.

## Weaknesses that need the founder, not a fix

- **Q1. Brand.**
  - The mark is a placeholder "C" square.
  - Without a display face or one owned graphic device, V3 will keep reading as Mercury plus Linear.
  - Decide whether to invest in the proof ledger as the signature (bigger, used on Marco's phone and in the request email), or in a display face for titles and amounts (tokens.md question 2).
- **Q2. Figure definitions.**
  - Does a finding in Needs info still count in Flagged for review or Payments to verify?
  - The context's $12,653.00 predates amendment 2; restate the canonical figures (M1).
- **Q3. Crediting the AI.** Amendment 10 mandates the "Reclaim's check" header, which re-creates part of V2 root cause 4. Keep the speaker's name, or call it "Check result" as principle 8 first said?
- **Q4. Stage line on Home.** Is Ready to request → Outstanding → Returned allowed as a stage line, or is it the "recovery path" D2 removed (m20)? The same applies to the Sierra recovery's step line, where Returned and Outstanding ($3,400 each) sit side by side at 20 px, as amendment 9 prescribes.
- **Q5. "Matched" vs D2.** The context's "CM-1182 matched Nov 25" collides with D2's Matched figure, which is not available yet (m19).
- **Q6. Primary on list pages.** Is "Import payments" the primary action on Findings and Payments? It takes the one green slot on the page where triage is the actual job.
- **Q7. Confirm semantics.** If B1's fix should let Dana record a finding before its proof is complete, D2 needs a status for "confirmed, proof pending".
- **Q8. Dark mode.** Should dark be true black (D9's words) or `#0e100f`, and does dark ship at launch?

---

Appendix: raw working notes are in `logs/working-notes.md`; renders are in `shots/`; scripts are in `scripts/`.
