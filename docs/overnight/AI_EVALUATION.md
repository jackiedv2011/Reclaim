# Phase 4: AI evaluation (desk review, no model calls)

No external model was called during this run. Every comparison below comes from reading the code on this branch and running its tests with the provider keys unset (`server/aiGateway`, `server/documents`, `server/inbound`, `server/intelligence.test.ts`: 9 files, 135 tests passed, mock provider only).

## Fixed rules for any AI feature

- AI never changes an amount, a status, an approval or a send. Its output is text or proposed facts that a person accepts.
- Rule-only mode is the default. It is complete: `policy.ts` defaults every tenant, existing ones included, to `off`, and automatic processing is a constant `false`.
- Every task has a deterministic fallback (`aiGateway/service.ts`).

## The three candidates

| | Import-mapping helper | Evidence second look | ML ranking of findings |
|---|---|---|---|
| What exists | Deterministic `COLUMN_ALIASES` (`csvMapping.ts`), the person's confirmation in `ColumnMatch.tsx`, and versioned per-tenant mappings keyed by header signature (`server/columnMappings.ts`). | Built and tested: the `second_look` and `summarize_case_evidence` tasks (`server/documents/aiTasks.ts`). They are on-demand, behind consent, with scrubbed packets (placeholders for names and invoice numbers, no dates), and their output may cite only ids and amounts that are in the packet. | Nothing beyond the deterministic ordering: largest first, within one currency (`askEngine.ts`). |
| Value to a pilot | Low. The aliases cover common exports, and a confirmed mapping is reused for the next file from the same system. | Medium to high. Evidence review is where trust is won or lost, and a second reading that can only point at what is already in the packet helps without deciding anything. | Low for now. There are no labelled outcomes yet (decided cases with reasons), so a model would have nothing honest to learn from. |
| Main risk | A wrong suggestion (amount paid swapped with invoice amount, say) changes every finding in the file, and a person who trusts the suggestion may not notice. | Over-trust: a reviewer reads "the model agrees" as proof. It needs to be presented as a reading, not a verdict. | Reordering what a reviewer sees decides what gets looked at, and a hidden score could rank one currency against another, which the currency rules forbid. |
| Data that would leave Reclaim | Header names, and possibly sample cell values (supplier names, amounts). | The scrubbed packet only, under a consent naming the task. | Would need the whole finding history. |

## Recommendation

1. **For the pilot, offer only the evidence second look, off by default.** A tenant turns it on per request (`on_demand`). It stays out of any pilot until the open items on `docs/workstream-recovery-ai/pilot-checklist.md` are closed: item 3 (the founders decide whether external AI is offered at all) and item 13 (synthetic or consented data only), plus a check of the provider's model id, data retention and no-training terms (`providers.ts`). Before the first live call, run it on the synthetic goldens through the mock provider and a recorded-response harness. Keep a rate of "the reading cited something not in the packet" (expected 0, because the validators reject it) and a reviewer-agreement count.
2. **Don't build the import-mapping helper.** Add aliases from each pilot's real headers instead. The confirmation step already exists, and a deterministic alias cannot drift.
3. **Don't build ML ranking until there are labels.** First record decided outcomes with reasons (confirm or dismiss, with the dismiss reason; recovered or not) for long enough to have a few hundred decided cases. Then revisit, ranking within one currency only and showing the reasons for each rank.

Rule-only mode is unaffected by every recommendation above.
