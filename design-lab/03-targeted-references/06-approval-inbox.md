# 06 · Approval inbox (approver side, including the phone approval, D10)

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin web scale E: 1.333; iOS E: 3x; Ramp 39 M: 1.60x (calibrated, `review-phase2.md` §2.3).

## What the Reclaim screen must do

Example: Harbor Dairy Co., HD-20931 $3,600.00 paid Nov 3 (ACH) and Nov 10 (check 1044), Ready to request, waiting 2 days.

- Marco opens it from an email on his phone and decides **in seconds** (D10).
- Show: the amount with its D2 label ("Ready to request"), vendor, the verdict ("Real duplicate") with two reasons and record chips (ACH Nov 3, Check 1044 Nov 10), "Quick check by Dana ✓".
- Show **the exact email that will be sent**: From dana@copperkettle.cafe, To, Subject, body, attachments (D8, D11).
- Sticky footer: **Approve and send** (primary, full width) over **Reject ▾** with reasons; "Sends from dana@copperkettle.cafe · 30 seconds to undo"; night approvals wait for business hours (D11).
- Desktop: an Approvals list (one row per waiting request, age, who prepared it) with the same decision panel.
- Approvers are free and see only this plus a small read-only money summary.

## Primary reference

**`01-reference-library/ramp/39-ai-request-approver-recommendation.png`** (Ramp approver view of a $25,000 request; workflow reference). Scale M: 1.60x, so 1478 img ≈ 924 CSS.

Take:
- **Order.** Eyebrow "$25,000.00 for Amazon Web Services" → large regular title → "Requested 31 minutes ago by Oscar Martinez" → tabs → a single tinted **Recommendation** block: a bold verdict sentence first ("Approve pending normal IT/Security and Legal review."), then **Findings** as bullets with yellow/green dots → Details (Entity, Vendor links) → **footer bar**: Comment `C` · Ask Ramp · Reject (outlined, red) · Approve ⌘↵ (filled).
- **Measurements.** Recommendation block 1153 img = **720 CSS** wide; footer 100 img = **62 CSS** tall with a hairline above (M: y 1550 img); Approve 252×64 img = **157×40 CSS**; the key hint lives on the button.
- **Behaviour.** The verdict and its reasons sit directly above the decision; Ask is a peer of the decision, not a popup.

Do NOT take: Ramp's green Approve fill and red outline Reject (Reclaim: one `#00fd74` fill, Reject as outline with risk-ink text); the bold sentence (P1: 400, the verdict is a 15 px heading instead); emoji-like dots (use the status ink); Ramp's 40 px title (scale disputed, ratios only).

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/airwallex/22-ios-request-approve-reject.jpg` | The **phone** decision: title, amount, "Card request · Sam Lee · date", status chip, label/value details, then **pinned full-width Approve (filled) over Reject ▾ (outlined)**, visible without scrolling | Purple; centred title stack; bold 20 px labels |
| `01-reference-library/mercury/51-ios-payment-request-sheet.jpg` | Mercury's phone money sheet: one large amount with **raised cents** ($10.60), the counterparty above it, label/value rows (Due on, Account), attachments row, a one-line consequence note at the bottom | Three tinted pill actions in a row (Marco needs one primary, not three equals) |
| `01-reference-library/linear/10-inbox-split-preview.jpg` | **Desktop inbox**: list of waiting items (two-line rows: title, reason, age right-aligned; selected row filled) beside the full item with activity; the shape for the Approvals page | Notification-style icons; Linear issue properties rail |
| `01-reference-library/airwallex/20-ios-my-tasks-up-to-date.jpg` | Empty and done states stay calm: "You're up to date" per category; one counted entry "1 · Review spend requests ›" | Card stack on grey; heavy bold |
| `01-reference-library/ramp/55-email-draft-bill-ready-for-review-chrome-panel.png` (added after acquisition B, 2026-12-03) | The **email entry point** an approver acts from: "Action required" eyebrow, one-line title ("A draft bill is ready for review"), one sentence, a bordered summary row ("$12,500.00 for HeyGen · David Jiang · Due Oct 18, 2026 →") and one full-width button. Marco's approval email should read this plainly | Chartreuse button; Ramp logo header; the Chrome side panel beside Gmail |
| `01-reference-library/supplementary/09-aboard-web-approval-flow-panel-comment-modal.jpg` (supplementary, pattern only) | Approve **with an optional comment**, and the approval chain as steps (Requested by ✓ → awaiting) | Its visual style (outside the brief) |
| `01-reference-library/rillet/25-ai-accruals-register-kpis-needs-review.png` | Status filter chips with counts ("All 3 · Needs Review 2 · Approved 0 · Posted 1") above a register whose rows end in **edit / approve / undo** icon actions, plus small KPI tiles including "AI Generated" and "Pending Approval": a compact approver queue on a ledger | Purple brand; docs callout bubbles; tiny 10-px type of the docs capture |

Late additions from acquisition B (2026-12-03): Rillet 25. Primary unchanged.

## Principles that apply

- **P12:** decision pinned in a sticky footer on desktop and phone; verdict directly above; key hint on Approve (desktop).
- **P11:** verdict labelled by what it says ("Real duplicate"), reasons end in record chips; no confidence %.
- **P9 / P1:** amount `title` 28 / 400 with raised cents and its D2 label; vendor as a 15 px line; one size jump.
- **P5:** Approve and send is the only green fill.
- **P10:** Reject is outline; danger never filled.
- **P6:** the email is a bordered draft card (r 12, `--line`), not page text.

## Reclaim-specific needs no reference covers

- **The outgoing email as the thing being approved**, with From/To/Subject: Ramp and Airwallex approve money movements, not messages (Stripe 33's invoice review modal is the nearest, desktop only).
- **Send delay and business-hours hold** after approval (D11): "Approved · sends 9:00 AM Monday · Undo".
- **Nudge** from Dana's side ("Marco · 2 days · Nudge").
- Approver arriving from an email link with no app chrome: Ramp 55 shows the email, but no reference shows the signed-link page it opens.

## Recreation candidate

**`01-reference-library/ramp/39-ai-request-approver-recommendation.png`** · scale M: 1.60x (1478×1650 img). Regions: `regions/39-ai-request-approver-recommendation.json`.

```json
[{"name":"header","x":160,"y":15,"w":1150,"h":345},
 {"name":"tabs","x":160,"y":405,"w":1155,"h":67},
 {"name":"recommendation-box","x":160,"y":548,"w":1153,"h":692},
 {"name":"recommendation-sentence","x":185,"y":650,"w":1100,"h":160},
 {"name":"findings-list","x":185,"y":825,"w":1110,"h":390},
 {"name":"details","x":110,"y":1320,"w":700,"h":200},
 {"name":"sticky-footer","x":0,"y":1550,"w":1478,"h":100},
 {"name":"reject-button","x":841,"y":1568,"w":157,"h":64},
 {"name":"approve-button","x":1010,"y":1568,"w":252,"h":64}]
```

Recreate at 924×1031 CSS, DPR 1.6. Most important: `recommendation-sentence`, `findings-list` rhythm and `sticky-footer`. This is the one Ramp screen on the shortlist, for the approval decision (workflow), not for Ramp's look. The phone layout should be validated separately against `airwallex/22` in Phase 6.

## Gaps still unfilled

- **Mercury, Linear and Attio have no approver-side approval screen** in the library (searched in Phase 1 and 3); the brief products' visual language has to be carried onto a Ramp/Airwallex workflow.
- No approval **page** reached from an email link (Ramp 55 shows only the email itself).
- No captured approve → undo window on a phone.
