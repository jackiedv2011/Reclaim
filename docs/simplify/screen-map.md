# Reclaim screen map (2026-11-28)

Measured live in the app on the test account's real audit (sierra-ledger, 15 findings), at an 800 px wide window.
"Screens tall" is page height divided by the window height. "Dollar figures" counts every `$` amount printed.

The flow Reclaim exists for: **Find → Ask → Track → Confirm** (find money owed, ask the vendor for it,
follow the reply, confirm it came back). Anything that serves none of these steps is noise on the main path.

## What each screen asks of you

| Screen | Screens tall | Sections | Fields to fill | Buttons | Dollar figures | Words | Serves |
|---|---|---|---|---|---|---|---|
| Overview | 4.8 | 9 (flag tape, open money, payment days, up next, by type, activity, progress, top vendors) | 0 | 61 | 38 | 596 | Find (mostly repeated) |
| Findings | 3.1 | 3 (list, timing chart, by kind) | 3 | 38 | 27 | 588 | Find |
| **Case: new finding** | **6.2** | **11** | **37** ("Still needed (19)") | 15 | 15 | 807 | Find → Ask |
| **Case: with the vendor** | **6.4** | **15** | 9 | 25 | 30 | 1,026 | Ask → Track |
| Recoveries | 2.1 | 9 (path chart, follow-up tape, approvals, needs action, 4 stage boards) | 0 | 9 | 11 | 245 | Track |
| Reports | 3.3 | 6 | 0 | 7 | 15 | 416 | (after the fact) |
| Audits | 2.6 | 6 | 0 | 5 | 3 | 365 | Find (setup) |
| Settings | 4.3 | 16 | 13 | 35 | 0 | 571 | — |
| Plans | 2.6 | 6 | 0 | 3 | 0 | 408 | — |

## The three problems the numbers show

1. **The case page is the product, and it is the heaviest screen.** A new duplicate payment asks 37 questions before
   Reclaim will write to the vendor: 8 yes/no checks each with "where you checked", a source and a person for the
   company, the supplier ID, the bill and every payment. Several of those answers are already in the imported
   ledger (invoice number, bill amount, payment IDs) and are pre-filled but still shown as fields to confirm.
2. **The same money is shown over and over.** One $6,800 case appears 6 times on Recoveries and 30 dollar figures
   appear on its case page. Overview prints 38. None of them says what to do next.
3. **AI is a set of buttons beside the work, not the thing doing it.** "Draft with AI", "Read it with AI",
   "Read with AI" and "Ask Reclaim" each sit next to a panel the rules already filled, each with its own consent
   panel. The one "Next step" card that does say what to do is in the right sidebar, below "Ask Reclaim".

## Case page, section by section (case with the vendor)

| Section | Keep, fold or cut | Why |
|---|---|---|
| Header (vendor, status, amount) | Keep | Who and how much. |
| Payments chart | Fold into Details | Proof, not action. |
| Fact tape | Fold into Details | Same facts as the chart, as text. |
| Why it was flagged | Keep, one line | The reason in a sentence. |
| Amount | Fold | Repeats the header. |
| With the vendor (request, follow-ups, status form) | Replace with the next-step card | Its form becomes one AI-prepared action. |
| Vendor replies | Replace with the next-step card | The latest reply's meaning is the action; the list moves to Details. |
| Documents | Fold into Details | Supporting proof. |
| Evidence / Before asking the vendor | Replace with the next-step card for new findings | See "Evidence" below. |
| Money timeline, Activity | Fold into Details (one "History") | Audit trail. |
| Ask Reclaim | Fold into the next-step card as "Ask about this case" | One AI surface, not two. |
| Next step (sidebar) | **Promote to the top of the page** | It is the page's purpose. |
| Decision | Merge into the next-step card | Deciding is the next step for a new finding. |
| Approvals (on Recoveries) | Show on the case it belongs to, inside the next-step card | Approve where the context is. |

## Evidence: keep the gate, stop making people type it

The evidence gate (src/recovery/eligibility.ts) is what makes a request defensible, so it stays as it is.
What changes is who fills it:

- Facts already in the ledger or an uploaded document are **pre-filled and cited by Reclaim** ("Imported ledger,
  row 35"), shown as a short list with one "These are right" confirmation, not 20 separate fields.
- The checks Reclaim cannot know (refunds, credits, voids, reversals) become **one-tap questions**, with AI reading
  any uploaded bank statement or vendor statement to suggest the answer and cite the line.
- The person confirming is the signed-in user; their name is filled in, not typed.

## Where AI does the work (instead of a button)

| Step | Today | Proposed |
|---|---|---|
| Find | Rules flag; "Ask Reclaim" explains on request | The case opens with a plain one-line explanation already written. |
| Decide | 37 fields | Pre-filled facts + 4 one-tap checks, AI suggests answers from documents. |
| Ask | Form, then "Draft with AI", consent panel, approve, send | The email is already drafted when you open a confirmed case. Read it, send it. |
| Track | Reply list, "Read it with AI", approvals on another page | "Sierra will credit $6,800 by Dec 15." [Accept] on the case. |
| Confirm | Settlement form | "Did $6,800 arrive?" [Yes] [Not yet]. |

Consent moves to a single plain sentence the first time AI is used, covering every task; the guarantees
(names hidden, every call logged, nothing sent or changed without approval) stay and live in Settings → AI.

## Other screens

- **Overview:** one figure ("You may be owed $X"), the next three things to do, and nothing else above the fold.
  The 8 other sections fold into Reports.
- **Recoveries:** a single list of cases with their next step. The path chart, tape and four boards repeat it.
- **Settings:** 16 sections; appearance, density, accent and overview-section toggles can move behind "Customize",
  which already exists in the sidebar.
