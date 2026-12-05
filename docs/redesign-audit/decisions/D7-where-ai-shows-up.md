# D7: Where AI shows up

Decided November 28, 2026.

## Decision

**The AI is built into the pages first, with a docked "Ask Reclaim" panel for questions.**

| Where | What the AI does there |
|---|---|
| Finding | **Second look**: a plain verdict with reasons, for example "No credit memo found · not a split payment · same bank reference on both" |
| Recovery | **Draft with AI** for requests and follow-ups. Under each vendor reply, a suggested status to confirm (D8) |
| Home | Ready work the AI prepared: "Follow-up to Sierra is ready" |
| Approvals | Anything vendor-facing the AI drafted, with its evidence summary (D10) |
| Ask Reclaim | A docked panel that opens from any page, for questions that span pages: "How much have we paid Sierra this year, and is that normal?" |

There is no separate "AI suggestions" inbox and no chat-first workspace.

## Rules for every AI surface

- **No confidence percentages.** The AI gives a plain verdict with its reasons. "87% likely" invites false precision about money.
- **Always show sources.** Every AI note or answer links to the payments, bills or emails it used.
- **One consistent marker** for AI-written content, so people can tell AI text from their own data. Its look is part of D9.
- **D2 vocabulary only.** The AI uses the same names for figures and statuses as the rest of the product.
- **Free (D6):** each AI spot says plainly what it would do and that it's on paid plans. No fake or blurred output.

## Why

- Actions stay next to their evidence, so nobody has to bounce between a chat and the page.
- Questions that span pages still get a place to be asked.
- No third queue: proposals already go to Home and Approvals (D8, D10).
- This matches Ramp. Its agents act inside the expense or bill, and Ask Ramp is a docked assistant.
- Reclaim reads as an accounting tool with AI in it, not an AI wrapper around a ledger.

## Rejected options

- **Built into pages only.** There would be nowhere to ask questions that span pages.
- **A chat area leads.** It separates actions from evidence.
- **An inbox of AI proposals leads.** It duplicates Home and Approvals.

## Defaults set with this decision (can be revisited)

- **Design now, ship in order** (amended by the founder, November 28). Ask Reclaim and the whole AI experience are designed now, alongside the built-in AI, as one system. That covers the docked panel, its sources, its marker and how it links into findings, recoveries and vendors. The built-in AI ships first, but the order things ship in does not decide the product's structure. Screens are laid out from the start with Ask Reclaim's place in them.
- **Approvers:** they see the AI evidence summary on approvals. Ask Reclaim is for preparers at first, because the approver's view stays deliberately small (D10).
- **No confidence scores**, even if some customers ask for them.

## Effects on other decisions

- **D4:** the finding view needs room for the second-look card beside the proof checklist.
- **D9:** defines the AI marker's look.
- **D12:** Ask Reclaim can answer simple spending questions without committing to a full analytics section.

## Implementation notes (for later)

- No screen uses the intelligence layer today. The built-in surfaces are the first to connect to it.
- The deterministic second look and evidence summary stay free (D6). Only the parts that call the model are paid.
