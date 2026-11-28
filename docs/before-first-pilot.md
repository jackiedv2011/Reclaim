# Before our first pilot

Written 2026-11-27 from the three workstream handoffs (`docs/workstream/`, `docs/workstream-recovery-ai/`,
`docs/product-intelligence/`), `docs/deploy.md` and a check of the code on main (e94a2d7).

**Who does what:** Aditya owns everything AI. Jagan (with Claude) owns the rest: the software and anything
not done. Sid stays CTO; tell him before changing his areas (ledger, matcher, QuickBooks, return matching)
so two people aren't editing the same files.

## 1. Software to build (no outside accounts needed)

| # | Item | Why it matters | Where |
|---|---|---|---|
| 1 | ~~Overpayment findings can become recovery requests~~ **Done 2026-11-27.** An overpayment now has its own evidence questions (did the payment cover only this bill, did a later charge explain the gap, was it a deposit, plus the refund, credit, void and reversal searches). Once answered, it drafts and approves a request like a duplicate. Unclaimed discounts still have no request path, on purpose: they are savings, not money owed | `src/recovery/eligibility.ts`, `src/workspace/views/EvidencePanel.tsx` |
| 2 | Return reversal: a case step for money that came back and then bounced or was reversed | Today a person has to fix it by hand | `server/approvals.ts`, case commands |
| 3 | Real return matching and fact checking instead of test fixtures (`ReturnMatch`, `FactVerifier`) | Needed before "money back" can be trusted from a bank or QuickBooks record | `src/ledger/`, `server/recoveryFacts.ts` |
| 4 | Early warnings (the deck's "Prevent" step) | Patterns are flagged inside one audit, but nothing warns across uploads | detection + Overview |
| 5 | ~~Security fixes~~ **Done 2026-11-27.** The full content-security policy is enforced (every page of a production build checked, zod's eval probe turned off in the browser). The unused old storage writers are gone. The column-mapping routes are rate-limited. A browser cache left behind with unsent changes is wiped after seven days. Still open: an independent security review by someone outside the team | `server/http.ts`, `src/zodConfig.ts`, `src/ledger/projects.ts` |
| 6 | Real accounts with roles (owner, bookkeeper) and "a different person approves" | Pilot businesses have more than one person | server tenancy |
| 7 | Reply-To header on Gmail sends | So supplier replies come back to the case (needs item 11 to be useful) | Gmail send |
| 8 | Follow-up reminders that run on a schedule (or decide to keep them manual) | The reminder jobs exist but nothing runs them | `server/jobs/` |
| 9 | Spending insights screen | The API exists and is off; there is no screen | `src/intelligence/` |
| 10 | QuickBooks extra fields (credit currency, DocNumber, vendor names) | Blocks the full QuickBooks adapter | QuickBooks facts |

## 2. Needs your accounts or a decision (Claude can prepare, you sign up or decide)

| # | Item |
|---|---|
| 11 | Supplier-reply email: pick a provider and a reply domain, set the DNS records |
| 12 | Staging server: pick a host and a domain, set `DATA_KEY`, HTTPS, daily backups, one restore test (`docs/deploy.md` §8). Docker isn't installed on this Mac, so the image build can't be checked here yet |
| 13 | Google: publish the sign-in consent screen and get `gmail.send` verified, then one live send to a mailbox we own |
| 14 | Stripe in test mode: create the prices, webhook and keys, run one test subscription |
| 15 | QuickBooks sandbox: one live test with a real Intuit developer app |
| 16 | Decide the 10% success fee: how a return is proven before anyone is billed (billing is off until then) |
| 17 | ~~Privacy Policy and Terms updated to match the code~~ **Done 2026-11-27** (`TERMS_VERSION` `2026-11-27-draft`). Still needed: a founder reads both in full, Aditya checks the AI wording, and the host, legal entity, refund terms and liability cap get filled in |
| 18 | Final sign-off on exactly what the pilot includes |

## 3. Aditya (AI)

- Choose the AI provider, check its data terms (no training, retention), set the model and budgets.
- Decide whether pilots get AI at all (it is off for every account today).
- Test that text in a ledger, reply or document can't trick the AI.
- AI wording on the privacy page and consent screens.

## Suggested order

Next: the account steps in `docs/launch-accounts.md` (Stripe, Intuit and Google test keys first, all free), then 12 → 13 → 2 → 3 → 6.
