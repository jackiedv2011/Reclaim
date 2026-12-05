# Ramp AI and agents: benchmark for Reclaim

Researched 2026-11-28. Sources are Ramp help-center articles (support.ramp.com), Ramp blog and engineering posts, agents.ramp.com, trade press, and competitor docs. Every claim marked **Verified** cites the page it came from (numbers in brackets point to the reference list). Anything marked **Interpretation** is my reading, not Ramp's statement. Accuracy and adoption figures are Ramp's own (vendor-reported). I found no independent audit of them.

Gaps: I could not watch YouTube demos or read X posts (x.com returned HTTP 402). Help articles describe behavior, not pixels, so the UI placement below is what the docs say, with no screenshots checked.

---

## 1. Timeline (Verified)

| When | What | Ref |
|---|---|---|
| May 2023 | "Ramp Intelligence" launched: GPT-4-powered price intelligence, expense audits, accounting copilot | [1][2] |
| Jul 10 2025 | First "Ramp Agents" for controllers: policy enforcement, fraud flags, policy suggestions. Ramp Plus only, via Early Access tab | [3][4] |
| Oct 7 2025 | Agents for AP: line-item coding, fraud checks, approval recommendations, automatic card payments | [5][6] |
| Feb 12 2026 | Accounting Agent: coding, review, auto-sync, accruals, reconciliation | [7] |
| 2026 | Consolidation onto one agent with many skills and one chat surface ("OmniChat"), per Ramp's Pragmatic Summit talk | [8][9] |
| Jun 10 2026 | Applied AI Solutions for enterprises: approval paths, exception queues, audit trails, human review for high-risk decisions | [10] |
| 2026 | Ramp MCP, CLI, and agent "skills" published at agents.ramp.com so outside agents can operate Ramp | [11][12] |

---

## 2. Capability-by-capability

The same fields are recorded for each capability: what it does, where it shows up, how its reasoning or confidence is shown, how a human controls it, how far it acts on its own, and how it learns.

### 2.1 Policy Agent (expense approvals): the flagship

**Verified**
- **What:** Checks every card transaction and reimbursement against the company's written expense policy, by meaning rather than keywords. It uses merchant, amount, receipt, memo, attendees, trip, location and custom fields [13].
- **Output:** Three categories only: *Approval recommended*, *Requires review*, *Rejection recommended*. When policy is ambiguous it "leans conservative" and returns Requires review [13][14].
- **Where:**
  - Homepage task sections "ready to approve / to review / ready to reject" [14].
  - A *Policy assessment* column in tables, filterable to In policy / Policy uncertain / Out of policy [13].
  - Hovering the (i) icon shows the policy rule the agent used [13].
  - Employees never see assessments [13][14].
- **Explanation:**
  - The activity feed shows the recommendation, the rationale, the cited policy text, and the **policy version** used [14].
  - The engineering blog says each bullet of reasoning links to the matching policy section [15].
  - Ramp's stated principle: show categories, never numeric confidence. Users "need to know what action to take," and "unsure doesn't look like an error state" [15].
- **Human control:**
  - Reviewers always keep final authority. They can override, request changes, or request repayment [14].
  - Each decision gets a thumbs up/down [14].
  - When a reviewer approves an out-of-policy item, they pick a reason, and "Policy is wrong" opens a generated policy diff.
  - Admins can **Update / Skip for now / Discard** that diff. Reviewers can only propose it [16].
- **Autonomy bounds:**
  - Two modes. *Recommend only*, or a *workflow step* that auto-approves under admin-set conditions: amount (e.g. under $1,000), spend program, department, role, entity, or low-risk merchant or category [14].
  - Admins can force human review for every Requires review or Reject result [14].
  - Exclusions can be set per expense, program, or card [14].
  - The agent runs only on production data (no sandbox), and it cannot auto-approve outside the configured conditions [14].
  - Engineering describes an "autonomy slider" plus deterministic hard stops (dollar limits, vendor blocklists, category restrictions). The principle is "Start with suggestions, graduate to actions" [15].
  - Ramp first shipped recommendations only, even to large enterprise partners. Auto-approval below a threshold (e.g. under $200) came later, on request [8][9].
- **Audit:**
  - The per-expense activity feed logs recommendations, rationale, re-assessments after new information (e.g. a receipt arrives), overrides, feedback, removed assessments, exception decisions, and policy version [13][14].
  - Overrides also go to the audit log [14].
  - A Policy dashboard tracks agent-reviewer alignment and acceptance [13].
- **Memory and learning:**
  - The policy itself is the memory. Ramp converts the PDF into an AI-structured policy that the agent cites. It is kept separate from the employee PDF [13].
  - Saving knowledge re-evaluates recent expenses (up to 24 hours) [13].
  - Policy Suggestions show up in a right-hand panel of the policy editor, tied to the affected policy section. They are triggered by ambiguity, conflicts, agent uncertainty, and reviewer feedback. Each one is phrased as a clarifying question with a preview of the proposed edit [17].
  - Ramp checks user feedback against expert-labelled golden sets before trusting it, and "every user-flagged error should be a candidate for your evals" [15][9].
- **Claims (vendor):** Over 65% of approvals fully handled by the agent [15]. About 85% fewer manual reviews at 99%+ accuracy [13].

**Interpretation:** The pattern is one verdict, cited reasons, a policy version, and a correction path that edits the shared rulebook rather than a hidden model. Feedback improves a document both humans and AI read. That is the strongest model for Reclaim's "business-specific memory."

### 2.2 Spend Request review predictions

**Verified**
- **Where:** A Recommendation column in Inbox > Funds (hover the badge to see reasoning), a banner on the request detail page, and a label on the Homepage [18].
- **Explanation:** The rationale cites the policy document [18].
- **Autonomy:** Suggestions only. The agent never approves [18].
- **Feedback:** Thumbs up/down plus an optional reason, then "Submit feedback." The buttons hide after submitting [18].
- **Visibility:** Admins and Owners only [18].

### 2.3 Accounting Agent (coding / spend categorization)

**Verified**
- **What:** Codes GL account, department, class, location and custom fields on card transactions after they clear, and on bills when they are created [19]. It suggests next actions and builds Smart Groups [19]. The 2026 version also auto-syncs low-risk items to the ERP, accrues and reverses entries at month end, and reconciles against the ERP [7].
- **Where:**
  - An inline Ramp Intelligence icon on each AI-coded field [19].
  - A "Suggested action" column in the Needs review table, with badges such as *Remind cardholders*, *Review receipt*, *Mark ready* [19].
  - Smart Groups (under Group by) put related items under headers that describe the review work [19].
  - A "Coded by: Accounting Agent" filter [19].
- **Explanation and confidence:**
  - Hovering the icon shows why a code was chosen. Low confidence shows as a **yellow badge** inside that tooltip [19].
  - Hovering a suggested-action badge explains it, e.g. "receipt present, all fields coded" [19].
  - There is no numeric score and no user-set threshold [19].
- **Provenance icons:** A person icon means manual coding, a bolt means a rule, and the Intelligence icon means AI [19].
- **Autonomy bounds:**
  - Admins choose to code all fields (the default), selected fields, or none [19].
  - High-confidence values fill **blank fields only**. The agent never overwrites employee, admin or rule values, and rules win over AI [19].
  - Items marked Ready are frozen [19].
  - Fields "required by policy" are left for the cardholder [19].
  - Auto-mark ready is gated by a **materiality threshold (USD)**, and eligibility is re-checked before nightly sync [19].
- **Learning:**
  - On override, Ramp "may ask why." A short note (e.g. "client meal, not team") becomes guidance and can **re-evaluate related unsynced AI-coded items**, but never manual or rule-coded ones [19].
  - A written "accounting policy" holds coding guidance in plain language [19][20].
  - Limitation: users cannot see the feedback they have submitted [19].
- **Claims (vendor):** 98% accuracy on "Ready to Sync" items, measured as synced without later edits. 70% fewer corrections after 250 transactions [7].

**Interpretation:** The "fill blanks, never overwrite a human or a rule" rule, plus per-field provenance icons, is a cheap and very legible trust contract. Reclaim could copy it directly for category and GL suggestions.

### 2.4 AP Agents (Bill Pay): closest analogue to Reclaim

**Verified** [21] unless noted.
- **AP Inbox Automation (beta):**
  - Reads one Gmail or Outlook inbox, applies intake rules, removes duplicates, creates draft bills or credits, and attaches documents.
  - It can **draft replies to vendor emails**, a toggle controlled by intake reply rules. Signatures are set by the inbox owner.
  - An **AP intake log** lists every outcome (draft created, duplicate, unreadable, skipped/filtered).
  - Notifications for failed or skipped items are opt-in.
- **Smart OCR (invoice intelligence):**
  - Extracts header fields, amounts, and line items (description, quantity, unit price, tax) from the document set as "Invoice." It takes about 30–60 seconds and runs once per bill [22].
  - An **Ask Ramp chat icon sits on the invoice itself**. Plain-language instructions there (e.g. "group shipping and handling into one line") are saved and appear in an **Instructions tab** at the top of the bill [22].
  - It learns per vendor from history and corrections [22].
- **AP Policy Review (beta):**
  - Checks each draft or bill against an **AP Review Policy document**, using contracts, linked POs, budgets and supporting documents.
  - Findings show **at the top of the bill**, with feedback buttons, automation recommendations, and an Ask Ramp panel on the right.
  - Preferences given in chat are saved ("Ramp will save your preferences and apply them to future bills"). Vendor-specific policy documents are supported.
- **Automatic bill creation:**
  - An Allow / Don't allow setting. Bills are created only when every check passes and vendor coding accuracy is high.
  - Blocked for excluded vendors, vendors with thin history, bills with no approvers, possible duplicates, and unresolved fraud risk.
  - "Automatic creation does not approve a bill or bypass any approvers."
- **Approval agent:** Summarizes vendor history, contract terms, coding and prior bills, then recommends approval or further review. "You stay in control. The clicks go away." Vendor-reported: 90,000 recommendations, about 90% accepted [5][23].
- **Fraud detection:**
  - Runs before payment. Alerts on the bill are yellow (medium) or red (high) and name the concern: changed bank details, unusual amount, unverified vendor [24].
  - Ramp tells users to verify with the vendor out of band [24].
  - Dismissing a **red alert requires a typed reason**, stored in the bill's activity tab. Both alert levels log who dismissed them [24].
- **Automatic card payments:** Creates a single-use card for the invoice amount and enters it in the vendor's portal on the due date. Users pick "Pay automatically / Send card to vendor / Use card myself."

**Interpretation:** For Reclaim's Recovery Autopilot, the closest precedents are drafted vendor replies, an intake log, a required reason to dismiss a red flag, and auto-creation that never skips approval. Ramp lets the agent *prepare* money-moving objects but keeps a human approval step between preparation and payment, with one exception: auto card payment for already-approved bills.

### 2.5 Contract summary, vendor intelligence, price intelligence

**Verified**
- **Contract summary (alpha):**
  - Reads attached MSAs, SOWs and order forms. A renewal summary card sits on the contract Overview tab, and a full brief opens on its own page [25].
  - Each extracted term (renewal and termination dates, payment terms, overages, liability caps, SLAs, data rights) shows the **value, a plain-language description, and source references to contract sections** [25].
  - Line items show P25 / median / P75 benchmarks labelled *Below market / Typical / Above market* [25].
  - An AI chat grounded in the contract can **draft negotiation emails** [25].
  - "Advisory only," and it does not approve or reject contracts [25].
- **Price Intelligence:**
  - A "Price insights" action on the vendor profile opens Ask Ramp scoped to that vendor [26].
  - Data comes from uploaded contracts, invoices and receipts, plus anonymized transactions across customers [26].
  - The page discloses that results "may be based on incomplete or outdated data" [26].
- **Savings Insights:** An Insights tab for duplicate subscriptions, overspend, and missed rewards. Monthly spend-increase alerts were retired [27].

**Interpretation:** Contract terms with source references, and benchmark labels instead of raw percentiles, are the right grain for Reclaim's vendor intelligence. Every claim should cite the document clause or ledger row behind it.

### 2.6 Ask Ramp (conversational assistant) and Reporting Agent

**Verified**
- **Ask Ramp:**
  - A full chat page, plus an icon in the left sidebar on every page [28].
  - It answers product and account questions and "can take actions on your behalf," such as approving requests or updating transactions [28].
  - Conversation history is private to each user [28].
  - The help page doesn't say whether it confirms before acting.
- **Ask Ramp embedded in tools:** It appears as a chat panel inside editors:
  - Spend Program editor: changes are highlighted and stay unsaved, and "Ask Ramp does not publish the program for you" [29].
  - Procurement playbook editor: suggestions need Apply / Apply all, then Save [30].
  - Bills (see 2.4) [21][22].
- **Reporting Agent:**
  - Opened from Reports via "Add report → Ask Ramp," or by clicking an existing chart and choosing Ask Ramp [31].
  - It returns charts, tables and written insights, and you refine them in chat [31].
  - You **cannot save from the AI panel**. You open the report and choose "Save to dashboard" [31].
  - It lists what it won't do (single transactions, raw CSV) and points to the right tool for each [31].
- **Architecture:** Ramp merged many narrow agents into one agent with hundreds of shared tools, behind a single chat surface placed "alongside traditional buttons and tables, since not every task needs a chat interface" [8][9].
- **Ramp Research (internal analyst agent):** Runs in Slack, keeps context across a thread, and shows in-thread CSV previews so users can check results. Tests check intermediate tool calls, not just answers [32].

**Interpretation:** Ramp's chat is a **router to the same objects and editors**, not a separate world. Chat-made changes land as unsaved diffs in the real editor, or as a report you save explicitly.

### 2.7 Memos, receipts, merchant fixes (background automation)

**Verified**
- **Memos:**
  - Auto-filled with no review for SaaS, fuel and parking. Elsewhere they show as clickable suggestions on the Homepage [33].
  - Ramp "steps back" automation when users often edit its suggestions and steps forward when they accept them. This is per-user adaptive autonomy [33].
- **Receipts:** Matched to transactions automatically [33].
- **Merchant corrections:**
  - A user files a fix. The LLM must choose from a fixed set of actions (create, update, or reassign), and targets are limited to retrieved candidates [34].
  - Rejected requests used to give no response. Now a second LLM rewrites the rejection reasoning in plain language [34].

### 2.8 Tour Guide

**Verified** [35]
- The agent drives the user's cursor one action at a time, with a banner explaining each step. "Users can see all the agent actions and interrupt or take control of the agent at any point."
- Complex pages (dense tables, canvases) are hard-blocked.

### 2.9 Agent-facing skills (agents.ramp.com)

**Verified** [12]: Ramp's own approval skill for outside agents requires:
- a `rationale` string on every approve or reject;
- showing item details before acting ("never blind-approve");
- a reason for every rejection;
- one confirmation for bulk actions, followed by a success/failure report;
- confirmation before approvals, because "approvals can't be undone."

Bill approvals are **not** exposed to the CLI at all, so users are sent to the app.

**Interpretation:** Ramp writes stricter rules for outside agents than for its in-app UI. Bill approval, the highest-risk action, stays human-in-app.

---

## 3. Other products (shorter)

| Product | Pattern | Evidence |
|---|---|---|
| **Brex Assistant** | Auto-pilot is on by default for employees and fills receipts, memos and attendees from calendar context. Turning it off switches to one-click "smart suggestions." There is an activity view, plus push notifications when it acts. Managers get NL search, receipt audits, auto follow-ups and high-risk flags. The audit agent ranks violations by risk. | [36][37] |
| **BILL W-9 Agent** | Starts automatically when a vendor is added. When it validates a W-9 with **high confidence it approves it with no manual review**. That is the opposite end of the slider from Ramp's bill approvals. | [38][39] |
| **QuickBooks / Intuit agents** | A central **Business Feed** of completed agent tasks "for your review and approval," with bulk approval and "approve or confidently override." The user stays "final authority." | [40][41] |
| **Digits** | Confidence routing: high confidence auto-posts, low confidence goes to a Checklist → Book queue with suggestions. Corrections apply to similar transactions immediately, at client, firm and global level. A per-transaction Activity Log records what changed, when, and by whom. Plain-English "Agent Instructions" compile into deterministic checks. Digits renamed "Autonomous" to "Agentic" GL to signal that professionals stay in the loop. | [42][43] |
| **Linear agents** | Agents are *delegates*: the human assignee keeps accountability. Sessions show typed activities (thought, action, elicitation, response, error) and states (working, awaiting input, done). Views filter by Delegate. Admins write agent guidance at workspace or team level. | [44][45] |
| **Cursor / VS Code agents** | Agents snapshot before editing (checkpoints), show inline per-change Keep/Undo diffs, and offer session-level review. Forum threads show users protesting loudly when auto-apply skipped review, which shows how much they value the review step. | [46][47] |

**Interpretation:** The products split on one axis: does the AI's work land as **finished-but-reversible** (Brex auto-pilot, BILL W-9, Digits high-confidence) or **staged for approval** (Ramp bills, Intuit feed, Ramp procurement)? Everyone sorts this by risk. Low-stakes, reversible fields are automatic. Anything that moves money or speaks to a counterparty is staged.

---

## 4. Answers (Interpretation)

### (a) Inline, a dedicated workspace, or an approvals center?

Ramp's evidence points to **all three, in a fixed hierarchy, sharing one agent and one record**:

1. **Inline is the default, and where most of the value is.** That means provenance icons on fields, verdict badges in table columns, findings pinned to the top of a bill, hover-for-why, and a chat icon on the invoice [13][19][21][22]. Most AI output never needs the user to open a chat.
2. **The approvals center is the triage layer.** Ramp's Homepage task feed sorts work into "ready to approve / to review / ready to reject," with bulk actions and Smart Groups [14][19][48]. It shows the same verdicts as the inline badges, grouped by what the human must do. Intuit's Business Feed is the same idea [40].
3. **A dedicated chat workspace is the escape hatch, not the home.** Ask Ramp exists as a page and sidebar icon, but Ramp mostly docks it *inside* editors (Spend Programs, playbooks, bills). It writes **unsaved diffs into the real editor** or a report you must save [29][30][31]. Ramp's own team says chat sits "alongside traditional buttons and tables" [9].

**Recommended mix for Reclaim:**
- Investigation evidence, categorization and vendor facts go **inline** on the finding, case and vendor pages.
- Everything the AI wants to *do* (send outreach, mark recovered, change a category in bulk, update memory) goes in the **Approvals Center**.
- The **assistant** is a docked right panel that is aware of the current case or vendor. It can propose, but its proposals land in the same approval objects, never as a side channel.

### (b) "Analyst inside the product" vs "chatbot bolted onto a dashboard"

From Ramp's evidence, the difference comes down to:

- **It does work before you ask.** The first pass is automatic: findings on the bill, coding on the field, grouped review queues [7][19][21]. A chatbot waits for a prompt.
- **It produces domain objects, not prose.** A verdict in one of three categories, a coded field, a draft bill, a draft reply, a structured procurement report with typed fields that drive workflow routing [14][21][30]. Its output plugs into the product's own state machine.
- **Every claim is cited to the customer's own material.** Policy section and version, contract clause, prior bills, vendor history [14][15][25]. Ramp's rule: "All facts and figures should be grounded in easily verifiable context."
- **It has a stated opinion and a stated doubt.** It says "Requires review" with reasons, not a 0.73 score. Uncertainty is styled as a normal outcome, not an error [15].
- **It knows the business, and the knowledge is editable.** The structured policy, accounting policy, AP review policy, and per-vendor instructions are documents users can read and edit. Corrections flow back into them [13][16][17][19][22].
- **It knows its limits.** It names what it won't do and points to the right tool [31]. It refuses dense pages [35]. It defers on ambiguity [13].
- **It uses the product's own permissions and visibility.** Employees don't see assessments, and only admins apply policy edits [14][16].

The chatbot failure mode is the reverse: output only in a chat window, uncited, unconnected to records, and nothing remembered.

### (c) Concrete patterns for supervised autonomy (for Recovery Autopilot and the Approvals Center)

1. **Three verdicts plus "needs you," never a percentage.** Ready to send / Needs review / Don't pursue, each with 2–4 cited reasons [14][15]. Treat "unsure" as a first-class state and track its rate as a health metric [9].
2. **Draft-to-staged-to-sent, with no hidden jump.** The agent can draft vendor outreach (Ramp drafts AP replies [21] and negotiation emails [25]). Sending is a separate, approvable event, like "auto-creation does not approve a bill" [21]. Show the exact email, recipient, attachments (evidence pack), and the amount claimed.
3. **Evidence attached to every proposal.** Show the ledger rows, invoice lines, contract clause, prior correspondence and dates, each one linked to its source, the way contract terms link to sections [25] and policy citations link to the policy [15].
4. **An autonomy slider with deterministic hard stops.** Per playbook, the steps run suggest only, then auto-draft, then auto-send under conditions. Conditions can be amount under $X, vendor allowlist, first contact vs follow-up, and no open dispute. Hard blocks cover vendors on a blocklist, amounts above materiality, unresolved fraud signals, and thin vendor history [14][15][19][21]. Start everyone at "suggest" and let them promote it [8][15].
5. **Never overwrite a human or a rule.** The AI fills blanks only, and its values carry a provenance icon (person, rule, or AI) [19].
6. **Friction proportional to risk.** Overriding a red flag requires a typed reason, which is saved [24]. Bulk approval takes one confirmation plus a per-item result report [12]. Irreversible actions (send, mark recovered) need explicit confirmation, because "approvals can't be undone" [12].
7. **Every override teaches, and the lesson is visible.** Ask "why?" on override [19]. Offer "the rule is wrong" so a correction becomes an edit to business memory, previewed as a diff and applied only by an admin [16]. Re-evaluate only related *unsent / unsynced* items [19]. Unlike Ramp, **let users view and delete what was learned**, since Ramp admits users cannot review submitted feedback [19].
8. **Per-object activity feed as the audit trail.** Record proposal, rationale, sources, memory/policy version, re-assessments when new information arrives, approver, overrides with reasons, and sent message ID [13][14][24]. Add a run log for background jobs, like Ramp's AP intake log [21].
9. **Undo where possible, honest labels where not.** Use staged changes (Ramp's unsaved highlighted diffs [29]) and checkpoints (Cursor [46]) before commit. After send, offer the real remedy (a retraction or follow-up draft) instead of a fake undo.
10. **Step automation back when humans keep editing.** Ramp lowers memo automation when users often edit its suggestions [33]. The same rule fits outreach drafts: if approvers rewrite most of an agent's drafts, demote that playbook to suggest-only and say so.
11. **Bound the agent by role visibility.** Who sees AI assessments and who can apply memory edits is admin-configured [14][16].

---

## 5. References

1. Ramp, "Announcing Ramp Intelligence" — https://ramp.com/blog/announcing-ramp-intelligence
2. PR Newswire, Ramp launches AI-powered capabilities (2023) — https://prnewswire.com/news-releases/ramp-launches-broad-set-of-ai-powered-capabilities-to-save-businesses-time-and-money-leads-financial-technology-sector-in-value-generating-ai-applications-301828616.html
3. Ramp, "Ramp agents: Let finance teams do finance" — https://ramp.com/blog/ramp-agents-announcement
4. CPA Practice Advisor, "Ramp Introduces AI Agents Suited for Controllers" (2025-07-10) — https://www.cpapracticeadvisor.com/2025/07/10/ramp-introduces-ai-agents-suited-for-controllers/164684/
5. Ramp, Agents for AP announcement — https://ramp.com/blog/ramp-ap-agents-announcement
6. CPA Practice Advisor, "Ramp Launches Accounts Payable Agents" (2025-10-07) — https://www.cpapracticeadvisor.com/2025/10/07/ramp-launches-accounts-payable-agents/170422/
7. Ramp, Accounting Agent launch (2026-02-12) — https://ramp.com/blog/accounting-agent-launch
8. Pragmatic Summit summary, "Ramp: Lessons from Building a New AI Product" — https://bulletpointpodcast.com/thepragmaticengineer/ramp-lessons-from-building-a-new-ai-product-the-pragmatic-summit/
9. Write-up of the same talk, "Don't Build a Thousand Agents" (2026-03-19) — https://rexai.top/en/ai/llm/2026-03-19-ramp-one-agent-financial-automation/
10. PR Newswire, Ramp Applied AI Solutions (2026-06) — https://www.prnewswire.com/news-releases/ramp-launches-applied-ai-solutions-helping-enterprises-deploy-ai-agents-across-finance-operations-302796179.html
11. Ramp MCP overview — https://support.ramp.com/ramp-mcp
12. agents.ramp.com, approval dashboard skill — https://agents.ramp.com/skills/ramp-approval-dashboard
13. Ramp Help, Policy Agent Overview — https://support.ramp.com/policy-agent-overview
14. Ramp Help, Use Policy Agent for approvals — https://support.ramp.com/use-policy-agent-for-approvals
15. Ramp Engineering, "How To Build Agents Users Can Trust" — https://engineering.ramp.com/post/how-to-build-agents-users-can-trust
16. Ramp Help, Update your policy during expense review — https://support.ramp.com/update-your-policy-during-expense-review
17. Ramp Help, Policy Suggestions & the Policy Agent — https://support.ramp.com/policy-suggestions-the-policy-agent
18. Ramp Help, Spend Request Review Predictions — https://support.ramp.com/spend-request-review-predictions
19. Ramp Help, Accounting Agent — Enablement & Daily Use (Admin guide) — https://support.ramp.com/hc/en-us/articles/45051740591251-Ramp-Accounting-Agent-Enablement-Daily-Use-Admin-guide
20. Ramp Help, Accounting policy for AI coding — https://support.ramp.com/accounting-policy
21. Ramp Help, AP Agents available in Ramp Bill Pay — https://support.ramp.com/ap-agents-available-in-ramp-bill-pay
22. Ramp Help, Ramp Bill Pay OCR — https://support.ramp.com/ramp-bill-pay-ocr
23. Ramp, Accounts Payable product page — https://ramp.com/accounts-payable
24. Ramp Help, Bill Pay Fraud — https://support.ramp.com/bill-pay-fraud
25. Ramp Help, AI Contract Summary & Vendor Intelligence — https://support.ramp.com/ai-contract-summary-vendor-intelligence
26. Ramp Help, Price Intelligence on Ramp — https://support.ramp.com/hc/en-us/articles/17522214341523-Price-Intelligence-on-Ramp
27. Ramp Help, Ramp Savings Insights — https://support.ramp.com/ramp-savings-insights
28. Ramp Help, Ask Ramp overview — https://support.ramp.com/ask-ramp-overview
29. Ramp Help, Create and edit Spend Programs with AI — https://support.ramp.com/create-and-edit-spend-programs-with-ai
30. Ramp Help, Get started with Ramp Procurement agents — https://support.ramp.com/hc/en-us/articles/46624341086355-Getting-Started-with-Ramp-Procurement-Playbooks
31. Ramp Help, Reporting Agent — https://support.ramp.com/reporting-agent
32. Ramp Engineering, "Meet Ramp Research" — https://engineering.ramp.com/post/meet-ramp-research
33. Ramp Help, Submitting receipts, memos, and accounting — https://support.ramp.com/submitting-receipts-memos-and-accounting-for-your-ramp-transactions
34. Ramp Builders, "How Ramp Fixes Merchant Matches with AI" — https://builders.ramp.com/post/fixing-merchant-classifications-with-ai
35. LangChain Breakout Agents, Ramp Tour Guide — https://www.langchain.com/breakoutagents/ramp
36. Brex Support, Brex Assistant — https://www.brex.com/support/brex-assistant
37. Brex, Agents on Brex — https://www.brex.com/platform/brex-ai
38. BILL, "BILL launches new AI agents" — https://bill.com/blog/bill-launches-new-ai-agents
39. CPA Practice Advisor, "BILL Launches New AI Agents for Touchless Transactions" (2025-10-28) — https://www.cpapracticeadvisor.com/2025/10/28/bill-launches-new-ai-agents-for-touchless-transactions/171782/
40. QuickBooks, Accounting agent for advisors — https://quickbooks.intuit.com/global/resources/accountants/quickbooks-accounting-agent-advisors/
41. QuickBooks, Accounting agent product update — https://quickbooks.intuit.com/ph/resources/product-update/quickbooks-accounting-agent/
42. Digits Help, Digits AI — https://help.digits.com/firms-agentic-general-ledger/digits-ai
43. Digits, "Introducing the Agentic Close" — https://digits.com/blog/agentic-close/
44. Linear Docs, Agents in Linear — https://linear.app/docs/agents-in-linear
45. Linear, "Our approach to building the Agent Interaction SDK" — https://linear.app/blog/our-approach-to-building-the-agent-interaction-sdk
46. Cursor Forum, per-change Keep/Undo and checkpoints threads — https://forum.cursor.com/t/per-change-keep-undo-buttons-missing-after-agent-edits-only-undo-all-available/158983
47. VS Code, Reviewing and controlling agent changes — https://code.visualstudio.com/learn/foundations/reviewing-and-controlling-agent-changes
48. Ramp Help, Introduction to Homepage — https://support.ramp.com/introduction-to-homepage
49. Ramp Help, Reviewing transactions from Ramp cards (Inbox, bulk approve) — https://support.ramp.com/reviewing-transactions-from-ramp-cards
