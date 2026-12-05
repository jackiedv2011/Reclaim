// Builds V4's data (sample.ts types) from the live ledger: real records, findings, cases, approvals and the account.
// Only findings the plan shows in full are passed in full; the rest are counted, never described (planGates.ts).
import type { APRecord, Finding as LiveFinding, FindingType } from '@/types';
import type { LedgerEnvironment } from '@/ledger/store';
import type { CaseState } from '@/ledger/caseState';
import { activeReturned, settlementsOf } from '@/recovery/financials';
import { claimContext } from '@/recovery/claimLinks';
import { isAtRisk } from '@/lib/claims';
import { caseAmount, figuresOf, ladder, recoveries as liveRecoveries } from '@/workspace/selectors';
import { currencyOf, exposureCurrencyOf } from '@/workspace/money';
import { buildRuleChecklist, evidenceStrength } from '@/audit/ruleChecklist';
import { buildEvidenceGaps } from '@/audit/evidenceGaps';
import { money } from '../format';
import { setLive } from './sample';
import { setBankFacts } from './vendors-extra';
import type { Answer, Approval, Cents, Draft, Event, Finding, Insight, LiveData, Payment, Person, Proof, Recovery, Status, Track, Vendor } from './sample';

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

const cents = (dollars: number | null | undefined): Cents => Math.round((dollars ?? 0) * 100);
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

function verdictOf(f: LiveFinding): Finding['verdict'] {
  const checks = buildRuleChecklist(f);
  const strength = evidenceStrength(f);
  const word = strength === 'Strong' ? 'Holds up' : strength === 'Moderate' ? 'Doubtful' : "Can't tell";
  const reasons = f.explanation.split(/(?<=\.)\s+/).filter(Boolean).slice(0, 3).map((text) => ({ text: text.replace(/\.$/, '') }));
  return {
    word, sentence: f.title, reasons,
    checksPassed: checks.filter((c) => c.matched).length,
    checks: checks.map((c) => c.label),
  };
}

const methodOf = (r: APRecord) => r.transactionType?.trim() || (r.quickbooks ? 'QuickBooks payment' : 'Payment');
const fromOf = (r: APRecord) => (r.quickbooks ? 'QuickBooks sync' : r.source ? 'Uploaded file' : 'Import');

function proofOf(f: LiveFinding): Proof {
  const [a, b] = f.relatedRecords;
  if (a && b) {
    return {
      kind: 'pair', heads: ['First payment', 'Second payment'],
      rows: [
        { label: 'Paid', a: shortDay(iso(a.paymentDate)), b: shortDay(iso(b.paymentDate)) },
        { label: 'Vendor', a: a.vendor, b: b.vendor },
        { label: 'Method', a: methodOf(a), b: methodOf(b) },
        { label: 'Bill', a: a.invoiceNumber ?? '—', b: b.invoiceNumber ?? '—', missingB: !b.invoiceNumber },
        { label: 'Amount', a: money(cents(a.amountPaid)), b: money(cents(b.amountPaid)), money: true },
        ...(a.sourceAccount || b.sourceAccount ? [{ label: 'Account', a: a.sourceAccount ?? '—', b: b.sourceAccount ?? '—' }] : []),
        { label: 'From', a: fromOf(a), b: fromOf(b) },
      ],
      sentence: f.title,
    };
  }
  const rows: { label: string; value: string; money?: boolean }[] = [];
  if (a) {
    rows.push({ label: 'Paid', value: shortDay(iso(a.paymentDate)) });
    rows.push({ label: 'Bill', value: a.invoiceNumber ?? '—' });
    rows.push({ label: 'Amount paid', value: money(cents(a.amountPaid)), money: true });
    if (a.invoiceAmount != null) rows.push({ label: 'Invoice amount', value: money(cents(a.invoiceAmount)), money: true });
    if (a.terms) rows.push({ label: 'Terms', value: a.terms });
    if (a.bankAccountLast4) rows.push({ label: 'Paid to', value: `••${a.bankAccountLast4}` });
  }
  rows.push({ label: 'Flagged', value: money(cents(f.dollarImpact)), money: true });
  return { kind: 'facts', rows, sentence: f.title };
}

function quickCheckOf(f: LiveFinding): Finding['quickCheck'] {
  const strength = evidenceStrength(f);
  const tier = strength === 'Strong' ? 'Quick check' : strength === 'Moderate' ? 'Standard' : 'Full';
  const matched = buildRuleChecklist(f).filter((c) => c.matched).map((c) => ({ text: c.label, prefilled: true, source: 'Your records' }));
  const gaps = buildEvidenceGaps(f).map((g) => ({ text: `${g.label}: ${g.nextStep}`, prefilled: false }));
  return { tier, items: [...matched, ...gaps] };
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
  const lastImport = env.imports.reduce((m, b) => Math.max(m, b.importedAt), 0);
  const batchName = new Map(env.imports.map((b) => [b.id, `${b.sourceLabel || 'import'}`]));
  const discovered = new Map<string, { at: number; name: string }>();
  env.imports.forEach((b) => b.findingIds?.forEach((id) => discovered.set(id, { at: b.importedAt, name: b.sourceLabel || 'import' })));

  /* findings by record, for Payment.findingId */
  const findingsOfRecord = new Map<string, string[]>();
  findings.forEach((f) => f.relatedRecords.forEach((r) => findingsOfRecord.set(r.id, [...(findingsOfRecord.get(r.id) ?? []), f.id])));

  /* payments: the source's id when it names one payment, else the record's own (ids must be unique) */
  const extSeen = new Map<string, number>();
  records.forEach((r) => { if (r.externalTransactionId) extSeen.set(r.externalTransactionId, (extSeen.get(r.externalTransactionId) ?? 0) + 1); });
  const payments: Payment[] = records
    .map((r) => ({
      id: r.externalTransactionId && extSeen.get(r.externalTransactionId) === 1 ? r.externalTransactionId : r.id, date: iso(r.paymentDate), vendorId: vendorKey(r), method: methodOf(r),
      bill: r.invoiceNumber ?? '—', amount: cents(r.amountPaid), account: r.sourceAccount ?? '', findingId: findingsOfRecord.get(r.id)?.[0], findingIds: findingsOfRecord.get(r.id),
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

  /* vendors */
  const byVendor = new Map<string, APRecord[]>();
  records.forEach((r) => { const k = vendorKey(r); byVendor.set(k, [...(byVendor.get(k) ?? []), r]); });
  const extraByVendor = new Map<string, Cents>();
  // Only this year's extra payments, since they come out of this year's total for the average bill.
  findings.filter((f) => (f.type === 'exact_duplicate' || f.type === 'overpayment') && f.relatedRecords.some((r) => toDate(r.paymentDate).getFullYear() === year)).forEach((f) => {
    const k = vendorKey(f.relatedRecords[0] ?? { vendor: f.vendor }); extraByVendor.set(k, (extraByVendor.get(k) ?? 0) + cents(f.dollarImpact));
  });
  const vendors: Vendor[] = [...byVendor].map(([id, rs]) => {
    const name = mostCommon(rs.map((r) => r.vendor)) ?? id;
    const monthly = Array.from({ length: lastMonth + 1 }, () => 0);
    rs.forEach((r) => { const d = toDate(r.paymentDate); if (d.getFullYear() === year) monthly[d.getMonth()] += cents(r.amountPaid); });
    const paidThisYear = monthly.reduce((a, b) => a + b, 0);
    const thisYear = rs.filter((r) => toDate(r.paymentDate).getFullYear() === year);
    const bills = new Set(thisYear.map((r) => r.invoiceNumber).filter(Boolean)).size || thisYear.length;
    const paidExtra = extraByVendor.get(id);
    return {
      id, name, short: name.split(/\s+/)[0]!, initials: initialsOf(name), category: mostCommon(rs.map((r) => r.category)) ?? 'Vendor',
      since: Math.min(...rs.map((r) => toDate(r.paymentDate).getFullYear())),
      paidThisYear, bills, payments: thisYear.length,
      averageBill: bills ? Math.max(0, Math.round((paidThisYear - (paidExtra ?? 0)) / bills)) : 0,
      lastPaid: iso(rs.reduce((m, r) => (toDate(r.paymentDate) > m ? toDate(r.paymentDate) : m), toDate(rs[0]!.paymentDate))),
      paidExtra, terms: mostCommon(rs.map((r) => r.terms)) ?? '—',
      contact: { name: '', role: '', email: '' }, monthly,
    };
  });
  const vendorIdOf = (f: LiveFinding) => vendorKey(f.relatedRecords[0] ?? { vendor: f.vendor });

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
    const usd = exposureCurrencyOf(f) === 'USD';
    const inRecovery = vendorCases.has(f.id);
    const status = statusOf(f, s, inRecovery);
    const track = trackOf(f);
    const d = discovered.get(f.id);
    const importName = d?.name ?? batchName.get(f.relatedRecords[0]?.importBatchId ?? '') ?? 'import';
    const recoveryId = inRecovery ? `r-${f.id}` : undefined;
    const date = f.relatedRecords.length ? iso(f.relatedRecords.reduce((m, r) => (toDate(r.paymentDate) > m ? toDate(r.paymentDate) : m), toDate(f.relatedRecords[0]!.paymentDate))) : iso(f.createdAt ?? now);
    v4Findings.push({
      id: f.id, vendorId: vendorIdOf(f), type: TYPE_LABEL[f.type] ?? f.type, track, amount: cents(f.dollarImpact), date, status,
      importName, recoveryId, verdict: verdictOf(f), proof: proofOf(f), quickCheck: quickCheckOf(f),
      risk: f.type === 'bank_account_change' ? { headline: f.title, lines: [{ text: f.explanation }] } : undefined,
      activity: activityOf(f, s, importName, d?.at ?? null),
      counts: {
        // USD only, as the headline totals are (ladder); other currencies are never added into a dollar figure.
        flagged: fig.flagged === null || !usd ? undefined : cents(fig.flagged), atRisk: fig.atRisk === null || !usd ? undefined : cents(fig.atRisk),
        verified: fig.verified === null || !usd ? undefined : cents(fig.verified), inRecovery: fig.inRecovery === null || !usd ? undefined : cents(fig.inRecovery),
        returned: fig.returned && currencyOf(f) === 'USD' ? cents(fig.returned) : undefined,
      },
    });

    if (!inRecovery) continue;
    const vendor = f.vendor;
    // Row amounts as the live Recoveries view shows them (caseAmount): what the records support until a request names an amount.
    const amt = caseAmount({ finding: cf, state: s }, env.result.findings);
    const requested = cents(s.requestedAmount ?? (amt.label === 'to request' || amt.label === 'under review' ? amt.amount : 0));
    const returned = cents(fig.returned);
    const outstanding = amt.label === 'outstanding' || amt.label === 'approved, not sent' ? cents(amt.amount) : 0;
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
      sub: `${TYPE_LABEL[f.type]} · ${vendor}`, requested, returned, outstanding, steps, draftId,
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
        name: quickbooks ? 'QuickBooks Online' : 'your uploaded files', short: quickbooks ? 'QuickBooks' : 'Uploads',
        synced: lastImport ? new Date(lastImport).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—',
        covers: records.length ? `${shortDay(iso(earliest))}, ${earliest.getFullYear()} – ${shortDay(iso(latest))}, ${year}` : '—',
        payments: records.length, vendors: byVendor.size,
      },
      account: mostCommon(records.map((r) => r.sourceAccount)) ?? '',
      businessHours: 'Mon–Fri, 9 AM–5 PM',
      plan: input.planLabel,
      locked: env.result.findings.length - findings.length,
    },
    me, people: { preparer: me, approver },
    vendors, payments, findings: v4Findings, drafts, recoveries, approvals, insights, answers, readings: {},
    totals: { flagged: cents(l.flagged), atRisk: cents(l.atRisk), verified: cents(l.verified), inRecovery: cents(l.inRecovery), returned: cents(l.recovered) },
  };
}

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
  setBankFacts(byVendor);
}
