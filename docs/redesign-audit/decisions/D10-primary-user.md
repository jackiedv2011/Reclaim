# D10: Who the primary user is

Decided November 28, 2026. Settles D10 from the redesign audit (`../README.md` §13) and amends D6 (`D6-free-plan-gating.md`) for approvers.

## Founder answers

| Question | Answer |
|---|---|
| Primary user at launch | **A preparer plus an approving owner.** Whoever keeps the books does the work, and the business owner approves contacting vendors, mostly from email or phone |
| Does an approver need a paid seat? | **No.** The approver role is free on every plan. People who prepare work are the paid teammates |

## The two people

| | Preparer | Approver |
|---|---|---|
| Who | In-house bookkeeper, office or finance manager, or the owner when working alone. Onboarding's "I keep the books" / "I run finance" (`src/onboarding/Onboarding.tsx:23-26`) | The business owner, or whoever owns vendor relationships. Onboarding's "I own it" |
| Does | Imports payments, reviews findings, gathers evidence, writes and sends requests, logs replies, records returns, reconciles | Approves or rejects contacting a vendor, with the exact email in front of them. Comments. Reads the figures |
| Where | Desktop, in working sessions | Email and phone, in seconds |
| Lands on | **Home**: the task queue | **Approvals**: what's waiting for them, plus a read-only summary of recovery figures |
| Plan | First preparer on every plan; more preparers are paid (D6) | Free on every plan, unlimited |

**When one person does everything,** which is common at the start, the preparer approves their own request. The approval step still shows the exact email, recipient, attachments and amount, because approval is bound to the exact text (`server/approvals.ts`). The step offers "Send to someone else to approve" with an invite. Nothing forces a second person.

## What needs the approver

Version 1 keeps this narrow:

- **Default:** sending a recovery request to a vendor (first contact). This is the step the product already treats as the customer's decision, with the "already known?" disclosure and recipient confirmation.
- **Company settings, off by default:**
  - follow-ups to the vendor;
  - closing a recovery with nothing returned;
  - dismissing a Risk finding ("Bank details changed").
- **Later (D8):** autopilot and AI proposals land with the approver, through the same Approvals queue.

**Separation of duties.** A company setting, "A second person must approve vendor requests". It switches on automatically when the first approver joins, and the preparer can switch it off. The server check already exists (`server/approvals.ts:290`, "Someone other than the person who prepared this must approve it"). It does nothing today only because every tenant is a single-user fixture (`server/tenant.ts:42`).

## The approver experience (P1)

1. **Email with the full preview.** It shows recipient, subject, full body, attachments, amount and a two-line evidence summary, with **Review and approve** and **Reject** buttons.
   - The buttons open the approval page; they never approve straight from the inbox.
   - A forwarded email must not be able to authorize a vendor contact, so the page asks for sign-in: a magic link if there is no session.
2. **Approval page, phone-first.** One request per screen with Approve, Reject (reason required) and Comment. Next and previous move through a queue when there are several.
   - This follows Ramp, which runs approvals across inbox, mobile, email and Slack and requires a reason on every agent approve or reject (`../research/ramp-core-product.md` §7, `../research/ramp-ai-and-agents.md` §2.9).
3. **Approver navigation.** Approvals, then a read-only Home summary (the D2 figures: Ready to request, Outstanding, Vendor agreed, Returned), then Settings → Notifications. Nothing else.
   - This mirrors Ramp's role-based navigation, where visible items follow permissions (Verified, [navigation for admins](https://support.ramp.com/ramp-navigation-for-admins)).
4. **Who acts next, always visible.** Every recovery and approval says whose turn it is ("Waiting on Dana to approve · 2 days"). The preparer can nudge once a day.

## Collaboration: now vs later

| P1, needed for two people | P3, later |
|---|---|
| Invite an approver (email invite and magic link) | Several preparers with assignees and workload views |
| Approval routing to the approver, with notifications | Routing rules by amount, vendor or check |
| Reject with reason; comments with @mention in the recovery's Activity | Multi-step approval chains (N of M) |
| "Waiting on" on recoveries and approvals | Viewer and auditor roles beyond approver |
| Separation-of-duties setting | Slack approvals |
| Approval digest email (daily, opt-in; the notifications and digest backend exists, `server/jobs/**`) | Firm view: one person across many client companies |

## What this does to the other decisions

- **D6 (amended):** "Teammates" means extra preparers, and they are paid. Approvers are free and unlimited on every plan, Free included. The one-open-recovery limit is unchanged.
- **D1:** The company root makes this possible. The tenant becomes the organisation with its memberships (`server/tenancy.ts`), no longer the user's own ID.
  - Firms serving many clients are not a v1 audience.
  - The model allows them later, because one person can belong to several companies, which adds a company switcher. No portfolio home.
- **D8 (autonomy):** whatever autopilot proposes goes to the approver, not the preparer.
- **D11 (vendor contact):** still open, and now sharper.
  - After the owner approves, who sends? Recommended: the request goes out from the preparer's connected Gmail automatically once approved, and the preparer is told.
  - The alternative leaves a manual Send step for the preparer, which adds a hop.
- **Onboarding:** no invite step at sign-up; that is friction before value. The invite is offered at the first "Approve request" moment: "Approve it yourself, or send it to the owner."

## Code changes these decisions require

Listed for planning only; nothing has been changed.

1. **Two tenancy systems become one.** Replace the single-user fixture in `server/tenant.ts` (tenant = `user.id`) with the organisation and membership model in `server/tenancy.ts` everywhere approvals, cases and the AI gateway resolve a tenant.
2. **Add an `approver` role.** Read findings, recoveries and figures; decide approvals; comment. No import, editing or settings. Add it to `TENANT_ROLES` and `ROLE_PERMISSIONS`, with the approval-decide permission the approvals service already requires (`../research/ai-infrastructure-inventory.md` §2).
3. **Invitations** by email with magic-link sign-in. The first accepted approver switches on separation of duties.
4. **Approval notifications** with the full preview, and a responsive approval page. Today's approvals card shows only recipient and subject; the full body must be shown before approval.
5. **Comments and @mentions** in a recovery's Activity.
6. **"Waiting on"** derived from the approval and recovery state, and a once-a-day nudge.
7. **Seat counting** for D6 counts preparers only.
