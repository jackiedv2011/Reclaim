# 05 · Recovery workspace (full page, D4)

Phase 3 reference map, 2026-12-03. Paths relative to `design-lab/`. Mobbin scale E: 1.333.

## What the Reclaim screen must do

Example: Sierra Coffee Supply, INV-3305 $6,800.00 paid twice.

- Name the case at the top (vendor, what happened) with the one next action on the title row.
- Show the recovery as a **visible sequence** (D2 path): Requested Nov 4 → Vendor agreed Nov 18 → Returned $3,400.00 (CM-1182 matched Nov 25) → Outstanding $3,400.00 expected on the December invoice. The returned segment uses the accent fill; Returned figure in `#00803a`.
- The correspondence: request sent from Dana's own email 9:00 AM (D11), AI-drafted follow-up Nov 14, Priya's reply Nov 18. **Drafts shown in full** before send, with Send · Edit · Discard (D8).
- Activity history with people and Reclaim as actors ("Suggested by Reclaim · confirmed by Dana").
- A right rail of facts (vendor, finding link, amounts, contacts).
- Business-hours sending and an undo window (D11).

## Primary reference

**`01-reference-library/linear/19-project-overview-update-progress.jpg`** (Linear project overview).

Take:
- **Structure.** Main column M: 352–1360 img = **756 CSS** + right rail 1406–1900 img = **370 CSS** (P13: 720 + 48 + 280 in Reclaim). Title block (icon, 22-ish regular title, one-line description), a properties row of chips, then a **"Latest update"** card: health chip "On track", author, time, a two-line message, and a **structured diff** of what changed (Priority No priority → Urgent, Target date Not set → Apr 15th), then milestones with % and dates.
- **Rail.** "Progress" with Scope / Started / Completed counts over a small chart, then **Activity** (icon, actor, verb, date) with "See all".
- **Measurements.** Header hairline M: y 66 img; tabs row 70–120 img; one title, everything else 13–15 px.

Do NOT take: the inset canvas frame (C20); the burn-up chart (Reclaim shows a 4-step money sequence, not a scope chart); coloured priority glyphs; avatars as emails.

## Supporting references

| File | Take | Do not take |
|---|---|---|
| `01-reference-library/stripe/10-payment-detail-timeline-details-rail.jpg` | The money object page: amount header with a state tag ("Partial refund"), **Recent activity as a dot timeline** on a 1 px rule (filled current, hollow past), each event with a dated link, "Add note"; a **Details rail** of label/value pairs with no rules; "Payment breakdown" as a small statement (amount − fees = net) | Stripe's purple; monospace IDs everywhere; bold amount |
| `01-reference-library/ramp/17-partial-payments-status.png` | **Partly returned** as a labelled 3-segment progress bar with "Remaining amount $3,221.23 / $6,442.46" and a numbered list of the payments under it: the direct precedent for Returned $3,400.00 of $6,800.00 (workflow only) | The olive/yellow fill; huge type (scale unverified) |
| `01-reference-library/attio/19-ask-attio-drafted-email.jpg` | The AI draft as a **card** (subject + first line) followed by "You can review and edit it before sending" and follow-up suggestions: D8 in one screen | Chat as the place the draft lives (Reclaim puts the draft card in the recovery's activity) |
| `01-reference-library/attio/39-sequence-editor-step-ai-content-delivery.jpg` | Request + follow-up cadence: **sending window 10:00–17:00, business days only**, exit criterion "Reply received", AI-written text marked inline with a small "✦ AI content" token, not a box (D11) | The sequence-builder canvas; "not yet published" banner styling |
| `01-reference-library/ramp/54-ai-ask-ramp-drafted-negotiation-email.png` | A **drafted vendor email** written in plain sentences with the figures in bold, one paragraph per ask (rate, discount, credit for overbilling: "$1,500 USD less"), a deadline, beside the brief whose evidence bullets link to their sources; the thumbs and copy row under the draft. The model for the recovery claim email body | Ask Ramp composer chrome; the renewal-negotiation framing (Reclaim asks for money back, not a better price); sending from the panel (Reclaim requires a named sender and review, D5) |

Late additions from acquisition B (2026-12-03): Ramp 54. Primary unchanged.

## Principles that apply

- **P13:** main 720 + gap 48 + rail 280; running text max 640; the page ends with the draft card or composer.
- **P2:** `title` 28 (or `entity` 40 for the vendor name) with the next action on the title's centre line.
- **P11:** draft shown in full; the glyph sits on the draft until Dana edits or sends it; AI credits in words.
- **P3:** activity as dots on a 1 px `--line-subtle` rule, no row rules; one rail grammar (label 96, pitch 28).
- **P5 / "money-back moment":** the returned segment and dot are the accent fill; Returned in ink green; nothing else green.
- **P12:** Send is the one filled button; send-delay toast "Sending to Sierra in 30 s · Undo" (C7).

## Reclaim-specific needs no reference covers

- **The money sequence** (Requested → Vendor agreed → Returned → Outstanding) with amounts per step; Ramp shows a status bar without money per step, Stripe a breakdown without steps.
- **Two-credit agreements** ("two credits of $3,400.00, second on the December invoice"): an expected future return with a date.
- **Sending from the customer's own mailbox** with replies matched back automatically (D11); no reference shows "From: dana@copperkettle.cafe" on an outgoing draft in a case page.
- Night approvals waiting for business hours, shown as a scheduled state.

## Recreation candidate

**`01-reference-library/linear/19-project-overview-update-progress.jpg`** · scale E: 1.333. Regions: `regions/19-project-overview-update-progress.json`.

```json
[{"name":"sidebar","x":0,"y":0,"w":310,"h":1200},
 {"name":"header","x":310,"y":10,"w":1600,"h":57},
 {"name":"tabs","x":310,"y":70,"w":500,"h":50},
 {"name":"title-block","x":370,"y":215,"w":980,"h":110},
 {"name":"properties","x":370,"y":340,"w":880,"h":140},
 {"name":"latest-update","x":352,"y":495,"w":1010,"h":600},
 {"name":"update-diff","x":375,"y":735,"w":460,"h":360},
 {"name":"right-rail","x":1406,"y":100,"w":494,"h":1050},
 {"name":"progress-chart","x":1410,"y":235,"w":480,"h":560},
 {"name":"activity","x":1410,"y":810,"w":490,"h":330}]
```

Most important: `title-block`, `latest-update` (card, health chip, diff), `right-rail` width and `activity` rhythm.

## Gaps still unfilled

- No reference shows an **email thread with the vendor inside a case page** (Attio 35 lists emails as a record tab; no reply is shown inline). Ramp 54 covers the drafted first email only.
- No captured send-delay toast ("Sending in 30 s · Undo").
- The money-sequence progress line has no direct visual precedent.
