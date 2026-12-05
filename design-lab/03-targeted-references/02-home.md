# 02 · Home dashboard

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

- Tell Dana what needs her today, in order: 9 findings to review, Harbor Dairy's request waiting on Marco for 2 days ("Nudge"), Coastline Paper Goods' follow-up draft ready, Golden State bank change (Risk).
- Show the D2 money figures that matter **each as its own labelled fact, never as a row to add up**: Flagged for review $3,962.00, Ready to request $3,600.00, Outstanding $4,115.00, Returned this year $3,400.00 (the only green-ink figure).
- Show recoveries in flight (Sierra: vendor agreed, $3,400.00 of $6,800.00 back).
- Close with the data line: "QuickBooks Online · synced 6:00 AM · 1,284 payments · 61 vendors".
- A 28 px title at top-left; width capped at 960 (P13).

## Primary reference

**`01-reference-library/mercury/48-home-money-movement-top-spend.jpg`** (Mercury Banking Home, "Money movement").

Take:
- **Structure.** A titled section ("Money movement" + period pager ‹ Sep 2026 ›), two cards side by side, each led by **one labelled figure** (Money in $15.54, Money out −$39.78) with raised cents, then a short ranked list ("Top spend": avatar, name, amount on one right edge, "View all"), then a quiet "Last 3 months average" with a tiny bar sparkline. Below, a "Transactions" section with pill filters and a short table.
- **Measurement.** Figures are regular weight with cents at ~73% raised (TYP §3); the ranked list runs at ~37 CSS pitch (E: 28 img rows at 1.333); content column is centred like Mercury 24 (922 CSS).
- **Behaviour.** Every list ends in "View all" rather than growing.

Do NOT take: the two cards as a matched pair of big numbers that invite addition (D2: Reclaim figures are set alone with their D2 label); the indigo/green money colours; masked balances.

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/rillet/19-launchpad-home-aura-prompt-snapshot-needs-action.png` | The **"Needs action"** list: one line per kind of work with a right-aligned count and an arrow ("Journal entries pending approval 8 →"). This is the spine of Reclaim Home (findings to review, requests waiting on approver, drafts ready) | The "SNAPSHOT" metric grid with uppercase eyebrows and huge `$839K ≈`; Aura prompt as the page hero; docs callouts |
| `01-reference-library/attio/16-home-ask-attio-meetings.jpg` | Greeting + one card of today's things with **actions in place** ("Prep meeting", "Ask Attio" on the card): Reclaim's "Draft ready · Review" and "Ask Reclaim about this" belong on the row they concern; empty "Tasks 0" handled with one calm line and one button | The chat composer as the first thing on Home (D7: AI is built into pages first) |
| `01-reference-library/airwallex/20-ios-my-tasks-up-to-date.jpg` | Empty categories stay visible with a calm "You're up to date" line instead of vanishing: Reclaim Home on a quiet day ("No findings to review") | Card-per-category boxes on grey; heavy bold titles |
| `01-reference-library/mercury/24-home-new-shell.jpg` | Home's page head: 28-ish regular title top-left, one row of pill actions (Reclaim: Import payments, Run checks), "Customize" at the right; cards on a 922 CSS column | Balance chart card (Reclaim has no balance) |
| `01-reference-library/ai-products/glean/17-home-prepared-for-you-root-cause-card.png` | Home that opens on **one prepared item** under the greeting and command bar: a single card, small preview, title naming the account, one-line cause ("had an outage. Created a root cause analysis with the timeline..."). The model for Home's top finding: one item the system did the work on, not a feed | The empty centred chat-first page (Reclaim Home is a queue + money page, C21); the brand sidebar; video frame scale (E: ~0.7x, proportions only) |

Late additions from acquisition B (2026-12-03): Glean 17. Primary unchanged.

## Principles that apply

- **P9 / D2:** each money figure `heading` 20 / 400, raised cents, with its 13 px `--ink-2` D2 label; never four equal stat cards. Returned in `#00803a`.
- **P13:** Home max 960 centred; ends in the sync footer line.
- **P8:** the work list rows carry a 32 px action button, so pitch 48.
- **P10:** only the bank-details-changed row gets a Risk tag; normal rows are plain.
- **P2:** one 28 px title ("Home" or the company name).
- **P11:** "Follow-up drafted" is plain status text on the row; the AI glyph sits on the draft itself, not on Home.

## Reclaim-specific needs no reference covers

- Showing several D2 figures that must **not** look summable. Mercury pairs two, Rillet tiles six; nobody shows "different kinds of money" side by side with a visual reason not to add them. Phase 6 must invent the layout (separate labelled facts, different rows or a sequence).
- The "waiting on someone else" state with an age ("Marco · 2 days · Nudge").
- Free plan's "one open recovery" limit (D6) stated without a locked or blurred preview.

## Recreation candidate

**None separately.** Home's craft is covered by the shell recreation of `01-reference-library/mercury/24-home-new-shell.jpg` (its `page-title`, `action-pills` and card regions, `regions/24-home-new-shell.json`). If a second Home pass is needed, use `mercury/48-home-money-movement-top-spend.jpg` (E: 1.333) with regions for the two money cards (≈ `{x:1210,y:75,w:300,h:220}` and `{x:1525,y:75,w:300,h:300}`) and the transactions table (`{x:1210,y:395,w:615,h:235}`); not on the Phase 4 shortlist.

## Gaps still unfilled

- No reference Home is a **work queue + money** page; the closest (Rillet 19) is a docs image with callouts. Glean 17 adds the single prepared item, not the queue.
- No Home that shows an item waiting on another person with an age and a nudge action.
