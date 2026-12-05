# D5: How much proof before asking a vendor for money

Decided November 28, 2026.

## Decision

**Proof is tiered by risk.** What a person must confirm depends on how likely it is that the request could be wrong. Anything Reclaim already knows from the imported data is pre-filled, so the person confirms it instead of typing it.

| Tier | What the person confirms | Used for |
|---|---|---|
| **Quick check** | Both payments cleared · No refund or credit since · Not one bill paid in parts | Exact duplicates under $10,000 · Unclaimed discounts |
| **Standard** | Quick check, plus the bill and both payment references (pre-filled where known) | Possible duplicates · Overpayments · Exact duplicates of $10,000 or more |
| **Full** | Standard, plus a written note on what was checked and where | Unusual amounts · Anything Reclaim marks as ambiguous |

**Companies can make the rules stricter, never looser.** For example, "Always use Standard over $2,000". The tiers above are the floor.

## Why

- Today a duplicate needs 20 confirmations, whatever its size and whatever Reclaim already knows. People give up, or email the vendor outside Reclaim where nothing is tracked.
- Wrong requests are most likely for near-duplicates and unusual amounts, so that is where the care goes. Where the evidence is obvious, the busywork goes away.
- Pre-filled facts keep the confirmation honest: the person checks real data rather than filling in a form for its own sake.
- Allowing only stricter rules means no customer can set things up so that they end up embarrassing themselves with a vendor.

## Rejected options

- **Strict for everything** (today). It's safe but slow, and most findings never become requests.
- **One "I've checked this" box.** The owner would approve on trust, and the first wrong request would damage faith in the product.
- **AI gathers the proof** as the base rule. Free has no AI (D6), and money claims shouldn't rest on evidence the AI gathered with nobody checking it. AI pre-filling stays available on paid plans as a speed-up on top of these tiers. The person still confirms.

## What the customer experiences

- In the example, Dana at Copper Kettle Café has a $6,800 exact duplicate from Sierra Coffee Supply. She confirms three facts in about two minutes, down from about twenty today.
- The owner's approval email (D10) shows the confirmed facts as a short evidence summary.
- Each finding shows its tier and what is still missing, for example "2 of 3 confirmed".

## Defaults set with this decision (can be revisited)

- **$10,000** separates Quick check from Standard for exact duplicates. One fixed number at launch, not scaled by company size. Revisit once real request outcomes exist.
- **No loosening**, even for experienced users. Revisit only if experienced users strongly object.
- **Unclaimed discounts use Quick check.** The evidence is usually just the payment date and the vendor's terms.

## Effects on other decisions

- **D11:** approving sends immediately, so the tier must be complete before a request can go to the approver.
- **D10:** the approval email and page show the confirmed facts.
- **D8:** no automatic action can happen until the tier is complete.
- **D4:** a 3-item checklist fits a side panel.
- **D6:** every tier can be completed by hand, so Free works fully without AI.

## What to measure

- Time from finding to approved request, by tier.
- How often vendors dispute a request (wrong requests), by tier. If Quick check disputes rise, raise the bar or lower the $10,000 line.

## Implementation notes (for later)

- Today's evidence gate for a claim requires every field for every duplicate. It becomes tier-driven, with each check type mapped to a tier and an amount threshold.
- Facts available from the import (payment dates, amounts, references, cleared status) are pre-filled and shown as "from your data".
- A company-level stricter-rules setting lives in Settings → Checks.
