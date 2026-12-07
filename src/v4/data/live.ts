// Builds V4's data (sample.ts types) from the live ledger: real records, findings, cases, approvals and the account.
// Only findings the plan shows in full are passed in full; the rest are counted, never described (planGates.ts).
import type { APRecord, Finding as LiveFinding, FindingType } from '@/types';
import type { LedgerEnvironment } from '@/ledger/store';
import type { CaseState } from '@/ledger/caseState';
import { activeReturned, settlementsOf } from '@/recovery/financials';
import { claimContext } from '@/recovery/claimLinks';
import { isAtRisk } from '@/lib/claims';
import { caseAmount, figuresOf, ladder, recoveries as liveRecoveries } from '@/workspace/selectors';
import { currencyOf, exposureCurrencyOf, hadCurrencyColumn, UNKNOWN_CURRENCY } from '@/workspace/money';
import { currencyIssues } from '@/lib/currencyCheck';
import { missingReferenceCount, missingReferenceNote } from '@/audit/dataReadiness';
import { toMinor } from '@/lib/currency';
import { buildRuleChecklist, evidenceStrength } from '@/audit/ruleChecklist';
import { buildEvidenceGaps } from '@/audit/evidenceGaps';
import { money } from '../format';
import { setLive } from './sample';
import { setBankFacts } from './vendors-extra';
import type { Answer, Approval, Cents, CurrencyAmount, Draft, Event, Finding, Insight, LiveData, Payment, Person, Proof, Recovery, Status, Track, Vendor } from './sample';

export type LiveInput = {
  env: LedgerEnvironment;
  /** Finding ids the plan shows in full. */
  visible: Set<string>;
  workspaceName: string;
  planLabel: string;
  user: { name: string; email: string } | null;
  approver: { name: string; email: string } | null;
  now?: Date;
};

export const TYPE_LABEL: Record<FindingType, string> = {
  exact_duplicate: 'Duplicate payment',
  near_duplicate: 'Possible duplicate',
  overpayment: 'Overpayment',
  unclaimed_discount: 'Discount not taken',
  missed_discount: 'Discount window missed',
  bank_account_change: 'Bank details changed',
  amount_outlier: 'Unusual amount',
  shared_invoice_number: 'Invoice number shared',
};

/** A ledger amount (major units, e.g. 1.234 KWD) as integer minor units of its own currency (1234). */
const minor = (major: number | null | undefined, currency: string): Cents => toMinor(major ?? 0, currency);
/** USD cents, for the headline figures (ladder), which are USD only. */
const cents = (dollars: number | null | undefined): Cents => minor(dollars, 'USD');
const codeOf = (c: string | null | undefined) => c?.trim().toUpperCase() || null;
/** A row's currency: its own; or, with no currency column and no row naming one, USD (as the headline figures read it,
 *  workspace/money.ts); a blank cell in a currency column, or beside rows that name one, is Unknown, never guessed. */
export const recordCurrencyIn = (records: readonly Pick<APRecord, 'currency' | 'source'>[]) => {
  const anyNamed = records.some((r) => codeOf(r.currency));
  return (r: Pick<APRecord, 'currency' | 'source'>) => codeOf(r.currency) ?? (anyNamed || hadCurrencyColumn(r) ? UNKNOWN_CURRENCY : 'USD');
};
const pad = (n: number) => String(n).padStart(2, '0');
const toDate = (d: Date | string | number) => (d instanceof Date ? d : new Date(d));
export const iso = (d: Date | string | number) => { const x = toDate(d); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));
const shortDay = (s: string) => `${SHORT[Number(s.slice(5, 7)) - 1]} ${Number(s.slice(8, 10))}`;

export const vendorKey = (r: Pick<APRecord, 'canonicalVendorId' | 'vendor'>) =>
  (r.canonicalVendorId || r.vendor || 'unknown').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'unknown';

const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';
const person = (id: string, p: { name: string; email: string } | null, role: string): Person => {
  const full = p?.name?.trim() || p?.email?.split('@')[0] || (id === 'approver' ? 'Your approver' : 'You');
  return { id, name: full.split(/\s+/)[0]!, full, initials: initialsOf(full), email: p?.email ?? '', role };
};
const mostCommon = (xs: (string | null | undefined)[]) => {
  const n = new Map<string, number>();
  xs.forEach((x) => { if (x) n.set(x, (n.get(x) ?? 0) + 1); });
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
};

/** Risk is money to verify before paying again (selectors' atRisk); discounts are Prevention; the rest could come back. */
export function trackOf(f: LiveFinding): Track {
  return isAtRisk(f) ? 'Risk' : f.type === 'unclaimed_discount' || f.type === 'missed_discount' || f.class === 'opportunity' ? 'Prevention' : 'Recoverable';
}

/** V4's one status, from the live decision, recovery stage, approvals, vendor replies and settlements.
 *  `vendorCase`: the case is a vendor recovery (selectors.ts recoveries); otherwise it is an internal review. */
export function statusOf(f: LiveFinding, s: CaseState, vendorCase = trackOf(f) === 'Recoverable'): Status {
  if (s.decision === null) return 'Needs review';
  if (s.decision === 'needs_info') return 'Needs info';
  if (s.decision === 'expected') return 'Dismissed';
  if (!vendorCase) return s.recoveryStage === 'recovered' || s.recoveryStage === 'not_recovered' ? 'Resolved' : 'Investigating';
  const returned = activeReturned(s);
  switch (s.recoveryStage) {
    case 'recovered': return 'Returned';
    case 'not_recovered': return 'Closed (nothing returned)';
    case 'requested':
      if (returned > 0) return 'Partly returned';
      { // the vendor's latest position, not whether they ever agreed
        const last = s.vendorUpdates?.[s.vendorUpdates.length - 1]?.status;
        return last === 'accepted' || last === 'partial_acceptance' ? 'Vendor agreed' : 'With vendor';
      }
    default: return s.approvedAt ? 'Approved' : 'Ready to request';
  }
}

/* ---------------------------------------------------------------- per-finding words, from the rule checklist and records */

/** Strong → Stronger signal, Moderate → Needs more evidence, Limited → Weak signal. Display words only: the
 *  strength and every detection threshold are unchanged. */
export const confidenceLabel = (strength: string): Finding['verdict']['word'] =>
  strength === 'Strong' ? 'Stronger signal' : strength === 'Moderate' ? 'Needs more evidence' : 'Weak signal';

function verdictOf(f: LiveFinding): Finding['verdict'] {
  const checks = buildRuleChecklist(f);
  const strength = evidenceStrength(f);
  const word = confidenceLabel(strength);
  const reasons = f.explanation.split(/(?<=\.)\s+/).filter(Boolean).slice(0, 3).map((text) => ({ text: text.replace(/\.$/, '') }));
  return {
    word, sentence: f.title, reasons,
    checksPassed: checks.filter((c) => c.matched).length,
    checks: checks.map((c) => c.label),
  };
}

const methodOf = (r: APRecord) => r.transactionType?.trim() || (r.quickbooks ? 'QuickBooks payment' : 'Payment');
const fromOf = (r: APRecord, sample: ReadonlySet<string>) => (r.quickbooks ? 'QuickBooks sync' : sample.has(r.importBatchId) ? 'Sample data' : r.source ? 'Uploaded file' : 'Import');

function proofOf(f: LiveFinding, currencyOfRecord: (r: APRecord) => string, findingCurrency: string, sample: ReadonlySet<string>): Proof {
  const [a, b] = f.relatedRecords;
  const paid = (r: APRecord) => money(minor(r.amountPaid, currencyOfRecord(r)), currencyOfRecord(r));
  if (a && b) {
    return {
      kind: 'pair', heads: ['First payment', 'Second payment'],
      rows: [
        { label: 'Paid', a: shortDay(iso(a.paymentDate)), b: shortDay(iso(b.paymentDate)) },
        { label: 'Vendor', a: a.vendor, b: b.vendor },
        { label: 'Method', a: methodOf(a), b: methodOf(b) },
        { label: 'Bill', a: a.invoiceNumber ?? '—', b: b.invoiceNumber ?? '—', missingB: !b.invoiceNumber },
        { label: 'Amount', a: paid(a), b: paid(b), money: true },
        ...(a.sourceAccount || b.sourceAccount ? [{ label: 'Account', a: a.sourceAccount ?? '—', b: b.sourceAccount ?? '—' }] : []),
        { label: 'From', a: fromOf(a, sample), b: fromOf(b, sample) },
      ],
      // The detector's plain-English explanation, not the title again: it says what happened and what to check.
      sentence: f.explanation || f.title,
    };
  }
  const rows: { label: string; value: string; money?: boolean }[] = [];
  if (a) {
    rows.push({ label: 'Paid', value: shortDay(iso(a.paymentDate)) });
    rows.push({ label: 'Bill', value: a.invoiceNumber ?? '—' });
    rows.push({ label: 'Amount paid', value: paid(a), money: true });
    if (a.invoiceAmount != null) rows.push({ label: 'Invoice amount', value: money(minor(a.invoiceAmount, currencyOfRecord(a)), currencyOfRecord(a)), money: true });
    if (a.terms) rows.push({ label: 'Terms', value: a.terms });
    if (a.bankAccountLast4) rows.push({ label: 'Paid to', value: `••${a.bankAccountLast4}` });
  }
  // An unusual amount only makes sense next to what is usual: show the vendor's typical payment and the difference.
  if (a && f.type === 'amount_outlier') {
    rows.push({ label: 'Usual payment', value: money(minor(a.amountPaid - f.dollarImpact, findingCurrency), findingCurrency), money: true });
    rows.push({ label: 'Above usual', value: money(minor(f.dollarImpact, findingCurrency), findingCurrency), money: true });
  } else rows.push({ label: 'Flagged', value: money(minor(f.dollarImpact, findingCurrency), findingCurrency), money: true });
  return { kind: 'facts', rows, sentence: f.explanation || f.title };
}

/**
 * D5: what the owner confirms before a vendor is asked for money. Each item is something they can check in their own
 * bank and books and then tick. Never "ask the vendor first": the request itself is what asks the vendor, so an item
 * like that could never be ticked and Confirm would stay off.
 */
function ownerChecksOf(f: LiveFinding): string[] {
  const gaps = new Set(buildEvidenceGaps(f).map((g) => g.label));
  const out: string[] = [];
  if (gaps.has('Invoice copy')) out.push('You found the bill these payments were for');
  if (gaps.has('Vendor master record')) out.push('Your vendor list shows this is one vendor, not two');
  switch (f.type) {
    case 'exact_duplicate':
    case 'near_duplicate':
      out.push('Both payments cleared your bank account', 'No refund or credit from the vendor since', 'It wasn’t one bill paid in two parts');
      break;
    case 'overpayment':
      out.push('The bill or purchase order shows the lower amount', 'No refund or credit from the vendor since');
      break;
    case 'unclaimed_discount':
      out.push('The vendor’s terms offered this discount', 'No credit for the discount since');
      break;
    case 'amount_outlier':
      out.push('You compared it with the bill and the agreed price', 'No refund or credit from the vendor since');
      break;
    case 'bank_account_change':
      out.push('You called the vendor on a number you already had, and they confirmed the new bank account');
      break;
    case 'missed_discount':
    case 'shared_invoice_number':
      break;
  }
  return out;
}

function quickCheckOf(f: LiveFinding): Finding['quickCheck'] {
  const strength = evidenceStrength(f);
  const tier = strength === 'Strong' ? 'Quick check' : strength === 'Moderate' ? 'Standard' : 'Full';
  const matched = buildRuleChecklist(f).filter((c) => c.matched).map((c) => ({ text: c.label, prefilled: true, source: 'From your file' }));
  const owner = ownerChecksOf(f).map((text) => ({ text, prefilled: false, source: 'You check' }));
  return { tier, items: [...matched, ...owner] };
}

function activityOf(f: LiveFinding, s: CaseState, importName: string, discoveredAt: number | null): Event[] {
  const events: Event[] = (s.history ?? []).slice().reverse().map((h) => ({ date: iso(h.at), who: h.actor || 'You', verb: h.summary.charAt(0).toLowerCase() + h.summary.slice(1) }));
  events.push({ date: iso(discoveredAt ?? f.createdAt ?? Date.now()), who: 'Reclaim', verb: `flagged it in the ${importName}` });
  return events;
}

/* ---------------------------------------------------------------- the build */

export function buildLive(input: LiveInput): LiveData {
  const { env, visible } = input;
  const now = input.now ?? new Date();
  const records = env.records;
  const findings = env.result.findings.filter((f) => visible.has(f.id));

  const me = person('preparer', input.user, 'Preparer');
  // With no named approver, say "your approver" rather than the signed-in person's own name.
  const approver = input.approver ? person('approver', input.approver, 'Approver')
    : { id: 'approver', name: 'your approver', full: 'Your approver', initials: 'AP', email: '', role: 'Approver' };

  // Year shown in charts: the year of the newest payment.
  const latest = records.reduce<Date | null>((m, r) => { const d = toDate(r.paymentDate); return !m || d > m ? d : m; }, null) ?? now;
  const year = latest.getFullYear();
  const lastMonth = latest.getMonth();
  const earliest = records.reduce<Date | null>((m, r) => { const d = toDate(r.paymentDate); return !m || d < m ? d : m; }, null) ?? now;

  const quickbooks = records.some((r) => r.quickbooks);
  // Every import is Reclaim's sample: say so, never "your uploaded files" (Q10).
  const sampleOnly = env.imports.length > 0 && env.imports.every((b) => b.mode === 'sample');
  const sampleBatches = new Set(env.imports.filter((b) => b.mode === 'sample').map((b) => b.id));
  const lastImport = env.imports.reduce((m, b) => Math.max(m, b.importedAt), 0);
  const batchName = new Map(env.imports.map((b) => [b.id, `${b.sourceLabel || 'import'}`]));
  const discovered = new Map<string, { at: number; name: string }>();
  env.imports.forEach((b) => b.findingIds?.forEach((id) => discovered.set(id, { at: b.importedAt, name: b.sourceLabel || 'import' })));

  /* findings by record, for Payment.findingId */
  const findingsOfRecord = new Map<string, string[]>();
  findings.forEach((f) => f.relatedRecords.forEach((r) => findingsOfRecord.set(r.id, [...(findingsOfRecord.get(r.id) ?? []), f.id])));

  /* payments: the source's id when it names one payment, else the record's own (ids must be unique) */
  const currencyOfRecord = recordCurrencyIn(records);
  /* vendors are split by currency: one row per supplier and currency, so no vendor figure mixes two currencies */
  const currenciesOfKey = new Map<string, Set<string>>();
  records.forEach((r) => { const k = vendorKey(r); (currenciesOfKey.get(k) ?? currenciesOfKey.set(k, new Set()).get(k)!).add(currencyOfRecord(r)); });
  const split = (k: string) => (currenciesOfKey.get(k)?.size ?? 0) > 1;
  const vendorIdFor = (k: string, currency: string) => (split(k) ? `${k}~${currency.toLowerCase()}` : k);
  const vendorIdOfRecord = (r: APRecord) => vendorIdFor(vendorKey(r), currencyOfRecord(r));
  // A finding's currency is the one its headline figure is counted in (exposureCurrencyOf), so the two always agree.
  const findingCurrencyOf = (f: LiveFinding) => exposureCurrencyOf(f);
  const vendorIdOf = (f: LiveFinding) => {
    const first = f.relatedRecords[0];
    if (!first) return vendorKey({ vendor: f.vendor });
    const k = vendorKey(first);
    const c = findingCurrencyOf(f);
    return currenciesOfKey.get(k)?.has(c) ? vendorIdFor(k, c) : vendorIdOfRecord(first);
  };
  const extSeen = new Map<string, number>();
  records.forEach((r) => { if (r.externalTransactionId) extSeen.set(r.externalTransactionId, (extSeen.get(r.externalTransactionId) ?? 0) + 1); });
  const payments: Payment[] = records
    .map((r) => ({
      id: r.externalTransactionId && extSeen.get(r.externalTransactionId) === 1 ? r.externalTransactionId : r.id, date: iso(r.paymentDate), vendorId: vendorIdOfRecord(r), method: methodOf(r),
      bill: r.invoiceNumber ?? '—', amount: minor(r.amountPaid, currencyOfRecord(r)), currency: currencyOfRecord(r), account: r.sourceAccount ?? '', findingId: findingsOfRecord.get(r.id)?.[0], findingIds: findingsOfRecord.get(r.id),
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  /* vendors */
  const byVendor = new Map<string, APRecord[]>();
  records.forEach((r) => { const k = vendorIdOfRecord(r); byVendor.set(k, [...(byVendor.get(k) ?? []), r]); });
  const suppliers = currenciesOfKey.size;
  const extraByVendor = new Map<string, Cents>();
  // Only this year's extra payments, since they come out of this year's total for the average bill.
  findings.filter((f) => (f.type === 'exact_duplicate' || f.type === 'overpayment') && f.relatedRecords.some((r) => toDate(r.paymentDate).getFullYear() === year)).forEach((f) => {
    const k = vendorIdOf(f); extraByVendor.set(k, (extraByVendor.get(k) ?? 0) + minor(f.dollarImpact, findingCurrencyOf(f)));
  });
  const vendors: Vendor[] = [...byVendor].map(([id, rs]) => {
    const currency = currencyOfRecord(rs[0]!);
    const supplier = mostCommon(rs.map((r) => r.vendor)) ?? id;
    const isSplit = split(vendorKey(rs[0]!));
    // A split row says which currency it is, so two rows for one supplier are never read as two suppliers' totals.
    const name = isSplit ? `${supplier} (${currency === UNKNOWN_CURRENCY ? 'currency not known' : currency})` : supplier;
    const monthly = Array.from({ length: lastMonth + 1 }, () => 0);
    rs.forEach((r) => { const d = toDate(r.paymentDate); if (d.getFullYear() === year) monthly[d.getMonth()] += minor(r.amountPaid, currency); });
    const paidThisYear = monthly.reduce((a, b) => a + b, 0);
    const thisYear = rs.filter((r) => toDate(r.paymentDate).getFullYear() === year);
    const bills = new Set(thisYear.map((r) => r.invoiceNumber).filter(Boolean)).size || thisYear.length;
    const paidExtra = extraByVendor.get(id);
    return {
      id, currency, supplierId: isSplit ? vendorKey(rs[0]!) : undefined, name, short: supplier.split(/\s+/)[0]!, initials: initialsOf(supplier), category: mostCommon(rs.map((r) => r.category)) ?? 'Vendor',
      since: Math.min(...rs.map((r) => toDate(r.paymentDate).getFullYear())),
      paidThisYear, bills, payments: thisYear.length,
      averageBill: bills ? Math.max(0, Math.round((paidThisYear - (paidExtra ?? 0)) / bills)) : 0,
      lastPaid: iso(rs.reduce((m, r) => (toDate(r.paymentDate) > m ? toDate(r.paymentDate) : m), toDate(rs[0]!.paymentDate))),
      paidExtra, terms: mostCommon(rs.map((r) => r.terms)) ?? '—',
      contact: { name: '', role: '', email: '' }, monthly,
    };
  });

  /* findings, recoveries, drafts, approvals */
  const v4Findings: Finding[] = [];
  const recoveries: Recovery[] = [];
  const drafts: Draft[] = [];
  const approvals: Approval[] = [];
  // Carried state: a finding re-raised by a later import keeps what its earlier case decided, sent and got back.
  const context = claimContext(env.result.findings, env.caseStates);
  // Vendor recoveries are the cases the live Recoveries view lists; a confirmed finding whose evidence hasn't passed stays an internal review.
  const vendorCases = new Set(liveRecoveries(env).map((o) => o.finding.id));
  for (const f of findings) {
    const s = context.state(f);
    const cf = context.finding(f);
    const fig = figuresOf({ finding: cf, state: s }, env.result.findings);
    const currency = findingCurrencyOf(f);
    const usd = currency === 'USD';
    const inRecovery = vendorCases.has(f.id);
    const status = statusOf(f, s, inRecovery);
    const track = trackOf(f);
    const d = discovered.get(f.id);
    const importName = d?.name ?? batchName.get(f.relatedRecords[0]?.importBatchId ?? '') ?? 'import';
    const recoveryId = inRecovery ? `r-${f.id}` : undefined;
    const date = f.relatedRecords.length ? iso(f.relatedRecords.reduce((m, r) => (toDate(r.paymentDate) > m ? toDate(r.paymentDate) : m), toDate(f.relatedRecords[0]!.paymentDate))) : iso(f.createdAt ?? now);
    v4Findings.push({
      id: f.id, vendorId: vendorIdOf(f), type: TYPE_LABEL[f.type] ?? f.type, check: f.type, track, amount: minor(f.dollarImpact, currency), currency, date, status,
      importName, recoveryId, verdict: verdictOf(f), proof: proofOf(f, currencyOfRecord, currency, sampleBatches), quickCheck: quickCheckOf(f),
      risk: f.type === 'bank_account_change' ? { headline: f.title, lines: [{ text: f.explanation }] } : undefined,
      activity: activityOf(f, s, importName, d?.at ?? null),
      counts: {
        // USD only, as the headline totals are (ladder); other currencies are never added into a dollar figure.
        flagged: fig.flagged === null || !usd ? undefined : cents(fig.flagged), atRisk: fig.atRisk === null || !usd ? undefined : cents(fig.atRisk),
        verified: fig.verified === null || !usd ? undefined : cents(fig.verified), inRecovery: fig.inRecovery === null || !usd ? undefined : cents(fig.inRecovery),
        returned: fig.returned && currencyOf(f) === 'USD' ? cents(fig.returned) : undefined,
      },
      flaggedAnyCurrency: fig.flagged !== null,
    });

    if (!inRecovery) continue;
    const vendor = f.vendor;
    // Row amounts as the live Recoveries view shows them (caseAmount): what the records support until a request names an amount.
    const amt = caseAmount({ finding: cf, state: s }, env.result.findings);
    // Recovery runs in USD only (recovery/eligibility.ts); its amounts are shown in the finding's own currency regardless.
    const requested = minor(s.requestedAmount ?? (amt.label === 'to request' || amt.label === 'under review' ? amt.amount : 0), currency);
    const returned = minor(fig.returned, currency);
    const outstanding = amt.label === 'outstanding' || amt.label === 'approved, not sent' ? minor(amt.amount, currency) : 0;
    const draftId = s.recoverySubject || s.recoveryDraft || s.approvalRequest ? `d-${f.id}` : undefined;
    if (draftId) {
      const req = s.approvalRequest;
      drafts.push({
        id: draftId, recoveryId: recoveryId!, kind: 'Request', from: req?.preparedBy ?? me.email,
        to: { label: vendor, email: req?.recipientEmail ?? s.recoveryRecipientEmail ?? '' },
        subject: req?.subject ?? s.recoverySubject ?? `Payment to ${vendor}`,
        body: (req?.body ?? s.recoveryDraft ?? '').split(/\n{2,}/).filter(Boolean),
        // The attachment holds the evidence text itself; the request sends it as this file, as the case page names it.
        attachments: (req?.evidenceAttachment ?? s.recoveryEvidenceAttachment) ? ['payment-evidence.txt'] : [],
        state: s.recoverySentEmail || s.recoveryStage === 'requested' ? 'sent' : 'draft',
        sentAt: s.recoveryRequestedAt ? iso(s.recoveryRequestedAt) : undefined,
      });
    }
    const lastReturn = settlementsOf(s).filter((x) => !x.reversal).reduce((m, x) => Math.max(m, x.settledAt), 0);
    const steps = [
      { label: 'Ready to request', amount: requested, note: s.decidedAt ? shortDay(iso(s.decidedAt)) : '', done: true },
      { label: 'Requested', amount: requested, note: s.recoveryRequestedAt ? shortDay(iso(s.recoveryRequestedAt)) : '', done: s.recoveryStage !== 'confirmed' },
      { label: 'Returned', amount: returned, note: lastReturn ? shortDay(iso(lastReturn)) : '', done: returned > 0 },
      ...(outstanding > 0 && returned > 0 ? [{ label: 'Outstanding', amount: outstanding, note: '', done: false }] : []),
    ];
    const nextStep = status === 'Ready to request' ? (s.approvalRequest ? `Waiting on ${approver.name}` : 'Prepare the request')
      : status === 'Approved' ? 'Send the request' : status === 'With vendor' ? 'Waiting on the vendor'
        : status === 'Vendor agreed' ? 'Record the money when it arrives' : status === 'Partly returned' ? 'Rest still outstanding' : '';
    recoveries.push({
      id: recoveryId!, vendorId: vendorIdOf(f), findingId: f.id, status, title: f.title,
      sub: `${TYPE_LABEL[f.type]} · ${vendor}`, requested, returned, outstanding, currency, steps, draftId,
      activity: activityOf(f, s, importName, d?.at ?? null), nextStep, returnedOn: lastReturn ? iso(lastReturn) : undefined,
    });
    if (s.approvalRequest && draftId) {
      const at = s.approvalRequest.preparedAt;
      approvals.push({
        id: `a-${f.id}`, recoveryId: recoveryId!, draftId, requestedBy: s.approvalRequest.preparedBy, requestedAt: iso(at),
        waitingDays: Math.max(0, Math.floor((now.getTime() - at) / 86_400_000)), state: 'waiting', quickCheck: '',
      });
    } else if (s.approvedAt && draftId) {
      approvals.push({
        id: `a-${f.id}`, recoveryId: recoveryId!, draftId, requestedBy: s.approvedBy ?? me.email, requestedAt: iso(s.approvedAt),
        waitingDays: 0, state: 'approved', decidedAt: iso(s.approvedAt), quickCheck: '',
      });
    }
  }

  const insights: Insight[] = [];
  const answers: Answer[] = [];
  const todayIso = iso(now);
  const l = ladder(env);
  return {
    today: todayIso,
    company: {
      name: input.workspaceName,
      todayLabel: `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()]}, ${MONTH_NAMES[now.getMonth()]} ${now.getDate()}`,
      source: {
        name: quickbooks ? 'QuickBooks Online' : sampleOnly ? 'Reclaim’s sample ledger' : 'your uploaded files', short: quickbooks ? 'QuickBooks' : sampleOnly ? 'Sample' : 'Uploads',
        synced: lastImport ? new Date(lastImport).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—',
        covers: records.length ? `${shortDay(iso(earliest))}, ${earliest.getFullYear()} – ${shortDay(iso(latest))}, ${year}` : '—',
        payments: records.length, vendors: suppliers, currencyNotes: currencyIssues(records).map((x) => x.message),
        coverageNotes: missingReferenceCount(records) ? [missingReferenceNote(missingReferenceCount(records))] : [],
      },
      account: mostCommon(records.map((r) => r.sourceAccount)) ?? '',
      businessHours: 'Mon–Fri, 9 AM–5 PM',
      plan: input.planLabel,
      locked: env.result.findings.length - findings.length,
    },
    me, people: { preparer: me, approver },
    vendors, payments, findings: v4Findings, drafts, recoveries, approvals, insights, answers, readings: {},
    totals: {
      flagged: cents(l.flagged), atRisk: cents(l.atRisk), verified: cents(l.verified), inRecovery: cents(l.inRecovery), returned: cents(l.recovered),
      others: { flagged: othersOf(l.flaggedByCurrency), atRisk: othersOf(l.atRiskByCurrency), returned: othersOf(l.recoveredByCurrency) },
    },
  };
}

/** What a per-currency ladder map holds outside USD, in each currency's minor units, largest first. */
const othersOf = (byCurrency: Record<string, number>): CurrencyAmount[] => Object.entries(byCurrency)
  .filter(([c, v]) => c !== 'USD' && v)
  .map(([c, v]) => ({ currency: c, amount: minor(v, c) }))
  .sort((a, b) => b.amount - a.amount || a.currency.localeCompare(b.currency));

/** The months the charts show: Jan to the newest payment's month, in that payment's year. */
export const chartYear = (payments: Payment[]) => (payments[0]?.date.slice(0, 4) ?? String(new Date().getFullYear()));

/** Sets every V4 binding from the live ledger: the data in sample.ts, then the bank facts vendors-extra keeps. */
export function applyLive(input: LiveInput) {
  setLive(buildLive(input));
  const byVendor: Record<string, { on: string; last4: string }[]> = {};
  input.env.records
    .filter((r) => r.bankAccountLast4)
    .sort((a, b) => toDate(a.paymentDate).getTime() - toDate(b.paymentDate).getTime())
    .forEach((r) => (byVendor[vendorKey(r)] ??= []).push({ on: iso(r.paymentDate), last4: r.bankAccountLast4! }));
  // Bank details belong to the supplier, so each of its currency rows shows them.
  const currencyOfRecord = recordCurrencyIn(input.env.records);
  const ids = new Map<string, Set<string>>();
  input.env.records.forEach((r) => (ids.get(vendorKey(r)) ?? ids.set(vendorKey(r), new Set()).get(vendorKey(r))!).add(currencyOfRecord(r)));
  for (const [k, cs] of ids) if (cs.size > 1 && byVendor[k]) for (const c of cs) byVendor[`${k}~${c.toLowerCase()}`] = byVendor[k]!;
  setBankFacts(byVendor);
}
