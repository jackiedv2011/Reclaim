# Reclaim V3: initial direction for founder review (Phase 7)

2026-12-04. This is the stopping point the brief asked for: the V3 direction is presented here, and nothing moves forward until you have reviewed it. V2 and production are unchanged: nothing in `src/`, `server/` or the V2 mockups was edited, and nothing is committed.

## 1. See it

**Working preview** (synthetic data, front end only):

```
npx vite --config design-lab/07-reclaim-v3/vite.config.ts
```

Open http://localhost:5540. The repo's `.claude/launch.json` also has an entry named `reclaim-v3`.

**Routes:**
- `#/home`, `#/findings`, `#/findings/:id`
- `#/recoveries`, `#/recoveries/:id`
- `#/approvals`, `#/approve/:id` (Marco's phone page; view it at 390 px)
- `#/payments`, `#/vendors`, `#/vendors/:id`
- `#/insights`, `#/ask`, `#/settings`

**Try these:**
- **Triage:** on Findings, J/K moves, C confirms (locked until the proof checks are ticked), I marks Needs info and D dismisses. Each action has Undo.
- **Navigation:** `/` opens Ask Reclaim beside any page, and ⌘K opens search.
- **Ask:** on Ask, "Apply filter" opens Payments already filtered.
- **Send:** on a recovery or the phone approval, Send has a 30-second undo, and nothing reads as sent until it ends.
- **Dark mode:** Settings → Appearance.

**Screenshots of every screen and state:** `07-reclaim-v3/screens/` (about 70, including a `dark-*` set).

**Start with these six:**

| What | File |
|---|---|
| Home | `07-reclaim-v3/screens/home.png` |
| Findings with the drawer (proof ledger, locked Confirm) | `07-reclaim-v3/screens/confirm-locked.png` |
| Recovery workspace | `07-reclaim-v3/screens/recovery-sierra.png` |
| Marco's phone approval | `07-reclaim-v3/screens/approve-phone.png` |
| Ask Reclaim workspace | `07-reclaim-v3/screens/ask.png` |
| Vendor page with Ask docked | `07-reclaim-v3/screens/vendor-page-ask.png` |

## 2. Comparisons

All in `comparisons/`, listed with captions in `comparisons/index.md`. Rebuild them with `py -3 design-lab/tools/phase7_compare.py`.

- **V2 vs V3** (`comparisons/v2-v3/`, 7 pairs): shell and Home, Findings, drawer, recovery, approvals (phone), vendors, Ask. V2 had no Payments, Insights, Settings or desktop Approvals screen to compare.
- **Reference vs recreation** (`comparisons/ref-recreation/`, 9 pairs): the high-fidelity rebuilds from Phase 4. All 9 passed independent review in Phase 5.
- **Reference vs Reclaim V3** (`comparisons/ref-v3/`, 13 pairs): one per experience. Each says what was taken from the reference and what was deliberately not taken.

The recreations and the reference screenshots are third-party material, so they stay inside design-lab only. They must not be published or shared outside.

## 3. The direction in one paragraph

V3 is a quiet ledger. The structure comes from Mercury, Linear and Attio. The workflow comes from Ramp, which does not set the look. AI shows up as the objects it produces, never as a chat:
- a verdict word with one sentence and its sources;
- a drafted email with a dashed edge until a person edits or sends it;
- a proposed filter you accept;
- a reading beside a chart.

Green means two things only: the one primary action on a page, and money proven back.

## 4. The twelve rules

Full text in `06-design-principles/principles.md`. The amendments in `06-design-principles/amendments.md` override it.

1. Rank by size and place, never by weight or by boxes.
2. Separate by surface and space. Draw a line only at a real edge, and never put a box around a group.
3. Normal is silent; only an exception earns structure.
4. Green is the button, and the money that came back (amendment 1, from D9).
5. Money is set like money, and different kinds of money never line up to be added.
6. The window is one object, with a top, a width and an end.
7. Row height comes from what the row holds, and repeats exactly: 36, 44, 48 or 64.
8. AI output takes the shape of the thing it produces.
9. A verdict is a word, one sentence and its sources, never a percentage.
10. Machine output is marked until a person confirms it.
11. The decision sits next to the verdict and never scrolls away.
12. AI prepares, people send.

## 5. Design decisions, and why

- **Findings is a grouped ledger, not a dashboard.** The rows are grouped by D2 track: Recoverable, Risk, Prevention. The tabs are D2's. The footer gives a count, never a money total. V2's flat list with a dotted "Reclaim's read" column gave every row the same weight. *(Mercury 01, Linear group bands)*
- **The drawer floats over the list instead of pushing it aside.** You keep your place while reviewing. It expands to a full page when the case needs room. The decision bar is pinned to the bottom, and Confirm stays locked until the proof checks for the finding's D5 level are done. *(Mercury 02; Ramp 39 for the pinned decision)*
- **The two-payment proof ledger is the signature object.** The two payments sit side by side, with an "=" between matching values. It is the one element that only Reclaim has.
- **Ask Reclaim is a panel that makes room, not an overlay or a chatbot.** It sits beside the page at 360 px and the page reflows. The full workspace is a document: the question as the title, the answer in a 640 px column, sources on the right. Proposals stay dashed until accepted. *(Attio 27, Perplexity 05)*
- **Recovery is one page per vendor case.** It has a step line with the amounts, the email draft as a single object, and activity below. Send goes from your own mailbox, within business hours, with a 30-second undo (D11). *(Linear 19)*
- **Marco's approval is a phone page.** It shows the evidence summary first, then Approve and send, Reject (with reasons, including "Other…") and Comment. *(Ramp 39, workflow only)*
- **Money:** the eight D2 figures are never added together. Returned money is ink green `#00803a`, as text or a mark only. Status words stay neutral.
- **Type and space:** Geist at 12/14/16/20/28/40, with 14 for body text. Nav rows sit 40 px apart. Rows are 36/44/48/64. Buttons are pills, while inputs and nav items have a radius of 8. Surfaces are neutral with green-black ink. Every value is a token in `06-design-principles/tokens.css`, with its source in `tokens.md`.
- **Settings is one column of rows separated by rules**, with no boxes around groups. Proof levels below the D5 minimum are shown but disabled. The "Always a person" rows have no control.

## 6. How it was made and checked

| Phase | What happened | Where |
|---|---|---|
| 1 | Reference screens collected from Mobbin and others, saved locally | `01-reference-library/` |
| 2 | Studies of type, spacing, colour, components, interaction and the AI layer, with measurements; V2 critique | `02-design-studies/` |
| 3 | 13 experiences mapped to references | `03-targeted-references/` |
| 4 | 9 high-fidelity recreations built as real layout, not tracings | `04-coded-recreations/` |
| 5 | Independent fidelity review: all 9 pass | `05-fidelity-validation/` |
| 6 | Principles, tokens and components; independent critique and amendments; working preview; integration; independent review; fixes | `06-design-principles/`, `07-reclaim-v3/` |
| 7 | Re-review and this package | `09-phase7-review/` |

**Reviews of the preview:**
- **First independent review:** 2 blockers, 6 majors and 20 minors (`review/v3-review.md`). The blockers were Confirm ignoring the proof checklist, and an approval that never cleared. The majors included figures grouped by finding type instead of track, figures not updating after actions, Send counting as done during the undo window, missing Recoveries tabs, Findings rows unreachable with Tab, and dark mode unreachable.
- **Fix pass:** all of them fixed except two kept for you (m19, m20).
- **Re-review** (`re-review/re-review.md`): V3 is ready to present once two new majors are fixed. The reviewer checked every original item with fresh scripts:
  - 24 fixed;
  - 2 partly fixed;
  - 2 left for you (m19, m20);
  - none regressed.
  
  Every route ran with no console errors, and the type check was clean.
- **The two new majors were fixed afterwards:**
  - Pressing C straight after ticking the last proof box did nothing.
  - The email draft could still be edited or discarded during the 30-second send window. A discarded email still went out.
- **Final fix pass:** it also covers the re-review's minors and checks the major fixes with the reviewer's own scripts. Results:
  - The reviewer's scripts confirm all three major fixes. The one script still printing FAIL wants a Discard button during the send window, and that button no longer exists there.
  - Every minor is fixed except n9 (below).
  - 71 routes ran with no console errors and no banned words, and the regression sweep (15 checks) passed. The type check is clean.
  - Evidence: `07-reclaim-v3/verify/rr/`. I checked the reject follow-up and Home myself.

## 7. Known weaknesses

- **Identity is the weakest part.** Both reviews say V3 is coherent, but it reads as Mercury plus Linear, with Attio's panel and Perplexity's answer layout. Take away the green and the "C" mark and nothing says Reclaim. The proof ledger, green for returned money, the dashed "not yet confirmed" mark and the risk box are Reclaim's own, but there are few of them. The seven custom nav icons are too quiet to register. A real brand mark, a display face or a stronger signature is brand work, not something the preview can solve.
- **The brand mark is a placeholder:** a green "C" square.
- **Charts and icons are approximate.** The bar charts are hand-built, and the icons mix lucide with a small custom nav set.
- **It's a front-end prototype.** It uses one sample company and no network. Some figures exist only in the preview (Insights' discount-capture counts, and the $412,386.40 paid to all vendors).
- **Some parts of the preview don't follow what you do during a session:**
  - Vendor pages read recovery statuses from the sample data, so they don't follow approvals made during the session.
  - Ask's answers are pre-written, so "What is waiting on someone else?" doesn't change after an approval.
  - After Marco decides, Dana's "Sent to Marco" notice still shows an Undo that now does nothing.
- **Not tested:** narrow widths below desktop (apart from the phone approval page), real screen readers, and performance.
- **The dark canvas is `#0e100f`, not true black** (see question 11).
- **Geist Mono for the QuickBooks ids was copied from another of your projects** (`Projects/software dev/narrow/assets/fonts/`, OFL licence included). Say if that's not OK.

## 8. Questions for you

Each one has a default in the preview that is easy to reverse.

**Brand and look**
1. **Primary button:** bright green (the default, from D9) or ink black?
2. **Identity:** invest in the proof ledger as the signature (bigger, and used on Marco's phone and in the request email), add a display face for titles and amounts, or commission a brand mark? Without one of these, V3 keeps reading as Mercury plus Linear.
3. **Dark mode:** true black, as D9 words it, or `#0e100f`? And does dark ship at launch?

**Words**

4. **Verdict words:** keep Holds up · Doubtful · Can't tell for every check?
5. **Crediting the AI:** the "Reclaim's check" column header (from amendment 10) names the AI as a speaker again, which was one of V2's problems. Keep it, or use "Check result"?
6. **"Matched":** the sample says the CM-1182 credit was "matched Nov 25", but D2 reserves Matched for returns verified against the bank, which isn't built yet. Change it to "Recorded"?

**Money and workflow**

7. **A Needs info finding:** does it count in Flagged for review or in Payments to verify? The preview leaves it out of Flagged for review and keeps it in the others. By track, Payments to verify is $2,703.00, not the $12,653.00 in the context file.
8. **Confirm before the proof is complete:** should Dana be able to record a finding before its checks are done? The preview says no. A yes needs a new D2 status, "confirmed, proof pending".
9. **The stage line on Home:** Ready to request → Outstanding → Returned. Is it allowed, or is it the "recovery path" D2 removed? Nothing on it is added up.
10. **Recoveries tabs:** the preview now has D2's tabs, with "whose turn" as a grouping option. If you prefer grouping by whose turn as the main view, D2 needs amending.
11. **The primary action on list pages:** "Import payments" takes the one green slot on Findings and Payments, where triage is the real job. Keep it there or demote it?

**Small deviations from the reference map**

12. **The vendor page has its own "Ask about Sierra" button**, though the map kept Ask only in the app's top bar. **Settings sits on the page edge** instead of Linear's centred column with row icons, so it lines up with every other page. Keep both?

## 9. Library map

`design-lab/README.md` and `STATUS.md` explain the whole library for a fresh session. `08-lessons-learned/README.md` records what went wrong and how it was corrected: Mobbin's per-capture scale, global SSIM being misleading, recreations needing real layout, saving as you go.
