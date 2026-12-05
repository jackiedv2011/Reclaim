# D8: How much the AI may do on its own

Decided November 28, 2026.

## Decision

**The AI prepares work; people send it.** The AI may draft requests and follow-ups, read vendor replies, and propose status changes. Anything that contacts a vendor or changes a money figure needs a person's click.

| The AI does on its own (undoable) | The AI proposes, a person confirms | The AI never does |
|---|---|---|
| Attach a vendor reply to the right recovery | Draft a first request (goes to the approver, D10) | Dismiss a finding |
| Set a reminder date | Draft a follow-up (goes to the preparer, or the approver if the company requires it, D10) | Mark money as returned |
| Pre-fill known facts for proof (D5) | Read a reply and suggest a status, for example "Vendor agreed, credit" | Change vendor or bank details |
| | | Email anyone who isn't already the vendor's contact on that recovery |

## Why

- It delivers most of the time saving while a person stays responsible for every vendor email and every number.
- It keeps the D11 promise: "Nothing reaches a vendor without your approval, and it always comes from your own email address."
- It matches the system as built: the AI can only propose, and automatic sending is switched off.
- It's the supervised pattern Ramp uses for its AI agents: the agent prepares, a person decides, and a reason is recorded.

## Rejected options

- **The AI only suggests.** It saves too little time to justify a paid plan.
- **Full autonomy.** It breaks the D11 promise.
- **Autopilot with rules** (the AI sends follow-ups without a click) is **not part of this decision**. It may be reconsidered later, for follow-ups only and never for first contact, if there is evidence that people send most AI follow-ups unedited. It would need its own decision.

## What the customer experiences

- Home shows a short list of ready work: "Follow-up to Sierra is ready", "Sierra replied: looks like Vendor agreed, credit". Each item is one click to review and confirm.
- Everything the AI did is visible in the recovery's Activity, marked as the AI's, and the small automatic chores can be undone.
- On Free there is no AI (D6). The same steps are done by hand, with deterministic reminders.

## Effects on other decisions

- **D10 (refined):** vendor-facing AI proposals follow the same approval rules as a person's work. Internal proposals go to the preparer. Earlier wording that "whatever the AI proposes goes to the approver" is narrowed to vendor contact only.
- **D5:** nothing is proposed until the proof tier is complete. The AI may pre-fill proof, but a person confirms it.
- **D11:** an AI-drafted request goes out only after approval, with the undo window and business hours.
- **D2:** "Vendor agreed" and "Returned" change only when a person confirms. "Returned" also needs a matched bank record.
- **D7:** ready work needs a clear home: Home's list and the Approvals queue.

## What to measure

- The share of AI drafts sent unedited, lightly edited or rewritten. This is the evidence for any later autopilot decision.
- How often people reject the AI's status suggestions on replies.

## Implementation notes (for later)

- Proposal-only jobs, the approvals queue and inbound reply proposals already exist on the server. Automatic external AI stays off.
- The "never" list should be enforced on the server, not only hidden in the interface.
