# D4: Side panel or full page

Decided November 28, 2026. Option C, with the founder's adjustments.

## Decision

**Each kind of thing opens in the shape that fits its work.**

| Object | Opens as | Why |
|---|---|---|
| **Finding** | Side panel beside the list, with **Expand to full page** | Findings are quick decisions. Keeping the list in view makes triage fast. Hard cases get room when needed |
| **Recovery** | Dedicated full page | A recovery is a weeks-long conversation with a vendor: email thread, timeline, replies, returns, reconciliation |
| **Payment** | Side panel | Payments are looked up for context, not worked on |
| **Vendor** | **Quick-preview side panel** from any list, plus a **dedicated full-page profile** | The preview answers "who is this?" without leaving the page. The profile holds the vendor's intelligence, spending analytics, payment history and recovery history |

Every finding, recovery, payment and vendor has its own link, whichever way it opens.

On a phone, side panels take the full screen. The owner's approval page (D10) is a separate single screen.

## Triage

- **Auto-advance.** In triage mode, confirming or dismissing a finding moves to the next one.
- **Undo.** Each confirm or dismiss shows an Undo for a few seconds, and the change can still be undone from the finding afterwards.
- **Manual navigation** always works: next, previous, or picking any row from the list.
- **Keyboard shortcuts are optional and discoverable.** Arrows move between findings, with single keys for Confirm, Needs info and Dismiss. Shortcut hints appear on buttons and tooltips, and a "?" shortcut lists them all. Nothing depends on them; everything works with a mouse.

## Why

- Sorting findings and running a recovery are different kinds of work, so they get different layouts.
- The list-plus-drawer pattern matches Ramp, where bills and expenses open in a side drawer with an expand option.
- Faster triage means more findings get confirmed, which leads to more recoveries and earlier upgrades (D6).

## Rejected options

- **A side panel for everything.** Recoveries get cramped.
- **A full page for everything** (today). Triage is slow and people lose their place.
- **A user toggle.** It doubles the design work for little gain.

## Effects on other decisions

- **D5:** the proof checklist fits the finding panel. Standard and Full tiers fit too, because most facts are pre-filled.
- **D7:** the finding panel has room for the second-look card. The recovery page holds the AI's reply notes and drafting.
- **D12:** the full vendor profile includes spending analytics for that vendor. That commits Reclaim to at least vendor-level spend analysis. D12 now decides how far beyond that it goes.
- **D3 and D9:** decide how closely the drawers follow Ramp, and how they look.

## Implementation notes (for later)

- One shared side-panel component with expand, links and keyboard handling, reused by findings, payments and vendor previews.
- Today's case page, with its action buttons halfway down, becomes the expanded finding view. Its recovery parts move to the recovery page.
