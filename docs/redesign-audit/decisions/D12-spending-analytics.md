# D12: Spending analytics

Decided November 28, 2026. Amends D6 for Insights.

## Decision

**Leak-focused insights.** Company-wide views are shown only when they point at money leaking or about to leak. Every insight links to the payments behind it and says which months of data it covers.

| In scope | Out of scope |
|---|---|
| Price creep by vendor (average bill rising without a change in how often they bill) | Budgets |
| Unusual amounts over time | Departments |
| Early-payment discounts taken vs missed | Forecasts |
| New vendors, and vendors whose bank details changed | Custom report builders |
| Spend concentrated in a few vendors | Company-wide spend by category |
| Duplicate risk by vendor | |
| Vendor profiles (D4): spend, monthly bills, recurring series and recoveries for one vendor | |

## Why

- It answers the owner's question after the first recovery: "Is this still happening?"
- It gives a reason to come back, and to keep paying, between recoveries.
- It uses data Reclaim trusts: payments, amounts, dates and terms. It doesn't need categories, which come from the accounting system and are often half "Uncategorized".
- It avoids competing with the reports in QuickBooks and the spend tools in Ramp, which customers already pay for.

## Rejected options

- **Vendor profiles only.** Useful patterns stay hidden unless someone goes looking.
- **Full spend analytics.** It would be a different product, built on categories Reclaim doesn't control.

## Rules for every insight

- **Wording:** an insight never accuses. No "fraud", "overcharged", "owed" or "all clear". It says what changed in the covered records, for example "Sierra's average bill is up 18% since June".
- **Coverage:** each insight states the months it covers and flags missing months.
- **Separate from recovery money (D2):** spend figures have their own names, such as "Paid to vendors". They are never added to recovery figures or shown as if they were money to recover.
- **Links, never acts (D8):** an insight links to payments and findings. It never creates a finding or contacts a vendor by itself.
- **Quiet charts (D9):** one accent, thin lines, no dashboard of colorful tiles.

## Defaults set with this decision (can be revisited)

- **Plans (amends D6):**
  - Free: vendor profiles, monthly payment totals, and recovery figures by check.
  - Paid: company-wide leak insights.
- **No company-wide category view.** Recorded categories may appear as a plain field on a payment, labelled "as recorded in QuickBooks".
- **Monthly email:** an optional monthly insights summary for the owner on paid plans. In-app is the default.

## Effects on other decisions

- **D1:** insights look across every import, which the company root makes possible.
- **D6:** the Insights row in D6 is updated to match the plan defaults above.
- **D7:** Ask Reclaim answers simple spend questions and points to insights and vendor profiles for the detail.

## Implementation notes (for later)

- These already exist on the server behind a flag, with no screen yet:
  - spend by vendor, category and month;
  - the data-coverage summary;
  - vendor profiles with baselines;
  - nine insight rules with a refresh job.
- No scheduler runs today, so insights only refresh when something triggers a refresh. Monthly insights need the job scheduler started.
- There is no chart library in the app yet.
