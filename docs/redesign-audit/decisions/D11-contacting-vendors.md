# D11: How requests reach vendors, and how replies come back

Decided November 28, 2026.

## Decision

**The customer connects their company email once. When a request is approved, it goes out from their own address, and the vendor's reply comes back into Reclaim automatically.** Sending by hand stays available for anyone who prefers it or won't connect a mailbox.

Two protections come with it:

- **Undo window.** For a short time after approval the send can be cancelled, as in Gmail.
- **Business hours.** An approval made at night goes out the next business morning, in the customer's time zone.

## Why

- It fits D10. The owner's approval is the moment the request leaves, so there is no gap between approving and sending.
- Vendors see an email from the customer they already deal with. A request that looks like it comes from an outside collections firm can strain relationships the owner cares about.
- Replies landing on the recovery keep the figures true without anyone retyping them.

## Rejected options

- **Sending by hand only** (today). Approving and sending are disconnected, and tracking depends on the bookkeeper remembering. It remains a fallback.
- **Sending from a Reclaim address** on the customer's behalf. It reads as a third party chasing money, is more likely to be ignored or marked as spam, and breaks the promise that Reclaim never emails a vendor.

## What the customer experiences

- Setup is one connection step: "Send requests from your email". Reclaim asks only for permission to send, not to read the whole inbox.
- The owner approves, the email leaves from the company address, and the recovery moves to "With vendor".
- The vendor's reply appears on the recovery. On paid plans AI reads it and suggests what it means ("Vendor agreed to a credit"); on Free the customer tags it themselves (D6).
- If a vendor replies in a way Reclaim can't catch, such as a new email thread, the bookkeeper can still log it by hand.

## Effects on the business and other decisions

- **Public promise changes** from "Reclaim never emails a vendor" to: "Nothing reaches a vendor without your approval, and it always comes from your own email address."
- **Microsoft Outlook support** is needed for customers outside Google. How urgent depends on what the early customers use. Open question for you.
- **D5:** because approving sends, the proof must be complete before the owner sees the request.
- **D8:** automatic follow-ups become possible, but stay subject to approval rules.
- **Business model:** the mailbox connection makes Reclaim stickier, and captured replies make the "Vendor agreed" and "Returned" figures more reliable.

## Implementation notes (for later)

- Gmail sending exists today with a send-only permission. Approval needs to trigger the send, honouring the undo window and business hours.
- Reply capture uses the inbound email system that already exists on the server but isn't shown in the product yet.
- Outlook would be new work.
