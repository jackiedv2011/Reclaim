# AI and product-intelligence infrastructure inventory

Read-only audit of `main` at `e94a2d7` plus the uncommitted working tree (2026-11-28). Paths are relative to the repo root. "UI caller" means a call site in `src/` outside tests and outside `src/intelligence/` itself.

## 0. Headline facts

- **Nothing in `src/intelligence/**` is imported by any UI file.** A grep of `src/` for imports from `intelligence`, plus the paths `/api/intelligence`, `/api/jobs`, `/api/notifications` and `/api/ledger`, finds no callers. Spend, vendor profiles, baselines, insights, attention, the account assistant and business memory are all backend or fixture only.
- **`/api/intelligence/*` is off by default.** It needs `RECLAIM_INTELLIGENCE_API=1` (`server/config.ts:126`, wired at `server/app.ts:120`). `/api/ledger/*` needs `RECLAIM_SERVER_LEDGER=true` (`server/config.ts:127`, `server/ledgerRoutes.ts:100`).
- **External AI is off for every account by default.** The policy row defaults to `mode: 'off'` (`server/aiGateway/policy.ts:146`). Automatic AI is a hard-coded `false` constant (`server/aiGateway/policy.ts:78`) that `run()` enforces (`server/aiGateway/service.ts:135`).
- **No scheduler runs.** `startScheduler` (`server/jobs/runner.ts:495`) is never called, and `server/index.ts` starts none. Jobs run only through `POST /api/jobs/scan`, `POST /api/intelligence/insights/refresh`, or a test calling `tick`/`runDue`. Nothing in the UI calls any of these.
- **What the UI does expose** (all in `src/components/ai/*`, through `src/lib/ai/gatewayClient.ts`):
  - an AI on/off switch and a consent list;
  - a consent preview sheet;
  - a pending-approvals card inside Recoveries;
  - vendor replies, with an AI classify button;
  - case documents, with an AI reading button;
  - "Draft with AI";
  - the per-case rule-based assistant.

## 1. AI gateway (J1): `server/aiGateway/**`

| Aspect | Detail |
|---|---|
| What it does | The only path from case data to a model. For each run, in order: tenant policy, permission, input schema, a task-built pseudonymised packet, consent resolution, budgets, the provider call with a timeout and bounded retry, output schema, validators, local name restoration. Every run is logged by hash only. Every failure falls back to the task's deterministic answer. |
| Entry points | `AiExecutionService`: `server/aiGateway/service.ts:47`<br>`preview`: `:105`<br>`consent`: `:114`<br>`run`: `:127`<br>`registry`: `:78`<br>Built in `server/app.ts:93-94` with `createAnthropicProvider` (`server/aiGateway/providers.ts:42`) when `ANTHROPIC_API_KEY` is set; `draftServiceProvider` (`server/aiGateway/legacyDraft.ts`) is a test/legacy shim; `createMockProvider` (`providers.ts:75`) |
| Task contract | `AiTask` (`server/aiGateway/types.ts:32`): `id`, `version`, `purpose`, `fields[]`, `permission`, `consentScopes`, `inputSchema`, `outputSchema`, `system`, `maxPacketChars`, `maxOutputTokens`, `build`, `validate`, `finalize`, `fallback` |
| Routes (`server/recoveryRoutes.ts`) | `GET /api/ai/policy` (:96)<br>`PUT /api/ai/policy` `{mode, acknowledged:true}` (:100, `ai.manage`)<br>`GET /api/ai/tasks` (:105)<br>`GET /api/ai/invocations` (:109, `ai.manage`)<br>`POST /api/ai/consents/:id/revoke` (:113)<br>`POST /api/ai/tasks/:task/preview` (:122)<br>`POST /api/ai/tasks/:task/consent` (:126)<br>`POST /api/ai/tasks/:task/run` (:130)<br>Legacy `POST /api/ai/draft` (`server/app.ts:664`), which goes through the gateway (`recoveryRoutes.ts:171`) |
| UI callers | `aiApi.policy/setMode/revoke/invocations`: `AiSettings.tsx:30,71,101` (Settings, `Settings.tsx:92`)<br>`aiApi.preview/consent`: `AiConsentSheet.tsx:114,128-129`<br>`/api/ai/draft`: `draftClient.ts:82`, called from `RecoveryPanels.tsx:178`<br>`GET /api/ai/tasks` and the generic `POST …/run` are **not called by the UI** |
| State | **Partially exposed.** Policy, consent and the invocation log have UI. The generic run endpoint and the task registry are backend only. |
| Consent / safety | Policy modes are `off` or `on_demand` only (`policy.ts:79`). A mode change bumps the version and revokes every consent (`:150-166`).<br>A one-time `packet` consent expires after **`CONSENT_TTL_MS` = 1 h** (`:80`, `:177`), is single-use (`markUsed` `:228`) and is bound to a packet hash. A `field_set` consent is standing until revoked.<br>A consent is invalidated when the task, purpose, field-set hash, provider, model, policy version, project, finding or packet changes (`resolve` `:198-226`).<br>Budgets (`service.ts:30`): **60 runs/day, 400k tokens/day, 2 concurrent, 60 s timeout, 1 retry (max 2)**. `/api/ai/draft` and `/api/assistant/ask` also share `draftLimiter` (30/h, `server/app.ts:107`). `/api/ai/draft` is plan-gated (`aiDrafts`, 402, `app.ts:666`).<br>Pseudonymiser `[[SUPPLIER]]`, `[[INVOICE_n]]` etc. (`pseudonymize.ts:22-54`); the file itself says this is pseudonymisation, not anonymity (`:6-8`).<br>Validators (`validators.ts`): money mentions in any format must be in the packet's allowed amounts; non-USD and percentages are refused; links, contact details, bank details, commitments, legal threats and accusations (outbound) are refused; written dates are refused unless allowed; unknown placeholders are refused (`checkText` `:66-85`); `forgedReferences` `:88`; `scrubFreeText` for user text `:99-116`.<br>The provider frames the packet as data, not instructions (`providers.ts:56`). |
| Data a UI could show | `PreviewResult` (`service.ts:36`): fields, packet (pseudonymised), packetHash, provider/model, policy, `automaticProcessing:'disabled'`<br>`TaskOutcome` (`service.ts:32`): `source: 'ai' \| 'deterministic'` with `code`/`reason`<br>Invocation rows (`ledger.ts:103,173`): task, model, actor, consent, project/finding, packet hash, outcome, `validationCodes`, attempts, tokens<br>The registry (`service.ts:78`) |

### AI task types defined

| Task id | File | Registered? | Purpose / packet | Output (finalised) | Consent scopes | UI |
|---|---|---|---|---|---|---|
| `draft_recovery_request` | `server/aiGateway/tasks/draftRequest.ts:20,70` | Yes (`tasks/index.ts:10`) | Supplier email wording. Pseudonymised supplier, invoice, dates and sender; amounts; scrubbed tone note (`:86-122`) | `{subject, body}` | packet, field_set | "Draft with AI" (`RecoveryPanels.tsx:288`) |
| `classify_supplier_reply` | `server/inbound/aiTask.ts:27,98` | Yes (`inbound/routes.ts:46`) | Category and status of one accepted reply. Scrubbed reply text (≤4,000 chars) with names tokenised | `ReplyClassification` (`classify.ts:47`) with evidence spans and confidence | packet, field_set | VendorReplies "Read with AI" (`VendorReplies.tsx:65`) |
| `summarize_case_evidence` | `server/documents/aiTasks.ts:32,164` | Yes (`documents/routes.ts:72`) | Cited summary of one case's evidence | `{sentences:[{text,citations}]}`, falling back to `EvidenceSummary` | packet, field_set | **None** |
| `second_look` | `server/documents/aiTasks.ts:33,198` | Yes | Ordinary explanations for a flag, plus the evidence that would settle each | `{candidates[], notice}`, falling back to `SecondLook` | packet, field_set | **None** |
| `extract_document_facts` | `server/documents/aiTasks.ts:34,249` | Yes | ≤20 parser-ambiguous lines, scrubbed, ≤160 chars each | `{documentId, facts: ProposedFact[]}` (`origin:'ai'`, `confidence:'low'`) | **packet only** (`:259`); refuses while a standing consent exists (`:266-267`) | CaseDocuments "Read with AI" (`CaseDocuments.tsx:88`) |
| `summarize_insight` | `server/intelligenceWorkstream.ts:159` | **No** (proposed, `:15-17`, README §13 gap 1) | Rule id and description, figures, measures, one citation | Advisory text plus citations | n/a | None |
| `interpret_question` | `server/intelligenceWorkstream.ts:207` | **No** | Scrubbed question and intent ids | Intent mapping | n/a | None |

`src/intelligence/aiGateway.ts:18` declares the port's task union (`summarize_insight | interpret_question`) and a 3-mode policy (`off | drafting_only | full`, `:21`) that does not match the gateway's 2 modes. The adapter maps `on_demand` to `drafting_only` (`intelligenceWorkstream.ts:250-256`). The intelligence routes use `DISABLED_AI_GATEWAY` unless the tenants match (`server/intelligence.ts:258`).

Also present: the legacy `server/ai.ts` (`createDraftService` `:103`, its own `unsupportedAmounts` money check `:64`). It is reachable only through `draftServiceProvider` when `deps.drafts` is injected (tests).

## 2. Approvals (J2): `server/approvals.ts`, `server/recoveryRoutes.ts`

**Object model.**

- **`ProposalView`** (`approvals.ts:88`) fields:
  - `id`, `projectId`, `findingId`, `kind`, `actionType`, `origin`, `status`, `reason`;
  - `sourceRefs[]`, `requiredPermission`;
  - `payload` (sealed at rest), `payloadHash`, `caseFingerprint`, `caseRevision`;
  - `createdBy`, `createdAt`, `expiresAt`, `decidedBy`, `decidedAt`, `decisionNote`, `resultCode`;
  - `supersedes`, `commandId`;
  - `stale`, which is computed on read.
- **What can be approved** (`ProposalPayloadSchema`, `:44`):
  - `case_command` with one of `vendor_update`, `followup`, `followup_days`, `contact_hold`, `settlement`, `close`, `reconcile` (input schemas at `:31-40`);
  - `approve_request` (the exact package: subject, body, attachment, recipient, amount, method);
  - `send_request` (to, cc, subject, body, amount, generation);
  - `send_follow_up` (… plus a sequence number from 1 to 5).
- **Origins and what each may propose** (`:26`, `ALLOWED` `:61-68`):

  | Origin | May propose |
  |---|---|
  | `user` | anything |
  | `job` | `send_follow_up`, `followup` |
  | `inbound` | `vendor_update`, `followup`, `contact_hold` |
  | `ai` | `vendor_update`, `followup`, `send_follow_up` |
  | `document` | `vendor_update` |
  | `return_match` | `settlement` |

  Text or AI can never propose money, a close or a send of a request.
- **States** (`:28`): `pending → executing → executed | failed`; `pending → rejected | expired | stale | superseded`. The default TTL is **7 days** (`:221`).
- **Who approves.** Every kind needs `case.approve` (`:72`). Jobs and webhooks act through `systemContext`, which holds `case.read` and `case.propose` only (`server/tenant.ts:49-51`), so they can never approve. Separation of duties is coded (`approvals.ts:157,165,293`) but off while `tenantForUser` is the single-user fixture (`tenant.ts:41-43`, source `single_user_fixture`). AI-classified replies are proposed as `systemContext('ai')` so that the same person can approve them (`inbound/routes.ts:114-115`).
- **Approve flow.** `claimForExecution` checks the payload hash, expiry, separation of duties and staleness (`:281-301`). `execute` then runs a case command or internally dispatches to the Gmail routes (`recoveryRoutes.ts:65-84`, `:54-63`).

**Routes:**

| Route | Location |
|---|---|
| `GET /api/approvals?status&projectId&findingId` | `recoveryRoutes.ts:135` |
| `POST /api/approvals` | `:142` (origin forced to `user`) |
| `GET /api/approvals/:id` | `:150` |
| `GET …/events` | `:151` |
| `POST …/reject` | `:152` |
| `POST …/edit` | `:156` (supersedes the old proposal) |
| `POST …/approve {payloadHash}` | `:160` |

**UI.**

- `ApprovalsPanel` (`src/components/ai/ApprovalsPanel.tsx:52`), mounted only in Recoveries (`Recoveries.tsx:106`), calls `list('pending')`, `approve` and `reject` (`gatewayClient.ts:131-135`).
- It does **not** call edit, events, get or propose.
- It does not show the email body: only "To … · subject" (`ApprovalsPanel.tsx:33-35`, `:104-105`).
- It resolves vendors only from the current audit's rows (`Recoveries.tsx:106`), so proposals from other audits show as "Case".
- **State: partially exposed.** No centralised approvals destination exists.

**Data for UI:** the `ProposalView` above; events are `{at, actor, event, code}` (`approvals.ts:250-253`).

## 3. Jobs and notifications (J3): `server/jobs/**`

| Job kind | Defined | What it does | Side effects |
|---|---|---|---|
| `recovery.scan` | `handlers.ts:28,111` | Plans per-case jobs for one tenant | enqueue |
| `recovery.reminder` | `:29,164` | `caseReminders` (`:58`) gives `awaiting_approval`, `vendor_reply`, `follow_up_due` and `unreconciled_return` notifications | notification |
| `recovery.prepare_follow_up` | `:30,182` | Re-checks a dozen guards, builds deterministic follow-up text (`followUpText.ts`), proposes `send_follow_up` with `origin:'job'` (`:225-232`), adds a `follow_up_prepared` notification | proposal |
| `recovery.collect_evidence` | `:31,239` | Raises an `evidence_gap` notification with missing/contradiction counts | notification |
| `notify.digest` | `:32,258` | Opt-in daily digest. The transport is null by default (`system.ts:46`), so it ends `skipped_no_transport` | none live |
| `insights.refresh` | `intelligenceWorkstream.ts:598,663`, registered at `app.ts:723` only when the intelligence flag is on | Read-only insight snapshot (in-memory store, `app.ts:117`) | snapshot |
| `quickbooks.sync`, `ledger.scan` | `server/ledgerSync.ts:129,188,251` | Sid's handler interface | **Not registered on the runner anywhere** |

- **Runner:** `JOB_STATUSES` `queued, leased, done, failed, cancelled, dead` (`runner.ts:34`); `planDailyScans`/`planDigests` (`handlers.ts:291-310`); `tick` (`system.ts:54`).
- **Routes** (`server/jobs/routes.ts`):

  | Route | Line |
  |---|---|
  | `GET /api/jobs` | `:43` |
  | `POST /api/jobs/scan` | `:49` |
  | `GET /api/jobs/:id` | `:58` |
  | `GET /api/jobs/:id/events` | `:64` |
  | `POST /api/jobs/:id/cancel` | `:69` |
  | `GET /api/notifications?unread=1` | `:79` |
  | `GET /api/notifications/preferences` | `:84` |
  | `PUT /api/notifications/preferences` | `:88` |
  | `POST /api/notifications/:id/read` | `:93` |

- **UI:** none. **State: backend only.**
- **Data:**
  - `NOTIFICATION_KINDS`: `follow_up_due`, `follow_up_prepared`, `awaiting_approval`, `proposal_pending`, `vendor_reply`, `unreconciled_return`, `evidence_gap` (`notifications.ts:17-32`);
  - `NotificationView` (`:47`); `Digest` (`:65`); preferences (`:54`, digest off and UTC 08:00 by default, `:63`);
  - `JobView` (fields listed in `docs/workstream-recovery-ai/J3-jobs.md:146`).

## 4. Inbound email and reply classification (J4): `server/inbound/**`

- **What it does.**
  - Issues per-case reply addresses `reply+<token>@INBOUND_DOMAIN` (`inbound/routes.ts:67-78`).
  - Accepts an HMAC-signed webhook (`webhook.ts:1-20`, `verifySignature` `:44`; ±5 min tolerance, replay and dedup guards; only the `fixture` provider exists, `:35`).
  - Quarantines anything that fails DKIM/DMARC, domain, token, generation or stage checks.
  - Classifies accepted replies with rules (`classifyReply` in `classify.ts`, 10 categories at `:23-26`, mapped to statuses at `:30-41`).
  - Proposes a `vendor_update` with `origin:'inbound'` (`webhook.ts:128`).
  - Optional AI reclassification proposes with `origin:'ai'` (`inbound/routes.ts:104-126`).
- **Routes:**

  | Route | Line |
  |---|---|
  | `POST /api/inbound/webhook/:provider` | `routes.ts:53` (no session) |
  | `POST /api/inbound/routes` | `:67` |
  | `GET /api/inbound/routes` | `:79` |
  | `POST /api/inbound/routes/revoke` | `:84` |
  | `GET /api/inbound/messages?projectId&findingId` | `:90` |
  | `GET /api/inbound/messages/:id` | `:100` |
  | `POST /api/inbound/messages/:id/classify` | `:101` |

- **UI.** `VendorReplies` (`src/components/ai/VendorReplies.tsx:38,53,65`) calls list, routes, newAddress and classify. It is mounted in `CaseDetail.tsx:452` only for non-sample, non-internal cases in the confirmed, requested or recovered stage. Revoke is not called.
- **State: partially exposed, and not live.** Both `INBOUND_DOMAIN` and `INBOUND_WEBHOOK_SECRET` default to null (`workstream.ts:56`, `index.ts:21`), so `POST /routes` returns 503 and the webhook is off.
- **Safety:** sanitising (`sanitize.ts`), `instructionLike` detection, quarantine reasons, attachments stored by hash only, and "render as text, never HTML" (J4 doc :43).
- **Data:**
  - `MessageView` (`inbound/store.ts:62`): status, reasons, authentication, from, subject, text/reply, attachment metadata, classification, `proposalId`/`proposalCode`;
  - `ReplyClassification` (`classify.ts:47`): category, status, amount, method, expectedDate, evidence spans, amount and date candidates, flags, confidence.

## 5. Documents and evidence intelligence (J5): `server/documents/**`

- **What it does.**
  - Intake is magic-byte sniffed, capped at 2 MB, sealed at rest and retained 365 days (`store.ts:20`).
  - The deterministic parser `extractDocument` (`extract.ts:133`) produces `ProposedFact`s with line provenance and ambiguity reasons. Instruction-like and bank-detail lines are withheld (`extract.ts:25,62`).
  - The deterministic `EvidenceSummary` (`summary.ts:21,56`) and `SecondLook` (`secondLook.ts:35,61`; 7 explanation kinds at `:20`) each have an AI counterpart.
  - Fact hand-off goes to a `FactVerifier` that is a **fixture** (`facts.ts:126`).
  - PDFs are stored but never read: there is no OCR.
- **Routes** (`documents/routes.ts:6-15`):

  | Route | Notes |
  |---|---|
  | `POST /api/documents` | |
  | `GET /api/documents?projectId&findingId` | |
  | `GET /api/documents/:id` | |
  | `DELETE /api/documents/:id` | |
  | `POST /api/documents/:id/extract` | |
  | `POST /api/documents/:id/extract/ai` | |
  | `POST /api/documents/:id/facts/:factId/handoff` | |
  | `GET /api/recovery/cases/:projectId/:findingId/evidence` | summary, second look, documents, facts |
  | `POST /api/recovery/cases/:p/:f/summary/ai` | |
  | `POST /api/recovery/cases/:p/:f/second-look/ai` | |

- **UI.** `CaseDocuments` (`src/components/ai/CaseDocuments.tsx:38,61,68,71,80,88,152`) covers list, get, upload, extract, extract/ai and delete. It is mounted at `CaseDetail.tsx:453` (same stage gate as replies). The **evidence summary, second look (deterministic and AI) and fact hand-off are not called anywhere.**
- **State: partially exposed.**
- **Data:**
  - `EvidenceSummary` (`summary.ts:21`): cited sentences, gate, missingEvidence, contradictions, amountBreakdown, supplierReplies, documents, facts, limitation;
  - `SecondLook` (`secondLook.ts:35`): detector block plus candidates (kind, `indicated`/`not_indicated`, explanation, citations, evidenceGap, reviewerCheck, nextActions);
  - `ProposedFact` and `FactView` (`facts.ts:55,73`).

## 6. Case assistant (shipped): `server/assistant.ts`

- **What it does.** A deterministic, regex-routed Q&A over one saved case. It matches the question against amount, evidence, timeline, rule and next-step patterns (`answerCaseQuestion` `:79-111`), with citations. No model is called and imported text never enters the answer.
- **Route:** `POST /api/assistant/ask` (`server/app.ts:656`).
- **UI:** `CaseAssistant` (`src/workspace/views/CaseAssistant.tsx:23`) in the case side panel (`CaseDetail.tsx:545`). It offers 4 suggested questions (`:5`) and shows only the latest answer, with no history.
- **State: shipped in UI.**
- **Data:** `AssistantAnswer {answer, citations[], limitation, helpVersion}` (`assistant.ts:22`).

## 7. Product-intelligence read models: `src/intelligence/**` and `server/intelligence.ts`

Every route below sits under `/api/intelligence/` (`server/intelligence.ts:124-193`), needs `RECLAIM_INTELLIGENCE_API=1`, is rate-limited per user (`:233`), and returns a `ReadModelEnvelope<T>` (`src/intelligence/contracts.ts:172`). The envelope carries `result | null`, `coverage[]`, `freshness`, `origin`, `sources[]`, `exclusions[]` and `warnings[]`. `viewModels.ts` turns envelopes into UI states (`uiStateOf` `:65`, states `ready | empty | partial | stale | not_covered` `:18`) and holds draft copy (`DRAFT_COVERAGE_COPY` `:29`, `DRAFT_RECOVERY_LABELS` `:110`). **UI callers for every row: none.**

| Capability | Function (file:line) | Route | State | Notable shapes and constraints |
|---|---|---|---|---|
| Attention queue | `attentionQueue` `attention.ts:488`; `attentionWithApprovals` `server/intelligenceWorkstream.ts:472` | `GET attention?include=&limit=&cursor=` | backend only | `AttentionItem` `attention.ts:146`: 14 kinds (`:88-104`), 3 categories (`:112`), `allowedInteractions`, `cautions`, amount kind. `proposeApprovalAction` `:654` makes typed proposals and never executes |
| Spend summary, vendor, category, trend | `spend.ts:360,524,598,674` | `GET spend/summary`, `spend/vendors`, `spend/categories`, `spend/trend` (`?from&to`) | backend only | Gross per currency only, `net: null` (S-2); `CategorySpendRow` `spend.ts:580` uses the **recorded** category; nothing is inferred (`UNCATEGORIZED_LABEL` `:578`) |
| Import coverage | `importCoverageSummary` `spend.ts:793` | `GET coverage` | backend only | `ImportCoverageSummary` `:774` |
| Recovery visibility | `recoveryOverview` `recoveryVisibility.ts:373`; `recoveryByVendor` `:418` | `GET recovery`, `GET recovery/vendors` | backend only | Six figures, never summed (`:82-96`); matched returns "not available" until return matching (S-5) |
| Vendor profiles | `vendorProfiles` / `vendorProfile` `vendorProfiles.ts:567,590` | `GET vendors`, `GET vendors/:key` | backend only | `VendorProfile` `:143`: spend, baselines, recurring series, recent change, cases, evidence quality, aliases, memory influence. The `business_memory_not_persisted` warning is always appended (`server/intelligence.ts:112-114`) |
| Baselines | `vendorBaselines` `baselines.ts:279` | `GET baselines` | backend only | Minimum 5 payments and 3 covered months; MAD k=3 (`:33-50`) |
| Insights | `generateInsights` `insights.ts:1549`; `readInsights` `insightRefresh.ts:218` | `GET insights`, `GET insights/latest`, `POST insights/refresh` | backend only | 9 rules (`insights.ts:59-89`); `Insight` `:204` with figures, measures, `nextAction` (all `sideEffects:'none'`), `influencedBy`, dismissal, `advisorySummary`, `ai.status`. Forbidden words (`:460`). No dismiss route (no persistence, `server/intelligence.ts:116-122`). AI summaries are capped at 10 per call (`:145`) and are effectively `unavailable` (task unregistered) |
| Account assistant | `askAccount` `assistant.ts:1766` | `POST assistant/ask {question, subject?}` | backend only | 9 intents (`:94-104`, registry `:119`). `AccountAnswer` `:382`: answer, figures, citations, coverage, uncertainty, `proposal` (`ActionProposal` `:366`: `requiresHumanApproval:true`, `executed:false`, no bulk), `routeHint`, `answerSource:'deterministic_templates'`, `retention:'not_persisted'` |
| Business memory | `validateFeedbackInput` `memory.ts:481`; `InMemoryFeedbackStore` `:584`; `influenceFor` `:1149`; `suppressionProposals` `:1053`; export/delete `:691,699` | **none** (S-7) | fixture/design only | 6 kinds (`:63-70`); scopes vendor, recurring series, case, source records (`:75-80`); revocable; suppression is only *proposed*. Proposed DDL is in `docs/product-intelligence/business-memory.md` §5, not applied |
| Ledger-backed sources and tenancy | `resolveIntelligenceSources` `server/intelligenceLedger.ts:663`; `tenantContextFromMembership` `:615`; return matching `:433,534` | (affects all of the above; `?tenant=`) | backend only, both flags off | Org roles owner/admin/member/viewer (`server/tenancy.ts:21-28`). Approvals, AI and jobs stay user-keyed; with org tenancy they fall back with `recovery_services_not_organisation_scoped` (`server/intelligence.ts:257-262`) |
| Design fixtures | `src/intelligence/fixtures/synthetic.ts`; JSON in `docs/product-intelligence/fixtures/*.json` (13 files) | n/a | fixture | Regenerate with `UPDATE_DESIGN_FIXTURES=1 npx vitest run src/intelligence/designFixtures.test.ts` |

## 8. Deterministic detection and claims

- `detectFindings` (`src/lib/detection.ts:1087`) emits the following finding types:
  - `exact_duplicate` (`:469,502`)
  - `near_duplicate` (`:715,789`)
  - `overpayment` (`:825`)
  - `unclaimed_discount` (`:877`)
  - `missed_discount` (`:916`)
  - `bank_account_change` (`:960`)
  - `amount_outlier` (`:1006`)
  - `shared_invoice_number` (`:1052`)
- Recurring series: `recurringSeriesOf` (`:593`).
- `src/lib/claims.ts:11-29` separates claims from non-claims and at-risk types.
- The evidence gate is `evaluateEligibility` (`src/recovery/eligibility.ts`), used by the assistant, jobs and drafting.
- **State: shipped in UI** (Findings, Case detail).

## 9. Integration points

| Integration | Files | Routes | Scope / limits | UI |
|---|---|---|---|---|
| Gmail send | `server/gmail.ts` (`GMAIL_PATH` `:28`) | `GET /api/integrations/gmail` (:547), `/attempts` (:554), `/connect` (:564), `/callback` (:577), `POST /disconnect` (:606), `/send` (:612), `/follow-up` (:673) | `gmail.send` scope only (`:106`); `MAX_FOLLOW_UPS=5`, 24 h minimum gap (`:233-234`); exact-version send; approvals dispatch here internally | `src/lib/gmailApi.ts:46-132` (shipped) |
| QuickBooks Online | `server/quickbooks.ts`, `server/quickbooksFacts.ts`, `server/app.ts:391-495` | `/api/integrations/quickbooks` (+ `/connect`, `/callback`, `/sync`, `/link`, `/disconnect`) | GET-only adapter limited to `LEDGER_ENTITIES` Vendor, Bill, BillPayment, VendorCredit, Deposit, Purchase (`quickbooks.ts:75`); CDC 30 days; sandbox by default | `src/lib/quickbooksApi.ts` (shipped). The `quickbooks.sync` job handler is not registered |
| Inbound email | §4 | §4 | Off without `INBOUND_*` | VendorReplies |
| Server ledger | `server/ledger.ts`, `server/ledgerRoutes.ts` | `POST /api/ledger/imports`, `/mappings/proposals`, `/mappings`; `GET /imports`, `/records`, `/findings`, `/aggregates` (`ledgerRoutes.ts:53-90`) | Flag off by default | None |
| Anthropic | `server/aiGateway/providers.ts:42` | n/a | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` default `claude-sonnet-5-5` (`config.ts:113-114`, `.env.example:41-42`). The handoff says the default is `claude-opus-5` and unverified (`HANDOFF.md`, Security section), which conflicts with the config | n/a |
| Smoke test | `scripts/ai-smoke.ts` | Drives a live dev server: test account, synthetic case, AI on, one real draft | Dev only | n/a |

## 10. Target capability map

| Target | What exists | Gap for the redesign |
|---|---|---|
| Deterministic discrepancy detection | **Shipped.** 8 rules, evidence gate, claims split (§8). | The coverage and freshness envelope from intelligence is not shown on main screens (screen-inventory). |
| AI-assisted investigations | **Backend only.** `second_look` and `summarize_case_evidence` (deterministic plus AI) with citations, and the `/evidence` endpoint (§5). The case assistant (rule-based) is shipped. | No UI for second look, evidence summary or AI summary. No investigation workspace or history. |
| Spending analytics and categorization | **Backend only, behind a flag.** Spend summary, vendor, category, trend and coverage (§7). Categorisation is *recorded* categories only; none are inferred. | No spending view at all. Founder decision D5. No chart library (Recharts absent). |
| Vendor intelligence | **Backend only.** Vendor profiles, baselines, aliases (proposed only), recurring series, recent change. | No vendor page. `routeHint vendor:<key>` is marked `existing:false` (assistant-contract §2). |
| Business-specific memory / learning | **Fixture/design only.** Full validation, influence and suppression-proposal logic, in memory. | No persistence (S-7), no write route, every response carries `business_memory_not_persisted`. |
| Proactive financial insights | **Backend only.** 9 insight rules, snapshot refresh job (in-memory snapshots), AI summary hook (task unregistered). | No insight surface. No scheduler, so "proactive" needs a manual refresh. No dismiss route. |
| Conversational financial assistant | Case assistant **shipped** (single-case, single-turn, regex). Account assistant **backend only** (9 intents, deterministic templates, action proposals). `interpret_question` AI task **planned, unregistered**. | No account-level entry point. Two answer shapes (D8). No conversation history (`retention:'not_persisted'`). |
| Supervised Recovery Autopilot | Parts are **backend only**: the follow-up preparation job, origin-restricted proposals, the approvals queue, inbound auto-proposals. `AUTOMATIC_EXTERNAL_AI_ENABLED=false`. The Manual/Guided/Autopilot modes are **planned in docs only** (`plans/RECLAIM_V2_PRODUCT_AND_PRICING_SPEC.md:1800-1817`, `:913`). | No playbook or rule model, no policy UI, no scheduler. Jobs can only propose. |
| Invoice / document intelligence | **Partially exposed.** Upload, deterministic extract and AI extract in CaseDocuments. | No fact hand-off UI. The verifier is a fixture. No PDF/OCR. Facts never affect the case. |
| Centralized approvals | **Partially exposed.** The full `ApprovalService` and API exist. The UI is a pending-only card in Recoveries. | No destination, filters, history or events, edit, or full-body preview. The intelligence attention queue (approval-aware) is unused. Separation of duties is off. |

## 11. Design docs describing the intended UI, and conflicts with the current UI

**Intended UX:**

- **`docs/product-intelligence/design-brief.md`.** The layer serves 8 user jobs (`:29-36`), headed by "What needs me right now?" (the attention queue). The account-wide views, vendor profile, spend, insights and assistant are all specified as data and states, with no visual design.
  - Non-negotiables (`:82-102`):
    - money per currency, never summed across figure types;
    - the inbox shows the exact subject, body, recipient and attachment before approval;
    - approved ≠ sent ≠ recovered;
    - no bulk approval;
    - insight wording stays "in the covered records", with no "fraud/owed/verified/all clear";
    - the assistant computes numbers in code, with citations, and executes nothing from chat;
    - it works with AI off.
  - Open decisions D1–D10 (`:106-117`) cover: recovery labels, where account views live, plan gating, whether the inbox is a separate destination, whether spending is released, standing notices, charts, one or two assistants, correction interaction, and empty-state copy.
- **`docs/product-intelligence/assistant-contract.md:15`** recommends one assistant entry point that routes case questions to `server/assistant.ts` and account questions to `askAccount`.
- **`docs/workstream-recovery-ai/HANDOFF.md`** ("Integration order" step 4 and "Requests collected") and **`contracts.md:88`** ask Aditya for:
  - an approval inbox;
  - an AI settings and consent preview;
  - an inbound panel;
  - an evidence/document panel;
  - notifications with a digest opt-in and time-zone picker;
  - "Draft with AI" **before** approval.
- **`docs/workstream-recovery-ai/J5-documents.md:222`** describes the J5 APIs as "for embedded insights, not a chatbot or a query engine". It also asks the UI to show `authoritative:false`, `fixture:true`, the PDF note and the AI refusal codes.
- **`plans/RECLAIM_V2_PRODUCT_AND_PRICING_SPEC.md`.**
  - The Recovery Case is the primary object: "Do not make an AI assistant the primary object" (`:122`).
  - It defines Manual, Guided and Autopilot recovery modes (`:1800-1817`) and vendor "do not contact" exclusions (`:1830+`).
  - Initial outreach needs approval unless an Autopilot rule exists (`:913`).

**Conflicts:**

1. **Approval preview.** The brief requires the exact body and attachment before approval. `ApprovalsPanel` shows only the recipient and subject, and its "Approve and send" button sends without showing the body (`ApprovalsPanel.tsx:33-35,104-118`).
2. **Inbox placement.** The brief's D4 and the handoff call for an account-wide inbox. The current panel sits inside the per-audit Recoveries page and resolves vendors from that audit only (`Recoveries.tsx:106`).
3. **Draft timing.** The handoff and `contracts.md:88` say drafting can run before approval. The UI still disables "Draft with AI" until the request is approved (`RecoveryPanels.tsx:288`, title "Approve the request first").
4. **Consent sheet flips the account switch.** The gateway models turning AI on as a deliberate owner decision (`PUT /api/ai/policy` with `acknowledged:true`, which revokes all consents). `AiConsentSheet` silently switches the whole account to `on_demand` when someone consents to one task (`AiConsentSheet.tsx:128`).
5. **Unwired AI features are invisible.** "Second look" and "Summarize a case" are labelled for the UI (`gatewayClient.ts:65-66`) but no component calls them.
6. **Spec versus redesign direction.** The V2 spec warns against an assistant-first product (`:122`) and J5 says "not a chatbot". The planned conversational and investigative workspace must therefore stay subordinate to the case and approval objects.
7. **Recovery labels.** Current labels still overstate customer-recorded returns as "Verified returned" and "Money that actually came back" (`screen-inventory.md:114-117`). This breaks the contract that the intelligence layer encodes.
8. **Assistant model.** The current case assistant answers only one case, one turn at a time. The account assistant's intents, proposals and route hints have no surface.

## 12. Top 10 things the redesign must expose that the current UI hides

1. **An account-wide approvals centre** over `GET /api/approvals` (all statuses), with `events`, `edit` (supersede), the full payload body, recipient, cc and attachment, the stale/expired/superseded/failed states, origin badges and the `resultCode` on failure.
   - Evidence: `recoveryRoutes.ts:135-166`; `approvals.ts:28,88`; the UI uses only `list('pending')`, approve and reject (`gatewayClient.ts:131-135`).
2. **The attention queue as the "what needs me" home:** 14 kinds, 3 categories, counts for badges, cautions, and allowed interactions with disabled reasons.
   - Evidence: `attention.ts:88-210`, `server/intelligence.ts:124-136`, `attentionWithApprovals` `intelligenceWorkstream.ts:472`. No UI caller.
3. **Evidence intelligence on the case:** the deterministic `EvidenceSummary` and `SecondLook`, their AI counterparts, and fact hand-off.
   - Evidence: `documents/routes.ts:13-15`; `summary.ts:21`; `secondLook.ts:35`. No UI caller.
4. **Notifications and the digest:** a notification centre with unread count, mark-read, digest opt-in and time zone, and a jobs/activity view (scan status, cancel, events).
   - Evidence: `jobs/routes.ts:43-99`, `notifications.ts:17-32`. No UI caller.
5. **The account assistant**, with structured answers (figures, coverage, uncertainty, citations), action proposals that need human approval, and route hints, unified with the case assistant.
   - Evidence: `assistant.ts:337-404,1766`; `assistant-contract.md:15`; the current `CaseAssistant.tsx:23` is case-only and single-turn.
6. **Insights:** 9 rules with severity, figures, limits, `nextAction`, `influencedBy` and provenance, a refresh action, and snapshot staleness.
   - Evidence: `insights.ts:59-89,204-258`; `insightRefresh.ts:218`; `server/intelligence.ts:157-180`.
7. **Vendor intelligence pages:** profile, baselines, recurring series, recent change, case summary, evidence quality, alias proposals and memory influence.
   - Evidence: `vendorProfiles.ts:143`, `baselines.ts:62-112`, `server/intelligence.ts:143-155,181`.
8. **Spend and coverage views:** per-currency spend by vendor, category and month, with explicit `not_covered` periods, plus the coverage and freshness envelope on every figure.
   - Evidence: `spend.ts:346-793`; `contracts.ts:172-186`; `viewModels.ts:18-65`. Today coverage appears only on Audits (`screen-inventory.md:109`).
9. **AI transparency per action:**
   - which task ran, `source: ai` vs `deterministic` with the fallback `code`/`reason`;
   - validation rejections (`validationCodes`);
   - budget remaining (60 runs and 400k tokens per day);
   - consent scope and expiry (1 h one-time packets);
   - placeholders hidden from the model.

   Today only the settings list and the consent sheet show part of this. Evidence: `service.ts:30-43,131-195`; `ledger.ts:103`; `policy.ts:80`; `AiSettings.tsx:30`.
10. **Business-memory corrections** ("this is intentional", "same supplier", context notes, outcome confirmations) with revocation and an "influenced by" display.
    - This needs S-7 persistence and a write route first; until then the redesign should reserve the interaction.
    - Evidence: `memory.ts:63-106,1149`; `server/intelligence.ts:108-114`; `interface-requests.md` S-7.

Honourable mentions:

- the inbound reply-address revoke and quarantine details (`inbound/routes.ts:84`, `MessageView` reasons and authentication);
- the hidden "Draft with AI before approval" capability (`RecoveryPanels.tsx:288`);
- the Autopilot policy model, which exists only in `plans/` and has no backend beyond proposal-only jobs.
