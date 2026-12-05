**Decided:** leak-focused insights only; vendor profiles free, company-wide insights paid. See `decisions/D12-spending-analytics.md` |

November 28, 2026. Scope: the signed-in workspace at `/audit` (and the entry flow into it), benchmarked against Ramp. Nothing in the application was changed.

## How to read this folder

| Path | What it is |
|---|---|
| `README.md` | This report: findings, ratings, proposed architecture, decisions |
| `screenshots/` | 67 captures at 1440×900 (plus 768 and 375 wide), named by page. Index at the end of this report |
| `research/ramp-core-product.md` | Ramp's real product UI, from about 45 Ramp help-center articles, verified vs interpreted |
| `research/ramp-ai-and-agents.md` | How Ramp puts AI into the product (Policy Agent, AP Agents, Accounting Agent, Ask Ramp), about 49 sources |
| `research/mobbin-finance-patterns.md` | Mobbin screens from Mercury, Stripe, Airwallex, Navan, Xero, Shopify Bill Pay and others, about 70 links |
| `research/frontend-code-audit.md` | Code-level design-system audit with file:line evidence |
| `research/ai-infrastructure-inventory.md` | Every AI and intelligence capability in the repo and whether any screen uses it |

### Method and limits

- The app was driven headlessly at 1440×900 with Playwright against the local Vite server (`localhost:5174`, API on `:8790`). Two modes were used:
  - **Guest**, through "Try the sample audit without an account". This is the real Free-plan experience a new visitor gets.
  - **Local**, the repo's own design-review entry (`demo/index.html`), which mounts the workspace without an auth context. That gives Growth entitlements, so every finding and the full recovery lifecycle are visible.
- One duplicate case was taken end to end: evidence review, confirmation, request, approval and simulated send. Test values were typed by the script.
- **Not rendered:** the surfaces that need a signed-in account (AI settings and consent, the approvals card, vendor replies, case documents, the case assistant, Gmail send, checkout). I did not create an account in the shared dev database. Those surfaces are assessed from code (`research/ai-infrastructure-inventory.md`).
- Some full-page captures (`*-full.png`) taken after scrolling show the sticky sidebar and top bar partway down the page. That is a capture artifact, not a product bug.
- **Ramp evidence:** Mobbin has no Ramp screens on web or iOS (checked directly). Ramp claims here come from Ramp's help center and blog, and are marked **Verified** with a URL. My own reading is marked **Interpretation**. Ramp's internal visual specs (row heights, exact type scale) are not public and are not claimed.

---

## 1. Executive summary

Reclaim has a rigorous engine and an honest money model, but it is presented as a set of dashboards rather than a place to work.

The deterministic detection, the evidence gate, the separation of "flagged", "requested", "agreed" and "returned", and the refusal to call anything "owed" are better than most finance software. The interface hides all of that behind three problems.

1. **It is organized around charts, not work.** Every page opens with large KPI tiles and bespoke visualizations. The Overview shows the same "open money by kind" breakdown four times: a stacked bar, a donut, a bar list and the "Flag tape". The one thing the user needs, the next decision, is a small list below the fold. Ramp's Home went the other way: it replaced the inbox with a task feed and moved charts to a secondary module ([Ramp: Introduction to Homepage](https://support.ramp.com/introduction-to-homepage)).
2. **Its numbers disagree with each other, which is fatal for a finance product.** On one sample audit:
   - The same pool of "money we might get back" is called "Evidence-supported possible requests: $0" (Overview), "Recovery candidates: 0" (Findings tab) and "To decide: $13,610, 5 cases" (Recoveries).
   - "Needs review" is $21,639 in the Overview chart legend but $18,174 everywhere else (the legend folds security alerts in).
   - The same check is "Missed early-payment discount / DISC" on Findings and "MISS" on Audits.

   A controller who spots one of these stops trusting every figure.
3. **The core workflow is a 4,456-pixel form, and its next action goes missing.** Opening a duplicate payment lands on a full page:
   - A chart and a "Fact tape" take the first screen.
   - Then comes a 20-field evidence form, all fields shown at once.
   - Its "Your decision" buttons open a modal that repeats the same three choices.
   - After you confirm, the side rail says "Approve recovery" but has no button. The approval controls are somewhere in the middle of the page.

   Nothing here is a list-plus-drawer. There are no bulk actions, no assignees and no vendor object anywhere in the product.

Meanwhile most of the AI and intelligence layer exists only on the server: the attention queue, spend, vendor profiles, insights, the account assistant, business memory, jobs, notifications, evidence summaries and the "second look". **No screen imports any of `src/intelligence/**`** (`research/ai-infrastructure-inventory.md` §0). The redesign is not a reskin. It is the moment to give that layer a home.

**Verdict: overall 3.8/10.** Strong foundations, prototype presentation. The recommended direction is a near-clone of Ramp's operating model:

- a task-first Home;
- lifecycle-tabbed tables with drawers;
- first-class Vendors and Payments;
- an account-wide Approvals queue;
- AI that does its first pass before anyone asks, with a docked "Ask" panel instead of a chat page.

Copy Ramp's information architecture, layout, density and interaction patterns freely. Keep Reclaim's own name, mark, accent colour and a licensed typeface; Ramp's Lausanne typeface and lime-on-ink brand are the only parts worth not cloning.

### The ten problems that matter most

| # | Problem | Severity |
|---|---|---|
| 1 | Money figures and labels contradict each other across pages (§5.1) | Critical |
| 2 | Next action disappears in the case flow: rail says "Approve recovery" with no control (§4.4) | Critical |
| 3 | Navigation is scoped to one "open audit" via a switcher; there is no account-wide view of findings, cases or vendors (§3) | High |
| 4 | Overview leads with four KPI tiles (three read $0 on first run) and four redundant charts; the decision queue is below the fold (§4.2) | High |
| 5 | Findings is a 72px-row card list, not a table: no selection, bulk actions, column control, saved views or drawer (§4.3) | High |
| 6 | Case evidence form shows 20 required fields at once, duplicated by a 20-line "Still needed" list (§4.4) | High |
| 7 | Most of the AI and intelligence layer is invisible; the visible AI is disabled until after approval, which contradicts its own spec (§7) | High |
| 8 | No vendor or payment management surface: vendors appear only as a table in Reports (§4.6) | High |
| 9 | Three visual languages across login, onboarding and workspace, and two token systems in code (§6) | Medium |
| 10 | Terminal styling (monospace "tapes", uppercase codes, zero-padded "05 to decide", DUP/NEAR/OUTL chips) reads as a dev tool, not a ledger of money (§6) | Medium |

---

## 2. Product and feature inventory

What exists today, and where:

| Capability | Where it lives today | State |
|---|---|---|
| CSV/XLSX ledger import, column mapping, QuickBooks import | "Start an audit" dialog; onboarding step 4; Audits → "Add records" | Shipped |
| 8 deterministic checks: exact duplicate, near-duplicate, overpayment, unclaimed discount, missed discount, bank-account change, amount outlier, shared invoice number | Run on import; listed on Audits "Check coverage" | Shipped |
| Findings list with kind tabs, decision filter, sort, search, CSV export | Findings | Shipped |
| Case: evidence chart, fact tape, "why flagged", evidence gate form, decision | Finding detail (full page) | Shipped |
| Recovery lifecycle: request build, customer approval and disclosure, send (Gmail or manual), vendor replies, follow-ups, partial settlements, credits, reopen, reconciliation | Case page sections + Recoveries board | Shipped |
| Internal-review path for risk and prevention findings | Case page | Shipped |
| Reports: totals, monthly paid chart, by check, every vendor | Reports | Shipped |
| Audit list, coverage, sources | Audits | Shipped |
| Plans and upgrade, Stripe checkout (test mode) | Plans, upgrade dialog, `/checkout` | Shipped |
| Preferences: theme, accent, density, cents, sidebar, Overview section order | Settings and the Customize sheet (duplicated) | Shipped |
| Find palette (pages and findings only) | `F` / Ctrl+K | Shipped |
| Guided tour, 9 sections | Auto-opens on first workspace visit | Shipped |
| AI: consent, on/off, invocation log | Settings (signed in) | Shipped |
| AI: "Draft with AI" request wording | Case request panel, disabled until approval | Shipped, gated |
| AI: vendor reply classification, document fact extraction | Case page (signed in) | Partial |
| Approvals queue (pending only, recipient and subject only) | Card inside Recoveries (signed in) | Partial |
| Case assistant (rule-based, one case, one turn) | Case page (signed in) | Shipped |
| Attention queue, spend analytics, vendor profiles, baselines, 9 insight rules, account assistant, business memory | `src/intelligence/**`, `/api/intelligence/*` behind `RECLAIM_INTELLIGENCE_API=1` | Backend only |
| AI second look, evidence summary | `server/documents/**` | Backend only |
| Jobs, scheduler, notifications, digest | `server/jobs/**` (scheduler never started) | Backend only |
| Inbound vendor-reply email | `server/inbound/**` | Backend only |
| Recovery Autopilot modes (Manual / Guided / Autopilot) | `plans/RECLAIM_V2_PRODUCT_AND_PRICING_SPEC.md:1800-1817` | Docs only |

### How the features relate today

```
Ledger file ──► Audit (one file = one audit, chosen in the top-bar switcher)
                  │
                  ├─► 8 checks ──► Findings (per audit)
                  │                  ├─ recoverable ──► evidence gate ──► Case ──► approval ──► send ──► replies ──► settlement ──► reconcile
                  │                  └─ risk / prevention ──► internal review note ──► outcome
                  │
                  ├─► Overview, Recoveries, Reports, Audits = four summaries of the same audit
                  └─► Settings (account + appearance + plan + legal + delete audit)

Not connected to any screen: vendor profiles · spend · insights · attention queue · approvals (account-wide) · jobs · notifications · memory · account assistant
```

**What this means.** The audit, a single uploaded file, is the root of everything. Ramp's root is the company: transactions, bills and vendors accumulate, and periods or sources are filters. That one modelling choice explains why Reclaim needs a switcher, why Vendors cannot exist, and why the Overview, Reports and Audits all re-summarize the same file.

---

## 3. Current information architecture

```
Sidebar
├─ [Reclaim] [Local|Guest|Free chip]
├─ Find (F)
├─ Overview
├─ Findings (16)
├─ Recoveries (n)
├─ Reports
├─ Audits (1)
├─ ───────
├─ Plans
├─ Settings
└─ footer: Back to landing page · Customize · Collapse sidebar · account
Top bar
├─ Audit switcher ▾ › breadcrumb
└─ theme toggle · Customize (again) · Start an audit (primary, black)
Overlays: Find palette · audit switcher menu · Customize sheet · Start an audit dialog · decision modal · upgrade dialog · tour
```

Problems with this IA:

| Location | Current | Problem | Impact | Severity | Benchmark | Direction |
|---|---|---|---|---|---|---|
| Top-bar audit switcher | Every page is scoped to one "open audit" | Account-level questions can't be answered: total open recoveries, everything owed by one vendor across files, anything due this week | The product can't become a system of record; each upload is a silo | High | Ramp is company-scoped; periods and entities are filters (Verified: "Insights > Reports", "Bill Pay > Bills" paths, `research/ramp-core-product.md` §1) | Make the account the root. A ledger file becomes a **Source**, a filter chip and a row in Settings → Data |
| Overview / Reports / Audits | Three pages summarizing one file | They overlap: totals appear on all three; by-check appears on Overview and Reports; date span appears on all three | Users can't tell which page answers which question | High | Ramp: one Home (tasks) and one Insights (analysis) | Merge Reports into **Insights**. Fold Audits into Settings → Data sources. Rebuild Overview as **Home** |
| Plans in primary nav | Sales page inside the app (`60-plans-full.png`) with a 48px marketing headline | Nav slot spent on something used once | Clutter; reads as a trial product | Medium | Ramp keeps billing in company settings | Move to Settings → Plan & billing. Keep contextual upgrade prompts |
| Sidebar footer | "Back to landing page", "Customize", "Collapse sidebar" | Three low-value items in a prime position; Customize is also in the top bar and duplicates Settings | Noise; competes with real navigation | Medium | Mercury and Stripe footers hold account and help only (`research/mobbin-finance-patterns.md` §1) | Remove "Back to landing page" and Customize. Collapse becomes an edge control |
| Theme controls | Topbar toggle, Customize sheet, and **two** Appearance controls on Settings | Four controls for one preference, driven by two state instances that desync (`research/frontend-code-audit.md` #2) | Visible bug; signals unfinished | Medium | — | One control, in Settings → Preferences |
| Missing nouns | No Vendors, Payments, Approvals, Inbox, Insights | Core objects of AP have no home | Vendor and transaction management is impossible | High | Ramp: Vendors, Bill Pay, Insights, Inbox/Home task feed (Verified) | Add them (§8) |

---

## 4. Page-by-page audit

Severity scale: **Critical** (breaks trust or blocks the job), **High** (major friction on a core path), **Medium** (noticeable cost), **Low** (polish).

### 4.1 Entry: login, onboarding, first run

Screens: `00-login.png`, `02-onboarding-1..4.png`, `09-tour-welcome.png`, `05-empty-*.png`, `90-guest-*.png`, `91–93`.

| Location | Current | Problem | Impact | Sev. | Direction |
|---|---|---|---|---|---|
| Login | Black right panel, a condensed uppercase "LOG IN" display face, neon-green full-width button, 3D clay stack illustration | A third visual language: neither the workspace (Geist, grey) nor onboarding (dark green panel, Schibsted) | The brand changes three times in the first minute | Medium | One identity across login, onboarding and app. Ramp's login is a plain form on the brand canvas |
| Onboarding steps 1–3 | Business name, role, where payments live | Reasonable and short. Step 3's "Continue" is the only control, so the step barely earns its screen | Small delay | Low | Merge steps 2 and 3. Keep the "where do payments live" answer: it drives export help |
| Onboarding step 4 | "Upload a ledger" vs "Run the sample" | Good: two clear paths to first value | — | Keep | Keep |
| Tour | 9-section modal on first visit, before the user sees any data | The product needs a tour to be understood: a symptom, not a fix. It covers 52 targets bound to headings and selectors (`frontend-code-audit.md` #20) | Delays first value; brittle | Medium | Replace with an obvious Home queue. Keep 2–3 contextual tips at most |
| Empty states (Overview, Findings, Recoveries, Reports, Audits) | Identical dashed box: "No audit yet · Upload a ledger · Run the sample" on all five pages (`05-empty-*.png`) | No page explains what it will hold. Dashed borders read as a drop zone | Feels hollow; every page looks the same | Medium | Per-page empty states that preview the real layout (column headers, a ghost row). Ramp and Mercury show the table frame with a single CTA (`mobbin-finance-patterns.md` §10) |
| Guest Findings | 13 of 16 rows show "Vendor hidden" and "$•,•••.••" with a lock. The visible three are discounts worth $64, $58 and $42 (`91-guest-findings-locked.png`) | The Free plan hides exactly the findings that prove value (the $6,800 and $3,600 duplicates) and shows the least interesting ones | First-run "aha" is $164 of prevention, not a recoverable duplicate | High (business) | Founder decision (§12 D6). Show the largest finding in full, or show every vendor and amount while gating the workflow |
| Upgrade dialog | Three plan cards. Growth's CTA is cut off under a sticky footer at 1440×900 (`92-guest-upgrade-dialog.png`). "Most popular" badge | The primary button of the paywall is hidden. "Most popular" is unverifiable before launch | Lost conversions; credibility | High | Two-column layout that fits 900px tall. Drop "Most popular" unless it is true |
| Console | Every guest page load logs repeated 401s for `/api/...` | Noise in monitoring; possible wasted requests | Low | Don't call authenticated endpoints for guests |

### 4.2 Overview

Screens: `10-overview.png`, `10-overview-full.png`, `83-overview-dark.png`, `90-guest-overview-full.png`.

Layout, top to bottom (2,495px at 1440 wide):

- metadata line, H1 "Overview" and a 2-line explanation;
- "Review next finding";
- 4 KPI tiles;
- "Payments out" spline chart, paired with the "Flag tape";
- stacked share bar and legend;
- "Payment days" heatmap, beside a "Where the open money sits" donut;
- "Up next" list (5 rows), beside a "Recovery progress" 4-stage strip;
- "By finding type" bar list;
- "Recent activity";
- disclaimer footnote.

| Location | Current | Problem | Impact | Sev. | Benchmark | Direction |
|---|---|---|---|---|---|---|
| KPI strip | "Evidence-supported possible requests $0", "Payments involved in checks $18,174", "Approved outstanding requests $0", "Returns recorded by your team $0" | On first run 3 of 4 tiles are $0, and the labels are 4–5 words of hedged jargon | The hero row says "nothing here". Users can't parse the labels | High | Ramp Home leads with tasks; spending insights are a module below (Verified, introduction-to-homepage) | Lead with the queue: "16 findings need review · $22,023 flagged". Show stage totals only once they are non-zero |
| "Payments out" chart | Smoothed spline through individual payments, no y-axis, orange dots on flagged payments | A spline through discrete payments invents values: the curve swings between payments, drawing troughs and peaks where no payment exists, and with no axis nobody can read a value off it. Paid amount is not a continuous signal | A finance user sees a chart that is visibly wrong | High | Mercury and Stripe use bars per period or a cumulative line (`mobbin-finance-patterns.md` §8) | Weekly or monthly bars, with flagged value as a stacked segment and a real y-axis. Or remove it from Home and keep it in Insights |
| Breakdown ×4 | Stacked share bar + legend, "Where the open money sits" donut, "By finding type" bar list, "Flag tape" | Four renderings of open money by kind on one page | Wastes about 1,200px; nothing is prioritized | High | — | Keep one: a ranked list with thin bars, in Insights |
| Conflicting figure | Legend: "Needs review $21,639"; tile and Findings: "$18,174" | Security alerts ($3,465) are folded into "Needs review" in one place only | A controller will catch it | Critical | — | One figure dictionary (§5.1) |
| "Payment days" heatmap | GitHub-style grid of 61 payment days, 20 flagged | No decision depends on which weekday a payment went out | Decoration | Medium | — | Remove |
| "Flag tape" | Monospace rows: "MAR 15 Sierra Coffee Supply DUP $6,800" | Duplicates "Up next" with a different style, order and truncation ("Harbor Point Roasting Equi…") | Two lists of the same findings | Medium | — | Remove; "Up next" becomes the Home queue |
| "Up next" | 5 rows, each with its own "Review →" button; "0/16 decided" ring | This is the page's actual job and it starts at y≈1,300 | The primary action is below two scrolls | High | Ramp: "Transactions ready to approve / to review / ready to reject" sections on Home (Verified, policy-agent-overview) | Move to the top, grouped by recommended decision with dollar subtotals. Row click opens a drawer, so the buttons go |
| "Recovery progress" | 4 counters: To decide, Confirmed, Requested, Return recorded | Duplicates the Recoveries page header and uses a different vocabulary | — | Medium | — | One stage model app-wide (§5.1) |
| Header copy | "Every check ran against the sample ledger. 16 findings are waiting on your review; none is a confirmed recovery candidate yet." | A paragraph where a number belongs | Slower scan | Low | — | One line: "16 to review · $22,023 flagged · 0 in recovery" |
| Footnote | "Check values are payments involved, not money owed…" | Honest and needed, but it is a disclaimer the layout should make unnecessary | — | Low | — | Keep the principle; express it through labels |
| Customizable sections | Overview sections can be shown, hidden and reordered from Settings and the Customize sheet | Customization compensates for no clear priority | Each user re-designs the dashboard | Medium | — | Remove once Home is a queue |

### 4.3 Findings

Screens: `20-findings.png`, `20-findings-full.png`, `83-findings-dark.png`, `91-guest-findings-locked.png`, `95-mobile-findings.png`.

| Location | Current | Problem | Impact | Sev. | Benchmark | Direction |
|---|---|---|---|---|---|---|
| Row structure | Grid of `<button>` rows, about 72px tall, 6 columns: Vendor and records / Finding / Evidence / Status / Amount (+ caption and mini bar) / → | Not a table: no column sort, selection, column picker, density or keyboard row nav. 16 rows take about 1,150px | Unusable past a few dozen findings | High | Ramp Bill Pay: sortable, configurable columns; bulk actions in a bottom bar (Verified, managing-bills-and-payments-on-bill-pay). Mercury: rows of about 32px (Mobbin) | Real DataTable: 36px rows, checkbox column, sortable headers, column picker, sticky header, totals row |
| Tabs | All 16 · Recovery candidates 0 · Flagged for review 9 · Security alerts 2 · Future savings 5 | Tabs sort by kind, not lifecycle, so "Recovery candidates 0" hides the two duplicates the user should act on first | The most valuable work is labelled empty | High | Ramp: fixed lifecycle tabs, plus saved views as tabs (Verified, expenses-transactions-and-reimbursements-filters) | Lifecycle tabs: Needs review · Ready to recover · In recovery · Watch (security) · Prevention · Dismissed. Kind becomes a filter chip |
| Kind chips | Solid saturated chips "DUP", "NEAR", "OUTL", "OVER", "DISC", "BANK", plus a coloured dot, plus the full kind name | The kind is encoded three times, and two of the encodings are jargon | Noise, and colour used for category rather than severity | Medium | Ramp alerts: two severities (yellow, red) that name the signal (Verified, bill-pay-fraud) | Plain-language kind ("Duplicate payment") and a small severity dot only |
| "Evidence" column | "Needs your evidence / Next: Answer the evidence questions" | Mixes evidence strength with the next step; wraps to 3 lines | Tall rows | Medium | — | Split into "Confidence" (Strong / Moderate / Weak) and "Next step" |
| "Status" column | "Not reviewed" grey pill on all 16 rows | A column with zero information | Wasted width | Low | — | Becomes the lifecycle tab. Show status only on "All" |
| Amount cell | "$6,800.00" + "Flagged amount" caption + a tiny bar, on every row | Caption repeated 16 times. The bar duplicates the number | Noise | Low | — | Number only, right-aligned, tabular |
| Sort | "Sort: priority" places $1,450 (Blue Bag) after $800 (Golden Bean) with no visible rule | Order looks arbitrary | Users stop trusting the ranking | Medium | Ramp Policy Agent groups by recommended decision (Verified) | Sort by recommended decision, then recoverable value. Say so in the header |
| "When the money left" scatter | Log-scale scatter with ticks $42 / $534 / $6,800, unlabelled as log | Repeats the Overview chart. A log axis without a label misleads | — | Medium | — | Remove from Findings. The table is the page |
| "By kind" panel | Stacked bar + per-kind counts | A fifth copy of the breakdown | — | Medium | — | Becomes filter-chip counts |
| Naming | "Unclaimed early-payment discount" and "Missed early-payment discount" are separate kinds; Audits labels the second "MISS", Findings labels it "DISC" | Users can't tell them apart; one code changes between pages | Credibility | Medium | — | Rename to describe the difference ("Discount available, not taken" vs "Discount window missed"). One code everywhere, or no codes |
| Opening a row | Navigates to a full-page case; the list is lost; no prev/next | Triage of 16 items means 16 round trips | Slow | High | Ramp: bill detail drawer, transaction detail page for deep work (Verified, hold-payment-for-bills-and-vendors). Mercury drawer about 40% wide with ↑↓ (Mobbin) | Drawer over the table with ↑↓ and J/K; "Open full case" for deep work |
| Bulk actions | None | Can't dismiss 5 discount findings or assign a batch | Linear effort | High | Ramp bulk-action bar (Verified, accounting-filters-and-custom-views) | Bottom selection bar: Confirm, Dismiss with reason, Assign, Export |
| Mobile | Tabs overflow, the decision select truncates to "Any decisio", the scatter is squeezed (`95-mobile-findings.png`) | Not designed for small screens | Low (desktop-first product) | Low | — | Single-column list rows and a filter sheet |

### 4.4 Case (finding detail)

Screens: `21-case-dup.png`, `21-case-dup-full.png` (4,456px), `22-case-after-evidence-full.png`, `23-decision-modal.png`, `24-case-authorize.png`, `25-case-request-panel.png`, `26-case-approved.png`, `27-case-sent.png`, `27-case-sent-full.png`, `95/96-*-case.png`.

This is the most important screen in the product and the weakest.

| Location | Current | Problem | Impact | Sev. | Benchmark | Direction |
|---|---|---|---|---|---|---|
| First screen | Vendor H1, a $6,800.00 figure at about 48px, the "Payments to Sierra Coffee Supply" lollipop chart, the "Fact tape" | The first 600px are about context, not the decision. "Your decision" starts at y≈620 | The user has to scroll to act | High | Ramp puts AP policy findings and actions at the top of the bill (Verified, [AP Agents](https://support.ramp.com/hc/en-us/articles/47024360747027-AP-Agents-available-in-Ramp-Bill-Pay)) | Header: vendor, amount, status, **primary action**. Then a "Why flagged" sentence with the two payment rows inline |
| "Fact tape" | Monospace key/value list: Rule, Vendor, two payments, Days apart, Difference | Repeats the evidence table below it, in terminal styling | Duplication | Medium | — | Merge into one evidence table |
| Evidence form | 5 numbered sections, 20 required items, about 25 inputs, all expanded | A wall. Payment and check numbers, bank references and per-item "Where you checked" text for 4 checkboxes are demanded up front for a $6,800 duplicate that has the same invoice number and amount | Users will abandon or fill in junk. In this test, typing a note into "Anything that says it isn't a duplicate?" blocked the claim | High | Ramp asks for a typed reason only when overriding a red flag (Verified, bill-pay-fraud): friction in proportion to risk | Progressive: pre-fill everything the ledger knows, ask 3–5 attestations in one checklist, and expand detail only for what fails or is high value. Let the AI second look pre-fill "where checked" from documents |
| "Still needed (20)" | Grey box listing all 20 missing items above the form | Duplicates the form below line for line | Scroll cost; feels bureaucratic | Medium | — | Inline required markers and a progress count ("3 of 5 checks done") |
| Decision rail | Three large buttons: "I reviewed this check", "I need more detail", "Not an issue" | "I reviewed this check" opens a modal repeating the same three options ("Prepare authorization / I need more detail / Not an issue") plus a note (`23-decision-modal.png`) | Two clicks and two vocabularies for one decision | High | — | One primary button ("Confirm duplicate"), one secondary ("Dismiss…" with a reason menu), "Needs info" in an overflow menu |
| Rail after confirming | "Next step: Approve recovery" with a 5-step stepper, and no button (`24-case-authorize.png`) | **The next action is not where the user is told to take it.** "Approve recovery request" sits mid-page inside "Approve before it goes out" | Users get stuck | Critical | Ramp: who acts next and N-of-M approvals always visible on bills (Verified, bill-pay-approvals) | The rail's step card always holds the step's primary button |
| Rail label | Before confirmation, the rail section is titled "Internal review" on a duplicate (a recovery-path finding) | Wrong label for the path | Confusion | Medium | — | Label by path: Recovery or Internal review |
| Request panel | Amount, method, vendor email + "I confirmed this supplier billing address" checkbox, subject, 12-line message, attachments, "Anything the draft should know?", Draft with AI (disabled), Copy draft, Download, "Approve before it goes out" with a disclosure radio, Approve, Simulate sending | Strong safeguards (disclosure, recipient confirmation, approval bound to exact text), but laid out as one long form. "Draft with AI" is disabled with "Approve the request first", the reverse of the natural order and of the spec (`ai-infrastructure-inventory.md` §11.3) | AI drafting arrives after the human has already written and approved the text | High | Ramp drafts first, then stages the send as a separate approvable event (`ramp-ai-and-agents.md` §4c.2) | Draft → review diff → approve → send, in a composer that shows the exact email |
| After send | "Before asking the vendor" checklist still shows 3 unticked boxes. The stepper moves to "Money comes back". Chart dots change from orange to green | Stale pre-send checklist after sending. A colour change with no legend change | Contradictory state | Medium | — | Hide finished steps; collapse into Activity |
| "With the vendor" block | Native date input (12/04/2026), segmented "Log a reply / Record money back / Close", a select and a note | Workable, but it sits mid-page and is not in the rail | Same discoverability problem | Medium | — | Rail action: "Log vendor reply" opens a small sheet |
| Money timeline + Activity | A table of financial steps, then a dot timeline | Good, and the right idea (Ramp's Activity is the audit trail, Verified, communicating-with-other-users-on-ramp). But the actor shows as "Guest session" and there are no comments or mentions | — | Low | Ramp: comments, @mentions, attachments in Activity | Keep and merge into one Activity feed with filters (Money / Messages / All) |
| Length | 4,456px before sending; the order changes by stage | No stable anatomy, so users relearn the page at every stage | — | High | Stripe payment detail: main column + right Details rail (Mobbin) | Fixed anatomy: header, Summary, Evidence, Request, Activity tabs; actions in the rail |

### 4.5 Recoveries

Screens: `30-recoveries.png`, `31-recoveries-with-case*.png`, `32-recoveries-sent.png`.

| Location | Current | Problem | Impact | Sev. | Benchmark | Direction |
|---|---|---|---|---|---|---|
| Stage representation | The same 4 stages appear 4 times: KPI tiles with 0% rings, a Sankey, legend tiles, a mono line "04 to decide · 01 prepared · 00 with the vendor · 00 money back", plus a 4-column kanban board | Quadruple redundancy, and the empty Sankey is a beige blob | No working surface | High | Ramp Bill Pay: lifecycle tabs over one table; payment-run tiles filter the table (Verified, payments-runs-on-ramp-bill-pay) | One table of cases with lifecycle tabs and counts: Draft · Awaiting approval · With vendor · Return pending · Reconcile · Closed |
| Empty rings | Four grey 0% rings | Look broken | — | Low | — | Remove |
| Figures | "Recovery path $13,610 across every stage" while Findings says "Recovery candidates 0" and Overview says "$0" | Contradiction (§5.1) | Credibility | Critical | — | Figure dictionary |
| "Needs your action" | List of due items | The right idea, on the wrong page | — | Medium | Ramp Home task feed (Verified) | Moves to Home |
| "Follow-up tape" | Monospace list of follow-up dates | Useful data in terminal styling | — | Low | — | "Due" column in the cases table, plus a Home section |
| Approvals card (signed-in only, from code) | Pending-only list, recipient and subject only, "Approve and send" without the email body | Approving an outbound email you can't read breaks the product's own rule ("the inbox shows the exact subject, body, recipient and attachment") | Trust and safety | High | Ramp agents rule: no approving without showing the details (`ramp-ai-and-agents.md`) | A dedicated, account-wide Approvals queue with a full preview |

### 4.6 Reports

Screens: `40-reports.png`, `40-reports-full.png`.

| Location | Current | Problem | Impact | Sev. | Direction |
|---|---|---|---|---|---|
| KPI grid | 7 tiles in a 6-column grid; the 7th ("Recovered $0") wraps alone, leaving a grey empty block | Visible layout bug | Unpolished | Medium | Fix with the new grid; fewer tiles |
| Tile labels | "Open flagged value (USD)", "Potential recovery (USD)", "Payments to verify (USD)" in monospace small caps | Third vocabulary for the same figures (§5.1) | Credibility | High | Figure dictionary |
| "Paid each month" | Stacked bars, flagged in orange | The one decent chart in the product, but it has no y-axis and no period control | Medium | Keep the form; add an axis, period picker and comparison ("vs prior period") as Ramp Insights does |
| "By check" table | Bar column with empty grey tracks: no fill renders | Looks broken (same on Audits "Check coverage") | Medium | Real bars or remove the column |
| "Every vendor checked" | Vendor table with sparklines, "Strongest evidence", "Recovered", "Potential recovery" | **The only vendor view in the product**, buried at the bottom of Reports, with no click-through | Vendor management doesn't exist | High | A Vendors page with a vendor detail (spend over time, findings, cases, bank-detail history, contacts), as Ramp vendor profiles do (`ramp-core-product.md` §5) |
| Export | None on this page | Reports can't leave the app | Medium | Export CSV/PDF per table; an evidence pack per case |

### 4.7 Audits

Screens: `50-audits.png`, `50-audits-full.png`.

| Location | Current | Problem | Impact | Sev. | Direction |
|---|---|---|---|---|---|
| Purpose | Check coverage, an "Open audit tape", the audits table, an explainer card ("What an audit is"), "What the open audit was built from", Sources | Three summaries of one file, plus an explainer card inside the product | Users don't need this page daily | Medium | Becomes Settings → Data sources (files, imports, coverage, QuickBooks). Coverage moves to an "i" popover on figures |
| Uppercase tape | "PAYMENTS 80 · VENDORS 12 · SPAN · CHECKS 8/8 · FLAGGED $18,174 · 9" | Tracked uppercase mono labels: dev-tool styling | Low | Sentence case key/value list |
| Code mismatch | "MISS" for missed discount (Findings uses "DISC") | Inconsistent | Medium | One taxonomy |
| "Add records to this audit" | At the very bottom inside the Sources card | The way to keep an audit current is the hardest action to find | Medium | A primary "Import" action in Data sources and the top bar |

### 4.8 Plans

Screens: `60-plans.png`, `60-plans-full.png`, `92-guest-upgrade-dialog.png`.

| Location | Current | Problem | Sev. | Direction |
|---|---|---|---|---|
| Page | A marketing headline "Check the records. Decide what to request." at about 48px inside the app; 3 cards; a comparison table | A landing page inside the workspace | Medium | Settings → Plan & billing: current plan, usage, invoices, change plan |
| Local mode | Says "Current plan: Free" while Growth entitlements are active (demo mount) | Demo artifact, but shows that plan and entitlements aren't one source | Low | — |
| Copy | "Prices shown are proposed", "billing disabled" | Honest, but reads as pre-launch everywhere in the app | Low | Keep in billing only |

### 4.9 Settings and Customize

Screens: `70-settings.png`, `70-settings-full.png`, `82-customize-sheet.png`.

| Location | Current | Problem | Sev. | Direction |
|---|---|---|---|---|
| Appearance ×2 | Theme cards (Light / Dark / System) in "Appearance and layout", then a second "Appearance" segmented control lower down | Duplicate controls driven by two states (`frontend-code-audit.md` #2) | Medium | One control |
| Accent picker | 6 swatches: green, cyan, pink, orange, purple, black/white | Pink and purple accents in a finance tool. Accent changes collide with semantic green and red | Medium | Remove. One brand accent |
| Customize sheet | Repeats Settings' appearance, accent, density, display and Overview sections | Same settings in two places | Medium | Remove the sheet |
| Density | Comfortable / Compact | Half-works: most rules ignore the density tokens (`frontend-code-audit.md` #16) | Low | One density, Ramp-tight; maybe a compact table toggle |
| Structure | Account, Appearance, Plan, Appearance, Setup, Legal, This audit's data (delete) on one long page | No sections or sub-nav | Medium | Settings with a left sub-nav: Profile, Company, Team, Preferences, Data sources, Integrations (Gmail, QuickBooks), AI and automation, Plan & billing, Legal |
| AI settings (signed in, from code) | On/off switch, consent list, invocation log | Exists but is buried | Medium | Settings → AI and automation, including autonomy levels and memory |

---

## 5. Cross-product UX issues

### 5.1 One concept, many names and numbers (Critical)

On the same sample audit:

| Concept | Names used | Values shown |
|---|---|---|
| Recoverable money not yet confirmed | "Evidence-supported possible requests" (Overview), "Recovery candidates" (Findings tab), "Possible recovery" (Overview legend), "Potential recovery (USD)" (Reports, Audits), "To decide" (Recoveries), "Ready to claim" (Customize) | $0, 0, $0, $0, **$13,610 / 5 cases**, — |
| Findings needing review | "Payments involved in checks", "Needs review", "Flagged for review", "Open flagged value" | $18,174, **$21,639**, $18,174, $18,174 |
| Missed discount kind | "Missed early-payment discount", code DISC (Findings) and MISS (Audits) | — |
| Stages | Overview: To decide / Confirmed / Requested / Return recorded. Recoveries: To decide / Prepared / With the vendor / Money back. Case stepper: Prove it / Approve the request / Send it to the vendor / Money comes back / Record it in your books. Customize: ready to claim / needs more context / in recovery / recovered | — |

**Direction:** a single figure dictionary in code. Every money figure is a typed object (`kind`, `label`, `definition`, `value`, `coverage`) rendered by one `<Money>` and one `<Figure>` component, and every page uses those definitions. This also fixes the seven money formatters (`frontend-code-audit.md` #9). Ramp's equivalent discipline: one Bill Pay status vocabulary reused in tabs, filters and badges (Verified, managing-bills-and-payments-on-bill-pay).

### 5.2 Monitoring, investigation and execution are mixed on every page

Today each page does a bit of everything: charts (monitoring), a list (investigation) and buttons (execution). Ramp separates them:

- **Home:** what needs me.
- **Tables plus drawers:** work through items.
- **Insights:** analysis.
- **Approvals:** supervise.

Reclaim should do the same (§8).

### 5.3 No list-plus-drawer pattern anywhere

Every object opens as a full page and loses its list. Ramp and Mercury open detail in a drawer with prev/next and keep a full page for deep work (Verified for Ramp; Mobbin for Mercury).

### 5.4 No collaboration primitives

There are no owners or assignees, comments, @mentions, watchers, due dates (beyond follow-up), notifications or role-based views. The backend has notifications and separation of duties (`ai-infrastructure-inventory.md` §2–3). Ramp's Activity carries comments, mentions and subscriptions (Verified).

### 5.5 Explanatory copy as a crutch

Every page has an H1 plus a sentence explaining what the page is ("Every finding in this audit. Open one to see the records behind it and decide what happens next."). Audits has an explainer card. Cases have three disclaimers. The honesty is right; the placement is wrong. Labels and the figure dictionary should carry it, with an "i" popover for definitions and coverage.

### 5.6 Search

The Find palette searches pages and findings only. It can't find a vendor, an invoice number, an amount or a case, and it lacks focus trapping and listbox semantics (`frontend-code-audit.md` #15). Ramp puts global search first in wayfinding and offers natural-language filters that become ordinary, editable chips (Verified, advanced-filtering-on-reporting-tables). Direction: Cmd+K for objects (vendors, invoices, cases, payments, amounts) and actions, plus an "Ask" fallback.

### 5.7 States

| State | Today | Direction |
|---|---|---|
| Empty | One generic dashed box on five pages | Per-object empty table frames with a single CTA |
| Loading | "Loading Reclaim…" full-screen text; long analysis has no progress | Skeleton rows; import progress with row counts |
| Error | CSV errors handled well in copy (`ImportPanel.tsx`). The API-down state on the `5175` launcher silently fell back to onboarding with no notice | Persistent banner for connectivity; inline field errors |
| Success | Inline "Saved." text under buttons | Toasts that name the next step (Airwallex pattern, Mobbin) |
| Locked (Free) | Hatched rows with "Vendor hidden" | See decision D6 |

### 5.8 Accessibility and responsiveness

- **Focus and semantics.** The palette, switcher and drawer have no focus trap. Findings rows are buttons in a grid, not table rows. Headers have inconsistent `scope`. The z-order puts the palette above modals (`frontend-code-audit.md` §6, #14–15).
- **Colour carrying meaning.** Colour alone often carries meaning: kind colours, chart dots, the orange/green swap on the case chart.
- **Mobile.** The 375px layout is a squeezed desktop: overflowing tabs, truncated selects, tiny charts (`95-mobile-*.png`). Acceptable for a desktop-first AP tool, but the cases and approvals queues should work on a phone, because approvals happen there (Ramp approvals by mobile, email and Slack: `ramp-core-product.md` §7).

---

## 6. Visual design audit

### 6.1 What makes it feel like a prototype

| # | Element | Specific problem | Why it hurts |
|---|---|---|---|
| V1 | Monospace "tapes" (Flag tape, Fact tape, Open audit tape, Follow-up tape, zero-padded "05 to decide") | Geist Mono in uppercase with letter-spacing for data that isn't code | Reads as a developer console. Ramp, Mercury and Stripe use proportional text with tabular figures (`mobbin-finance-patterns.md` synthesis) |
| V2 | Kind codes DUP / NEAR / OUTL / OVER / DISC / BANK / MISS / INV# as solid orange, blue and cyan chips | Saturated fills, abbreviations, one-off colours | Jargon plus visual alarm on every row; 83% of flagged value is drawn in alarm orange |
| V3 | Orange as "needs review" | The loudest colour on every page signals something routine | No room left for real alarms (bank-detail changes) |
| V4 | Green overloaded | Brand mark, "Paid" chart line, "Possible recovery", "Strong" evidence, the selected accent, the toggle and the active plan border are all green | Green stops meaning anything |
| V5 | Charts | About 20 bespoke chart components (`frontend-code-audit.md` #10). The spline that invents values. A log scatter with no axis label. Three donuts or rings. Empty bar tracks. A Sankey with no data. A heatmap with no decision behind it | Charts are decoration, not instruments |
| V6 | Type | 27 font sizes, 10 of them between 10 and 15px. Three type stacks across login (condensed display), onboarding (Schibsted) and workspace (Geist). Eight families loaded | No hierarchy system. Ramp's restraint comes from few sizes |
| V7 | Money formatting | "$18,174" next to "$6,800.00"; "$13,610" next to "$6,800.00"; mono vs proportional digits for the same amounts | Inconsistent precision looks like inconsistent data |
| V8 | Containers | Bordered KPI tiles, bordered panels, a bordered table card, dashed empty boxes, cards inside cards (Settings → Appearance cards inside a card) | Ramp-adjacent apps use borderless rows with hairlines and cards only for tiles (Mobbin synthesis) |
| V9 | Density | 72px rows; Overview 2,495px tall; case 4,456px | Low information per screen; finance users want more on screen |
| V10 | Buttons | A black primary on almost every page ("Start an audit", "Review next finding", "Save evidence", "See plans"). Outline "Review →" buttons repeated per row | No single primary action per screen |
| V11 | Dark mode | Pure black canvas, neon green chart line and glow-like gradient fill (`83-overview-dark.png`) | Gamer aesthetic; contrast spikes |
| V12 | Brand mark | 3D clay "stack of documents" illustrations on login and onboarding; a stacked-layers glyph in the app | The clay renders are well made but belong on marketing, not in front of a form |
| V13 | Code-level | Two token systems with the same variable names (`workspace.css` vs `reclaim.css`), 29 radii, 28 shadows, 150 off-grid spacings, 130 hand-made buttons, no shared component layer (`frontend-code-audit.md` #1, #3, #16) | Consistency can't be enforced, so it isn't |

### 6.2 What to keep visually

- The light warm-neutral canvas, near-black ink text and black primary button. These are already close to Ramp's restraint.
- The hairline-divided KPI strip on the Overview, as a pattern (not its content).
- The case Activity timeline and the Money timeline table.
- Geist as a UI face is fine. The problem is the number of sizes and the mono overuse.

### 6.3 Direction

Written in the unslop format. **Superseded by D9:** Reclaim keeps its current look in Ramp's format (`decisions/D9-visual-personality.md`). The rules below on type, accent, tables and drawers still apply where D9 does not override them.

- **Product.** Finds money a business paid that it shouldn't have, and runs the recovery with each vendor, for finance teams without an audit department.
- **Character.** Exact, calm, accountable.
- **World.** The AP ledger and the bank statement: ruled columns, tick marks, reconciled totals, carbon-copy receipts.
- **Moments.**
  - The Home queue header: one large recoverable figure with superscript cents, and the decision groups under it.
  - On the case, the two duplicate payments shown as matched ledger lines with the matching cells highlighted.

  Everything else is quiet.
- **Signature.** The reconciliation tick. A small check mark beside every figure that has been matched to a source, with the source on hover. It turns the product's honesty ("not verified", "customer-recorded") into one consistent visual, instead of paragraphs.

Rules:

- **Type.** One family, tabular numbers, no mono except IDs.
- **Size scale.** 12 / 13 / 14 / 16 / 20 / 28 / 40.
- **Weights.** 400 and 500.
- **Accent.** One brand accent for primary and selection only. Severity uses two tones (amber for review, red for risk) plus an icon. Green appears only when money has actually returned.
- **Tables.** 36px rows, hairline dividers, a totals row.
- **Drawers.** About 40% width, the only element with a shadow.

---

## 7. AI integration opportunities

### 7.1 What exists vs what's visible

From `research/ai-infrastructure-inventory.md`:

| Capability | Backend | Visible |
|---|---|---|
| Deterministic detection | 8 rules, evidence gate, claims model | Yes |
| AI-assisted investigation | `second_look`, `summarize_case_evidence` with citations | No |
| Spend analytics and categorization | Spend by vendor, category and month with coverage (recorded categories only) | No |
| Vendor intelligence | Profiles, baselines, recurring series, recent change, alias proposals | No |
| Business memory | Validation and influence logic, **not persisted** | No |
| Proactive insights | 9 rules; refresh job; no scheduler | No |
| Conversational assistant | Case assistant (rule-based, one turn) shipped; account assistant (9 intents, proposals) backend only | Case only |
| Recovery Autopilot | Follow-up preparation job, origin-restricted proposals, approvals; automatic external AI hard-coded off | No (docs only) |
| Document intelligence | Upload with deterministic and AI extraction | Case page, signed in |
| Centralized approvals | Full ApprovalService and API with stale, superseded and expired states | A pending-only card |

### 7.2 The three interaction models, assessed

The brief proposed:

1. embedded intelligence;
2. a dedicated conversational and investigative workspace with split-pane artifacts;
3. a centralized approval center.

**Recommendation: keep all three, but in a strict hierarchy, and demote model 2.**

1. **Embedded is the default, and where most of the value lands.**
   - **Verified:** Ramp's Policy Agent writes a verdict ("Approval recommended / Requires review / Rejection recommended") into the review queue with cited reasons. The Accounting Agent fills blank fields with a provenance marker. AP Agents pin findings to the top of the bill ([policy-agent-overview](https://support.ramp.com/policy-agent-overview.md), `ramp-ai-and-agents.md` §2.1–2.4).
   - **For Reclaim:** every finding arrives pre-triaged with a recommended decision ("Ready to recover", "Needs evidence", "Likely expected"), 2–4 cited reasons and pre-filled evidence answers marked as AI-suggested.
2. **Approvals is the supervision layer.**
   - Everything the system wants to *do* becomes an approval object with a full preview, whether a person, a job, an inbound reply or the AI proposed it: send outreach, log an inbound reply as an agreement, apply a document fact, change memory.
   - **Verified:** Ramp agent rules require a reason on every approve or reject and forbid approving without showing the details (`ramp-ai-and-agents.md` §2.9). Reclaim's backend already models exactly this, and the UI throws most of it away.
3. **Conversation is a docked panel ("Ask Reclaim"), not a destination.**
   - It is aware of the current page (case, vendor, filter). It answers with figures computed in code and citations, and it can propose actions that land in Approvals.
   - Artifacts open *in the main canvas* as normal product objects (a filtered table, a vendor comparison, a draft letter), never as chat-only prose.
   - **Verified:** Ramp docks Ask Ramp inside editors, and its changes appear as unsaved highlighted diffs (`research/ramp-ai-and-agents.md` §2.6, which cites the Ramp sources).

   Your own spec warns: "Do not make an AI assistant the primary object" (`plans/RECLAIM_V2_PRODUCT_AND_PRICING_SPEC.md:122`).

**Challenge to model 2.** A full-screen split-pane AI workspace competes with the case as the place where work happens. It also invites the "chatbot attached to a dashboard" failure. It is worth having only as an **Investigate mode of a case or vendor**: the left pane holds the conversation and reasoning trail, the right pane holds the case's real evidence and draft, and both write to the same case record. That keeps the analyst inside the object.

### 7.3 Where each capability should surface

| Capability | Visible | Contextual | Proactive | Background | Conversational |
|---|---|---|---|---|---|
| Discrepancy detection | Findings table, Home queue | Drawer "Why flagged" | New-finding notifications | Re-run on import and on schedule | "Why was this flagged?" |
| AI investigation (second look, evidence summary) | Verdict and reason chips in the table | Drawer "Analysis" section with citations | — | Runs on every new finding | "What would make this not a duplicate?" |
| Spend analytics and categorization | Insights | Vendor page spend chart | Month-over-month change insight | Categorize on import | "What did we spend with Sierra in Q2?" |
| Vendor intelligence | Vendors page | Vendor chip hover card in every table | Bank-detail change, new vendor, price drift | Profile refresh | "Has this vendor changed bank details before?" |
| Business memory | Settings → AI → Memory (view, edit, delete) | "Influenced by: you marked weekly orders as expected" on a finding | "This rule suppressed 4 findings" | Learns from dismissals | "Remember that CloudPOS bills in two parts" |
| Proactive insights | Home "Insights" module | On the relevant page | Digest email or Slack | Scheduled refresh | — |
| Assistant | Docked "Ask" button (top bar) | Scoped to the current page | — | — | Primary |
| Recovery Autopilot | Cases table "Autopilot" column | Case rail shows the mode and the next scheduled action | "3 follow-ups drafted for approval" | Drafts and schedules follow-ups | "Pause autopilot for this vendor" |
| Document intelligence | Case "Documents" tab | Extracted fields beside the PDF (Shopify Bill Pay pattern, Mobbin) | "Invoice uploaded matches 2 payments" | OCR on upload or forwarding | "What does the invoice say about terms?" |
| Approvals | Approvals page + Home section + nav count | Inline on the case | Push, email or Slack | — | Proposals land here |

### 7.4 Supervised autonomy model

Adopted from `ramp-ai-and-agents.md` §4c:

- **Three verdicts and "needs you", never a percentage.** Ramp deliberately shows no confidence score (Verified).
- **Draft → staged → sent.** Sending is always a separate approvable event with the exact email, recipient, attachments and amount.
- **Autonomy levels per playbook.**
  - The levels run Suggest, then Draft, then Send under conditions. Conditions can be under $X, a vendor allowlist, a follow-up only, or no open dispute.
  - Hard stops: bank-detail risk, a vendor blocklist, above materiality.
  - Everyone starts at Suggest.
- **Friction in proportion to risk.** Overriding a red signal needs a typed reason, which is logged.
- **Visible learning.** An override asks "why?". "The rule is wrong" becomes a memory edit an admin approves. Unlike Ramp, users can see and delete what was learned.
- **Demote automation that keeps being edited.** If approvers rewrite most drafts, the playbook drops back to Suggest and says so.

---

## 8. Proposed information architecture

The recommended direction is a near-clone of Ramp's operating model:

```
Sidebar (company-scoped)
├─ Home                      task feed: Needs your decision (grouped by recommended decision) · Approvals · Due follow-ups · Insights · FYIs
├─ Findings                  table · lifecycle tabs: Needs review · Ready to recover · Watch (security) · Prevention · Dismissed · + saved views
├─ Recoveries                cases table · tabs: Draft · Awaiting approval · With vendor · Return pending · Reconcile · Closed
├─ Approvals  (count)        every proposed action from people, jobs, inbound replies and AI · full preview · history
├─ Vendors                   list + vendor profile: spend, payments, findings, cases, bank-detail history, contacts, intelligence
├─ Payments                  the ledger: every imported payment, filterable, with source and flags
├─ Insights                  spend and recovery analytics (Reports merged here), period controls, comparisons, export
├─ ───────
├─ Settings                  Profile · Company · Team · Preferences · Checks (incl. "Request unclaimed discounts") · Data sources (was Audits) · Integrations (Gmail, QuickBooks, inbound email) · AI & automation (autonomy, memory, consent, log) · Plan & billing (was Plans) · Legal
Top bar: global search (Cmd+K) · Import · Ask Reclaim (docked panel) · notifications · account
Drawers: finding · case · payment · vendor quick view · approval
Full pages: case (deep work, Investigate mode) · vendor profile
```

| Current | Fate |
|---|---|
| Overview | **Redesign** as Home (task feed). Charts move to Insights |
| Findings | **Redesign** as a table with lifecycle tabs and a drawer |
| Case page | **Redesign**: fixed anatomy, actions in the rail, progressive evidence |
| Recoveries | **Redesign** as a cases table; Sankey and kanban removed |
| Reports | **Merge** into Insights |
| Audits | **Merge** into Settings → Data sources; the "audit" becomes a source and a filter |
| Plans | **Move** to Settings → Plan & billing |
| Customize sheet | **Remove** |
| Audit switcher | **Remove**; replaced by a Source filter chip |
| Tour | **Remove**, or cut to 2–3 contextual tips |
| New | Approvals, Vendors, Payments, Insights, Ask panel, notifications |

### Alternative directions and trade-offs

| Direction | Description | Strengths | Risks |
|---|---|---|---|
| **A. Ramp-faithful operating console (recommended)** | Section 8 above: task-first Home, tables and drawers, Approvals, Vendors, docked Ask | Matches the benchmark the founder chose; scales to many findings; makes room for every backend capability; finance users already know this model | Largest rebuild (the data layer must become company-scoped); without real volume early users see sparse tables |
| **B. Case-first workbench (Linear-style inbox)** | Two panes: a queue of findings and cases on the left, the item on the right; analytics minimal | Fastest triage; smallest IA; good for one person working alone | Weak for analytics, vendors and team supervision; less "finance platform" |
| **C. AI-first canvas (Midday/Attio Ask-first home)** | Home is a prompt with a generated summary and queue; everything reachable by asking | Strongest AI story; demos well | Contradicts your own spec (assistant must not be the primary object); trust hinges on answer quality; hides the audit trail; feels like a chatbot on a dashboard |

A hybrid is natural: A's structure, with B's two-pane drawer behaviour inside Findings and Recoveries, and C's Ask panel docked rather than primary.

---

## 9. Ramp benchmark summary

Full evidence is in `research/`. "V" means verified with a source; "I" means my interpretation.

| Area | Ramp | Reclaim today | Gap |
|---|---|---|---|
| Home | V: Home replaced the old Inbox; Task Feed first, Spending Insights second, FYIs separate, banners expire ([introduction-to-homepage](https://support.ramp.com/introduction-to-homepage)) | Charts first, queue below the fold | Invert |
| Review grouping | V: "Transactions ready to approve / to review / ready to reject" ([policy-agent-overview](https://support.ramp.com/policy-agent-overview.md)) | Grouped by kind code | Group by recommended decision |
| Tables | V: fixed workflow tabs, saved views as tabs, configurable columns, bottom bulk bar, export options ([expenses filters](https://support.ramp.com/expenses-transactions-and-reimbursements-filters.md), [bill pay](https://support.ramp.com/managing-bills-and-payments-on-bill-pay.md)) | Card list, kind tabs, no bulk | Build a DataTable |
| Detail | V: bill detail drawer; detail pages for deep work; Activity tab with comments and mentions on every object ([hold payment](https://support.ramp.com/hold-payment-for-bills-and-vendors.md), [communicating](https://support.ramp.com/communicating-with-other-users-on-ramp)) | Full page only; activity without comments | Drawer + one Activity |
| Risk | V: yellow and red alerts naming the signal; typed reason to dismiss red ([bill-pay-fraud](https://support.ramp.com/bill-pay-fraud.md)); bank-detail changes pending until a second person approves ([vendor-approvals](https://support.ramp.com/vendor-approvals.md)) | Bank change is a "security alert" finding with the same visual weight as everything else | Two-tone severity; hold states |
| Duplicates | V: potential duplicate flagged when vendor and invoice number match; label and placement not documented ([AP Agents](https://support.ramp.com/hc/en-us/articles/47024360747027-AP-Agents-available-in-Ramp-Bill-Pay)) | Reclaim's duplicate evidence is deeper than Ramp's | **Differentiator**: make the side-by-side duplicate view the hero moment |
| Vendors | V: vendor profiles with spend, cards, contracts, price benchmarks ("Below market / Typical / Above market") (`ramp-core-product.md` §5) | None | Build Vendors |
| Navigation | V: grouped by job; differs by role; global search first; Ask Ramp entry ([navigation for admins](https://support.ramp.com/ramp-navigation-for-admins)) | Grouped by page type, scoped to one file | §8 |
| AI | V: verdicts without scores, citations to policy and version, provenance markers, drafts before sends, a typed-reason override ([ramp-ai-and-agents.md](research/ramp-ai-and-agents.md)) | One disabled draft button | §7 |
| Visual system | I: warm neutral canvas, ink text, hairlines, one accent, semantic colour plus icon. Ramp has no public design system; values are inferred from marketing and brand, not the app | Multiple token systems, mono overuse | §6.3 |

---

## 10. Ratings

Scale: 10 = Ramp-grade. U = usability, V = visual quality, IA = information architecture, C = financial credibility, M = product maturity.

| Page | U | V | IA | C | M | Avg | Justification |
|---|---|---|---|---|---|---|---|
| Entry (login, onboarding) | 6 | 6 | 6 | 5 | 5 | 5.6 | A short 4-step onboarding with clear first-value choices. But three visual languages, a tour before any data, and Free hides the best findings |
| Overview | 4 | 5 | 3 | 3 | 4 | 3.8 | Calm palette and a decent KPI strip pattern. The page is four copies of one breakdown, a chart that invents values, a conflicting "Needs review" figure, and the queue buried at y≈1,300 |
| Findings | 5 | 6 | 5 | 5 | 4 | 5.0 | Clear rows and honest labels. Not a table, kind tabs hide the actionable work, jargon chips, no drawer or bulk actions |
| Case detail | 3 | 5 | 3 | 6 | 4 | 4.2 | The most rigorous evidence model in the product and an excellent money timeline. But a 4,456px page, a duplicated decision modal, a missing next-action button and a 20-field wall |
| Recoveries | 3 | 4 | 3 | 4 | 3 | 3.4 | Four renderings of four stages, a Sankey with no data, empty rings and contradictory totals. "Needs your action" is the one good idea, on the wrong page |
| Reports | 5 | 5 | 4 | 5 | 4 | 4.6 | Monthly bars and the vendor table are useful. Wrapped orphan tile, empty bar tracks, no period control or export, and it duplicates Overview |
| Audits | 5 | 5 | 3 | 5 | 4 | 4.4 | Accurate coverage information, but the page doesn't deserve to exist in the main nav; uppercase tape styling |
| Plans | 6 | 6 | 3 | 4 | 5 | 4.8 | Clear comparison table. A marketing page inside the product, and the paywall CTA is hidden |
| Settings and Customize | 4 | 5 | 3 | 5 | 4 | 4.2 | Has the needed controls. Duplicate appearance controls, pink and purple accents, no sub-navigation, AI settings buried |
| **Overall** | **4** | **5** | **3** | **4** | **3** | **3.8** | Engine and honesty are strong. Presentation is prototype-grade: dashboard-first, audit-scoped, inconsistent figures, and the AI layer has no home |

---

## 11. Prioritized redesign recommendations

**P0: foundations before any screen**

1. **Figure dictionary and stage model.** One set of names, definitions and calculations for every money figure and every lifecycle stage, rendered by `<Money>` and `<Figure>`. Fixes §5.1. This is mostly a product-language decision (D2).
2. **Company-scoped data model in the UI.** Findings, cases, vendors and payments across all sources; an audit becomes a source (D1).
3. **One design system.** Delete `vercel.css` and dead UI, merge the two token systems, and build primitives on the Radix dependency already in the project: Button, Badge, DataTable, Drawer, Sheet, Tabs, Menu, Command, Toast, Money, Chart (3–4 kinds) (`frontend-code-audit.md` #1, #3, #7, #10).
4. **App frame above the views.** A stable shell, theme provider and data context; the 32-prop `CaseDetail` replaced by a case store (`frontend-code-audit.md` #6, #20).

**P1: the core loop**

5. **Home task feed** grouped by recommended decision, with dollar subtotals and the approvals and follow-ups due.
6. **Findings DataTable + drawer**, with lifecycle tabs, bulk actions and saved views.
7. **Case redesign:**
   - fixed anatomy, with the rail always holding the current step's primary action;
   - progressive evidence, pre-filled from the ledger and AI second look;
   - one decision control;
   - draft → approve → send in one composer.
8. **Approvals page**, account-wide, with a full preview, origin badges, history and stale/superseded states (the API exists).

**P2: the platform**

9. **Vendors** list and profile (intelligence API exists).
10. **Payments** table (ledger API exists behind a flag).
11. **Insights**: Reports merged with spend, period controls and comparisons.
12. **Ask Reclaim** docked panel, unifying the case and account assistants; proposals go to Approvals.
13. **Notifications and digest** (jobs and notifications APIs exist; the scheduler needs starting).

**P3: autonomy and polish**

14. **Settings → AI & automation:** autonomy levels per playbook, memory viewer and editor, consent, run log.
15. **Recovery Autopilot**, starting with follow-up drafts.
16. **Mobile approvals and cases** views.

## 12. Keep, refine, redesign, remove

| Keep | Refine | Redesign | Remove |
|---|---|---|---|
| Deterministic detection and evidence gate (the logic) | Evidence form: progressive, pre-filled | Overview → Home | Payment-days heatmap |
| Money timeline (financial steps table) | Activity timeline: add comments and mentions, merge with the money timeline | Findings → DataTable + drawer | Flag tape, Fact tape, Follow-up tape, Open audit tape |
| Customer-approval disclosure ("already known?") and recipient confirmation | Find palette → Cmd+K over objects and actions | Case page anatomy | Sankey, kanban and rings on Recoveries |
| Approval bound to exact text; "approved ≠ sent ≠ recovered" | "Paid each month" chart: axis, period control, comparison | Recoveries → cases table | Customize sheet; accent picker; Overview section reordering |
| Onboarding step 4 (upload vs sample) | Import dialog copy (CSV vs XLSX consistency) | Settings with sub-navigation | "Back to landing page" in the app sidebar |
| Honest labelling principle | Empty states per object | Upgrade dialog (fit 900px, drop "Most popular") | Plans as a nav item |
| Light warm-neutral canvas, ink text | Dark mode: no neon, surface steps | Login and onboarding in one visual language with the app | Auto-start 9-section tour |
| — | — | — | Kind code chips (DUP, NEAR, …) as primary labels |

---

## 13. Design decisions (all settled)

All 12 were settled on November 28, 2026. The plain-language record is `decisions/README.md`.

| # | Decision | Options | My recommendation |
|---|---|---|---|
| D1 | **What is the root object?** | — | **Decided:** the company; "audit" leaves the product; guests get the sample only. See `decisions/D1-D2-root-object-and-money-vocabulary.md` |
| D2 | **The money vocabulary** | — | **Decided:** one glossary (nouns, tracks, statuses, 8 figures, banned words); unclaimed discounts follow a company setting. See `decisions/D1-D2-root-object-and-money-vocabulary.md` |
| D3 | **How literal is the Ramp clone?** | (a) Structure and patterns only; (b) also visual density and layout; (c) also brand look | **Decided:** copy Ramp's structure and feel; keep Reclaim's name, logo, accent, typeface and AI marker. See `decisions/D3-how-closely-to-copy-ramp.md` |
| D4 | **Where do findings and cases open?** | Drawer, full page, or both | **Decided:** findings and payments in side panels (findings expand to full page), recoveries as full pages, vendors as preview panel plus full profile; triage auto-advances with Undo and optional shortcuts. See `decisions/D4-panel-or-full-page.md` |
| D5 | **How much evidence is required before outreach?** | Today 20 items for a duplicate | **Decided:** proof tiered by risk (Quick check, Standard, Full), pre-filled from data, companies may only tighten. See `decisions/D5-proof-before-contact.md` |
| D6 | **Free-plan gating** | — | **Decided:** Free sees every finding in full and runs one open recovery at a time; all AI, automatic QuickBooks sync and teammates are paid. See `decisions/D6-free-plan-gating.md` |
| D7 | **AI surface hierarchy.** | Embedded-first + Approvals + docked Ask (recommended); or a standalone AI workspace | **Decided:** embedded-first plus docked Ask Reclaim, designed together now; no confidence percentages; sources always. See `decisions/D7-where-ai-shows-up.md` |
| D8 | **Autonomy ceiling at launch.** | Suggest only; draft; send follow-ups under rules | **Decided:** AI prepares, people send; anything vendor-facing or money-changing needs a click; four hard "never" rules. Autopilot not adopted. See `decisions/D8-ai-autonomy.md` |
| D9 | **Visual direction.** | Confirm the direction in §6.3 (exact, calm, accountable; ledger world; reconciliation-tick signature) | **Decided:** Ramp's format with Reclaim's current look (green, Geist, neutral canvas) used with Ramp's restraint; the §6.3 ledger-world direction is not adopted. See `decisions/D9-visual-personality.md` |
| D10 | **Who is the user?** | — | **Decided:** a preparer plus an approving owner; approvers are free on every plan and approve from email or phone. See `decisions/D10-primary-user.md` |
| D11 | **Vendor contact model.** | Customer sends from own Gmail (today); Reclaim-managed inbound and outbound address | **Decided:** approved requests send from the customer's own email; replies flow back automatically; undo window and business hours. See `decisions/D11-contacting-vendors.md` |
| D12 | **Spending analytics in scope?** | Yes, as Insights; or later | **Decided:** leak-focused insights only; vendor profiles free, company-wide insights paid. See `decisions/D12-spending-analytics.md` |

---

## Appendix: screenshot index

All captures are in `screenshots/`, at 1440×900 unless noted.

| File | State |
|---|---|
| `00-login.png` | Login page |
| `01-after-sample.png`, `02-onboarding-1.png`, `02-onboarding-1-filled.png`, `02-onboarding-2.png`, `02-onboarding-3.png`, `02-onboarding-4.png` | Onboarding steps 1–4 |
| `03-running-1.png`, `03-running-2.png`, `03-after-run.png` | Sample analysis running, then the first workspace view |
| `05-empty-overview.png`, `05-empty-Findings.png`, `05-empty-Recoveries.png`, `05-empty-Reports.png`, `05-empty-Audits.png` | No-audit empty states (identical) |
| `09-tour-welcome.png` | Auto-started tour |
| `10-overview.png`, `10-overview-full.png` | Overview, full plan |
| `20-findings.png`, `20-findings-full.png` | Findings, full plan |
| `21-case-dup.png`, `21-case-dup-full.png` | Duplicate case, before review (4,456px) |
| `22-case-after-evidence-full.png` | After the evidence is saved |
| `23-decision-modal.png` | Decision modal repeating the rail choices |
| `24-case-authorize.png` | Rail says "Approve recovery" with no control |
| `25-case-request-panel.png` | Request composer and approval block |
| `26-case-approved.png`, `27-case-sent.png`, `27-case-sent-full.png` | Approved; sent (simulated) |
| `30-recoveries.png`, `30-recoveries-full.png`, `31-recoveries-with-case.png`, `31-recoveries-with-case-full.png`, `32-recoveries-sent.png` | Recoveries: empty, one prepared, one sent |
| `40-reports.png`, `40-reports-full.png` | Reports |
| `50-audits.png`, `50-audits-full.png` | Audits |
| `60-plans.png`, `60-plans-full.png` | Plans |
| `70-settings.png`, `70-settings-full.png` | Settings |
| `80-find-palette.png`, `80-find-results.png` | Find palette |
| `81-audit-switcher.png` | Audit switcher |
| `82-customize-sheet.png` | Customize sheet |
| `83-overview-dark.png`, `83-findings-dark.png` | Dark mode |
| `84-sidebar-collapsed.png` | Collapsed sidebar |
| `85-start-audit.png` | Start an audit dialog |
| `90-guest-overview.png`, `90-guest-overview-full.png` | Guest (Free) Overview |
| `91-guest-findings-locked.png` | Guest Findings with locked rows |
| `92-guest-upgrade-dialog.png` | Upgrade dialog, primary CTA cut off |
| `93-guest-locked-row-click.png` | Clicking a locked row |
| `95-mobile-*.png` (375×812), `96-tablet-*.png` (768×1024) | Responsive views: overview, nav, findings, case |
