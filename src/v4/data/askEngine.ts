// Ask Reclaim's answers: a deterministic engine over the live bindings (sample.ts), no model and no pre-written text.
// It answers a fixed set of questions with real figures, the records they come from and links to them; anything else
// gets null and the screens say it can't be answered from your payments.
// Why not an endpoint: /api/assistant/ask answers one case only, /api/intelligence/assistant/ask is off unless
// RECLAIM_INTELLIGENCE_API=1, and /api/ai/draft only drafts recovery emails.
// Money: every figure is in its own currency. Amounts in different currencies are never added, averaged, ranked or
// set against each other as shares; a sum over several currencies reads "$250.00 + ¥12,000 (separate currencies, not
// added together)", and ranking happens within one currency at a time (src/lib/currency.ts).
import { formatTotals, totalsPerCurrency, UNKNOWN_CURRENCY } from '@/lib/currency';
import { day, money, MONTH_LABELS } from '../format';
import { describeTypes } from './derive';
import { DUPLICATE_TYPES, findingHref, isOpenFinding, leadCurrency } from './insights-extra';
import { currencyRank } from './vendors-extra';
import { approvals, company, findings, payments, people, recoveries, today, vendors, type Finding, type Sentence, type Vendor } from './sample';
import type { Source, Thread } from './ask-extra';

const sum = <T,>(xs: T[], of: (x: T) => number) => xs.reduce((a, x) => a + of(x), 0);
/** A sum over records that may hold several currencies: one figure per currency, never added together. */
const totalOf = <T extends { currency: string },>(xs: T[], of: (x: T) => number) => formatTotals(totalsPerCurrency(xs, of, (x) => x.currency));
/** Largest first within each currency, USD first: a yen amount is never ranked against a dollar amount. */
const byCurrencyThen = <T extends { currency: string },>(of: (x: T) => number) => (a: T, b: T) => currencyRank(a.currency, b.currency) || of(b) - of(a);
const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const vname = (id: string) => vendors.find((v) => v.id === id)?.name ?? id;
const year = () => payments[0]?.date.slice(0, 4) ?? '';
const chipOf = (f: Finding) => { const p = payments.find((x) => x.findingIds?.includes(f.id) || x.findingId === f.id); return p ? (p.bill !== '—' ? p.bill : p.id) : undefined; };
const findingSentence = (f: Finding): Sentence => {
  const c = chipOf(f);
  return { text: `${vname(f.vendorId)}: ${f.type.toLowerCase()}, ${money(f.amount, f.currency)}, paid ${day(f.date)}`, chips: c ? [c] : undefined, action: { label: 'Open', href: findingHref(f.id) } };
};
const findingSource = (f: Finding): Source => ({ label: `${f.type} · ${vname(f.vendorId)}`, meta: `${money(f.amount, f.currency)} · ${f.status}`, href: findingHref(f.id) });
const paymentsSource = (): Source => ({ label: company.source.name, meta: `${plural(payments.length, 'payment')}, ${company.source.covers}`, href: '#/payments' });

/** Who a question is about: one vendor row, or every currency row of one supplier ("Northwind Supply" paid in USD and CAD). */
type Scope = { rows: Vendor[]; name: string };
/** A split vendor row's supplier name, without its " (CAD)" suffix. */
const supplierName = (v: Vendor) => (v.supplierId ? v.name.replace(/ \([^()]*\)$/, '') : v.name);
const rowScope = (v: Vendor): Scope => ({ rows: [v], name: v.name });
const supplierScope = (v: Vendor): Scope => (v.supplierId
  ? { rows: vendors.filter((x) => x.supplierId === v.supplierId).sort((a, b) => currencyRank(a.currency, b.currency)), name: supplierName(v) }
  : rowScope(v));
const inScope = (s: Scope | undefined, vendorId: string) => !s || s.rows.some((r) => r.id === vendorId);

/** The questions the engine answers; the Ask screens offer these as starters. */
export function starters(scopeVendorId?: string): string[] {
  const scoped = vendors.find((x) => x.id === scopeVendorId);
  // The default vendor is the largest in the lead currency (USD first): never picked by comparing two currencies.
  const top = [...vendors].sort((a, b) => currencyRank(a.currency, b.currency) || b.paidThisYear - a.paidThisYear)[0];
  const name = scoped ? scoped.name : top ? supplierName(top) : undefined;
  return [
    // The demo's three first (demo simplification, 2026-12-06), then the rest.
    'Why was this payment flagged?',
    'Which invoices look like duplicates?',
    'How much is still outstanding?',
    'What did we get back so far?',
    'What is waiting on someone else?',
    'Which vendors did we pay the most this year?',
    'What findings are open, by type?',
    ...(name ? [`How much did we pay ${name} this year?`] : []),
  ];
}

/** A vendor named in the question: the longest full name (a vendor row's, or a split supplier's), else a unique
 *  first word of four letters or more. A supplier paid in several currencies answers with all of its rows. */
function namedVendor(q: string): Scope | undefined {
  const labels = vendors.flatMap((v) => [
    { label: v.name, scope: () => rowScope(v) },
    ...(v.supplierId ? [{ label: supplierName(v), scope: () => supplierScope(v) }] : []),
  ]);
  const full = labels.filter((l) => l.label.length > 1 && q.includes(l.label.toLowerCase())).sort((a, b) => b.label.length - a.label.length)[0];
  if (full) return full.scope();
  const words = new Set(q.split(/[^a-z0-9&'-]+/));
  const byShort = vendors.filter((v) => v.short.length >= 4 && words.has(v.short.toLowerCase()));
  return new Set(byShort.map((v) => v.supplierId ?? v.id)).size === 1 ? supplierScope(byShort[0]) : undefined;
}

type Body = Omit<Thread, 'id' | 'question' | 'keywords' | 'asked' | 'initial' | 'followUps' | 'steps' | 'worked'>;

/** Ranks vendors within one currency (USD, else the only or most common one); vendors paid in other currencies are
 *  stated beside it, never ranked against it or counted in its shares. */
function topVendors(): Body | null {
  const paid = vendors.filter((v) => v.paidThisYear > 0);
  if (!paid.length) return null;
  const cur = leadCurrency(paid);
  const order = paid.filter((v) => v.currency === cur).sort((a, b) => b.paidThisYear - a.paidThisYear);
  const others = paid.filter((v) => v.currency !== cur).sort(byCurrencyThen((v) => v.paidThisYear));
  const total = sum(order, (v) => v.paidThisYear);
  const top = order.slice(0, 5);
  const paragraphs: Sentence[] = [{ text: `Your top ${top.length} took ${pct(sum(top, (v) => v.paidThisYear), total)} of it`, action: { label: 'All vendors', href: '#/vendors' } }];
  if (others.length) {
    const shown = others.slice(0, 8);
    const label = (v: Vendor) => (v.supplierId || v.currency === UNKNOWN_CURRENCY ? v.name : `${v.name} (${v.currency})`);
    paragraphs.push({
      text: `Also paid in other currencies: ${shown.map((v) => `${money(v.paidThisYear, v.currency)} to ${label(v)}`).join('; ')}${others.length > shown.length ? `; and ${plural(others.length - shown.length, 'more vendor')}` : ''}. These are not ranked against ${cur === 'USD' ? 'dollars' : `the ${cur} figures`}`,
      action: { label: 'All vendors', href: '#/vendors' },
    });
  }
  return {
    lead: `${order[0].name} was paid the most in ${year()}: ${money(order[0].paidThisYear, cur)}, ${pct(order[0].paidThisYear, total)} of the ${money(total, cur)} paid to ${plural(order.length, 'vendor')}${others.length ? ` in ${cur}` : ''}.`,
    paragraphs,
    table: { heads: ['Vendor', `Paid in ${year()}`, 'Share', 'Bills'], rows: top.map((v) => [v.name, money(v.paidThisYear, v.currency), pct(v.paidThisYear, total), String(v.bills)]), moneyCols: [1] },
    sources: [paymentsSource(), ...top.map((v) => ({ label: v.name, meta: `${plural(v.payments, 'payment')} in ${year()}`, href: `#/vendors/${v.id}` }))],
  };
}

function paidTwice(s?: Scope): Body {
  const list = findings.filter((f) => DUPLICATE_TYPES.includes(f.type) && f.status !== 'Dismissed' && inScope(s, f.vendorId)).sort(byCurrencyThen((f) => f.amount));
  const where = s ? ` with ${s.name}` : '';
  if (!list.length) return { lead: `Nothing${where} looks paid twice in ${company.source.covers}.`, paragraphs: [], sources: [paymentsSource()] };
  return {
    lead: `${describeTypes(list)}${where}, ${totalOf(list, (f) => f.amount)} flagged.`,
    paragraphs: list.slice(0, 3).map(findingSentence),
    table: { heads: ['Vendor', 'Type', 'Paid', 'Flagged', 'Status'], rows: list.map((f) => [vname(f.vendorId), f.type, day(f.date), money(f.amount, f.currency), f.status]), moneyCols: [3] },
    sources: [paymentsSource(), ...list.map(findingSource)],
  };
}

function openByType(s?: Scope): Body {
  const open = findings.filter((f) => isOpenFinding(f) && inScope(s, f.vendorId)).sort(byCurrencyThen((f) => f.amount));
  const where = s ? ` for ${s.name}` : '';
  if (!open.length) return { lead: `No findings are open${where}.`, paragraphs: [], sources: [paymentsSource()] };
  // Each type's flagged money per currency; types ranked by their lead-currency figure, USD first.
  const types = [...new Set(open.map((f) => f.type))].map((t) => { const fs = open.filter((f) => f.type === t); return { t, n: fs.length, totals: totalsPerCurrency(fs, (f) => f.amount, (f) => f.currency) }; })
    .sort((a, b) => currencyRank(a.totals[0].currency, b.totals[0].currency) || b.totals[0].amount - a.totals[0].amount);
  const mixed = new Set(open.map((f) => f.currency)).size > 1;
  return {
    lead: `${plural(open.length, 'finding is', 'findings are')} open${where}, ${totalOf(open, (f) => f.amount)} flagged: ${describeTypes(open)}.`,
    paragraphs: [{ ...findingSentence(open[0]), text: `The largest${mixed ? ` in ${open[0].currency}` : ''} is ${findingSentence(open[0]).text}` }],
    table: { heads: ['Type', 'Open', 'Flagged'], rows: types.map((x) => [x.t, String(x.n), formatTotals(x.totals)]), moneyCols: [2] },
    sources: open.slice(0, 10).map(findingSource),
  };
}

const RECOVERING = ['Approved', 'With vendor', 'Vendor agreed', 'Partly returned'];
/** Why open findings were flagged: each finding's own one-sentence reason (the check that raised it), largest first. */
function whyFlagged(s?: Scope): Body {
  const open = findings.filter((f) => isOpenFinding(f) && inScope(s, f.vendorId)).sort(byCurrencyThen((f) => f.amount));
  const where = s ? ` for ${s.name}` : '';
  if (!open.length) return { lead: `Nothing is flagged${where} in this audit.`, paragraphs: [], sources: [paymentsSource()] };
  const shown = open.slice(0, 3);
  const reason = (f: Finding) => f.verdict.sentence.trim().replace(/\.$/, '');
  return {
    lead: open.length === 1
      ? `One payment is flagged${where}: ${vname(open[0].vendorId)}, ${money(open[0].amount, open[0].currency)}, ${open[0].type.toLowerCase()}.`
      : `${plural(open.length, 'payment is', 'payments are')} flagged${where}. The reason for each, largest first:`,
    paragraphs: shown.map((f) => ({ ...findingSentence(f), text: open.length === 1 ? reason(f) : `${vname(f.vendorId)}, ${money(f.amount, f.currency)}: ${reason(f)}` })),
    table: { heads: ['Vendor', 'Check', 'Flagged', 'Signal'], rows: open.map((f) => [vname(f.vendorId), f.type, money(f.amount, f.currency), f.verdict.word]), moneyCols: [2] },
    sources: [paymentsSource(), ...open.slice(0, 10).map(findingSource)],
  };
}

/** What is still outstanding on requests already made: requested less returned, per currency. Figures are read from
 *  the recoveries as they stand; nothing is recomputed. */
function outstanding(s?: Scope): Body {
  const rs = recoveries.filter((r) => inScope(s, r.vendorId));
  const where = s ? ` from ${s.name}` : '';
  const out = rs.filter((r) => RECOVERING.includes(r.status) && r.requested > r.returned);
  const back = rs.filter((r) => r.returned > 0);
  if (!out.length) {
    return { lead: `Nothing is outstanding${where}: no request is waiting on money back.`, paragraphs: [], sources: [{ label: 'Recoveries', meta: plural(rs.length, 'recovery', 'recoveries'), href: '#/recoveries' }] };
  }
  const paragraphs: Sentence[] = out.slice(0, 3).map((r) => ({ text: `${vname(r.vendorId)}: ${money(r.requested, r.currency)} requested, ${money(r.returned, r.currency)} returned, ${money(r.requested - r.returned, r.currency)} still outstanding`, action: { label: 'Open', href: `#/recoveries/${r.id}` } }));
  if (back.length) paragraphs.push({ text: `Returned so far: ${totalOf(back, (r) => r.returned)}`, action: { label: 'Recoveries', href: '#/recoveries' } });
  return {
    lead: `${totalOf(out, (r) => r.requested - r.returned)} is still outstanding${where}, on ${plural(out.length, 'request')}.`,
    paragraphs,
    table: { heads: ['Vendor', 'Status', 'Requested', 'Returned', 'Outstanding'], rows: out.map((r) => [vname(r.vendorId), r.status, money(r.requested, r.currency), money(r.returned, r.currency), money(r.requested - r.returned, r.currency)]), moneyCols: [2, 3, 4] },
    sources: out.map((r) => ({ label: r.title, meta: `${vname(r.vendorId)} · ${r.status}`, href: `#/recoveries/${r.id}` })),
  };
}
function cameBack(s?: Scope): Body {
  const rs = recoveries.filter((r) => inScope(s, r.vendorId));
  const where = s ? ` from ${s.name}` : '';
  const back = rs.filter((r) => r.returned > 0);
  const out = rs.filter((r) => RECOVERING.includes(r.status) && r.requested > r.returned);
  const ready = rs.filter((r) => r.status === 'Ready to request');
  const returned = totalOf(back, (r) => r.returned);
  const paragraphs: Sentence[] = [];
  if (out.length) paragraphs.push({ text: `Still outstanding: ${totalOf(out, (r) => r.requested - r.returned)} on ${plural(out.length, 'request')}`, action: { label: 'Recoveries', href: '#/recoveries' } });
  if (ready.length) paragraphs.push({ text: `Not asked for yet: ${totalOf(ready, (r) => r.requested)} on ${plural(ready.length, 'recovery', 'recoveries')} ready to request`, action: { label: 'Recoveries', href: '#/recoveries' } });
  return {
    lead: back.length ? `${returned} has come back${where} so far, on ${plural(back.length, 'recovery', 'recoveries')}.` : `Nothing has come back${where} yet.`,
    returned: back.length ? returned : undefined,
    paragraphs,
    table: rs.length ? { heads: ['Vendor', 'Status', 'Requested', 'Returned'], rows: rs.map((r) => [vname(r.vendorId), r.status, money(r.requested, r.currency), money(r.returned, r.currency)]), moneyCols: [2, 3] } : undefined,
    sources: rs.length ? rs.map((r) => ({ label: r.title, meta: `${vname(r.vendorId)} · ${r.status}`, href: `#/recoveries/${r.id}` })) : [{ label: 'Recoveries', meta: 'none yet', href: '#/recoveries' }],
  };
}

function waiting(s?: Scope): Body {
  const rs = recoveries.filter((r) => inScope(s, r.vendorId));
  const asking = approvals.filter((a) => a.state === 'waiting' && rs.some((r) => r.id === a.recoveryId));
  const onApprover = rs.filter((r) => asking.some((a) => a.recoveryId === r.id));
  const onVendor = rs.filter((r) => r.status === 'With vendor' || r.status === 'Vendor agreed');
  const onYou = rs.filter((r) => (r.status === 'Ready to request' && !onApprover.includes(r)) || r.status === 'Approved');
  const needInfo = findings.filter((f) => f.status === 'Needs info' && inScope(s, f.vendorId));
  const n = onApprover.length + onVendor.length + onYou.length + needInfo.length;
  const where = s ? ` for ${s.name}` : '';
  if (!n) return { lead: `Nothing${where} is waiting on anyone.`, paragraphs: [], sources: [{ label: 'Recoveries', meta: plural(rs.length, 'recovery', 'recoveries'), href: '#/recoveries' }] };
  const approver = people.approver?.name || 'your approver';
  const items = (list: { vendorId: string; requested: number; currency: string }[]) => list.map((r) => `${vname(r.vendorId)}, ${money(r.requested, r.currency)}`).join('; ');
  const paragraphs: Sentence[] = [];
  if (onApprover.length) paragraphs.push({ text: `On ${approver}, to approve: ${items(onApprover)}`, action: { label: 'Approvals', href: '#/approvals' } });
  if (onVendor.length) paragraphs.push({ text: `On the vendor: ${items(onVendor)}`, action: { label: 'Recoveries', href: '#/recoveries' } });
  if (onYou.length) paragraphs.push({ text: `On you, to request or send: ${items(onYou)}`, action: { label: 'Recoveries', href: '#/recoveries' } });
  if (needInfo.length) paragraphs.push({ text: `On you, more information: ${needInfo.map((f) => `${vname(f.vendorId)}, ${money(f.amount, f.currency)}`).join('; ')}`, action: { label: 'Findings', href: findingHref(needInfo[0].id) } });
  const parts = [onApprover.length && `${onApprover.length} on ${approver}`, onVendor.length && `${onVendor.length} on vendors`, onYou.length + needInfo.length && `${onYou.length + needInfo.length} on you`].filter(Boolean);
  return {
    lead: `${plural(n, 'item is', 'items are')} waiting${where}: ${parts.join(', ')}.`,
    paragraphs,
    sources: [...[...onApprover, ...onVendor, ...onYou].map((r) => ({ label: r.title, meta: `${vname(r.vendorId)} · ${r.status}`, href: `#/recoveries/${r.id}` })), ...needInfo.map(findingSource)],
  };
}

/** A vendor's year. A supplier paid in several currencies reads one figure per currency, each row on its own. */
function vendorTotal(s: Scope): Body {
  const rows = s.rows;
  const many = rows.length > 1;
  const open = findings.filter((f) => inScope(s, f.vendorId) && isOpenFinding(f));
  const paragraphs: Sentence[] = rows.map((v) => ({ text: `${many ? `${v.name}: average bill` : 'Average bill'} ${money(v.averageBill, v.currency)}, last paid ${day(v.lastPaid)}, terms ${v.terms}`, action: { label: 'Open vendor', href: `#/vendors/${v.id}` } }));
  const extra = rows.filter((v) => v.paidExtra);
  if (extra.length) paragraphs.push({ text: `${totalOf(extra, (v) => v.paidExtra ?? 0)} of it was paid beyond what was billed` });
  if (open.length) paragraphs.push({ text: `${describeTypes(open)} open, ${totalOf(open, (f) => f.amount)} flagged`, action: { label: 'Review', href: findingHref(open[0].id) } });
  const table = many
    ? MONTH_LABELS.flatMap((label, m) => rows.filter((v) => (v.monthly[m] ?? 0) > 0).map((v) => [`${label} ${year()}`, v.currency, money(v.monthly[m], v.currency)]))
    : rows[0].monthly.map((c, m) => [`${MONTH_LABELS[m]} ${year()}`, money(c, rows[0].currency)]).filter((_, m) => rows[0].monthly[m] > 0);
  return {
    lead: `${s.name} was paid ${totalOf(rows, (v) => v.paidThisYear)} in ${year()}, in ${plural(sum(rows, (v) => v.payments), 'payment')} for ${plural(sum(rows, (v) => v.bills), 'bill')}.`,
    paragraphs,
    table: table.length ? { heads: many ? ['Month', 'Currency', 'Paid'] : ['Month', 'Paid'], rows: table, moneyCols: [many ? 2 : 1] } : undefined,
    sources: [...rows.map((v) => ({ label: v.name, meta: `${plural(v.payments, 'payment')} in ${year()}`, href: `#/vendors/${v.id}` })), ...open.map(findingSource)],
  };
}

type Kind = 'twice' | 'why' | 'outstanding' | 'back' | 'waiting' | 'byType' | 'top' | 'vendor';
/** Which answer a question gets, or null when the engine has none. */
function kindOf(q: string, named: Scope | undefined, v: Scope | undefined): Kind | null {
  if (/twice|duplicate|double|two times|same (bill|invoice)/.test(q)) return 'twice';
  if (/\bwhy\b.*\b(flag|flagged|found|raised)\b/.test(q)) return 'why';
  if (/outstanding|still owed|owed to us|not (yet )?(back|returned)/.test(q)) return 'outstanding';
  if (/\bback\b|returned|recovered|refund|credit/.test(q)) return 'back';
  if (/wait|pending|on whom|approv|who .*(hold|owe)/.test(q)) return 'waiting';
  if (/finding|flagged|by type/.test(q)) return 'byType';
  if (/\b(most|largest|biggest|top)\b/.test(q) && !named) return 'top';
  if (named || (v && /how much|total|spen[dt]|paid|pay|bill/.test(q))) return 'vendor';
  return null;
}

const TITLES: Record<Kind, string> = {
  twice: 'Possible duplicate payments', why: 'Why payments were flagged', outstanding: 'Still outstanding', back: 'Money returned',
  waiting: 'Waiting on someone', byType: 'Open findings by type', top: 'Top vendors', vendor: 'Payments to a vendor',
};
/** A short title for a conversation, derived here from the question (nothing leaves the browser): the topic the engine
 *  answers it with, the vendor's name for a vendor question, or "New chat" when it has no answer. */
export function titleOf(question: string, scopeVendorId?: string): string {
  const q = question.trim().toLowerCase().replace(/’/g, "'");
  const named = namedVendor(q);
  const scoped = vendors.find((x) => x.id === scopeVendorId);
  const v = named ?? (scoped ? rowScope(scoped) : undefined);
  const kind = q && payments.length ? kindOf(q, named, v) : null;
  if (!kind) return 'New chat';
  return kind === 'vendor' && v ? `Payments to ${v.name}` : TITLES[kind];
}

/** Answers a question from the live data, or null when it can't be answered from your payments. */
export function answer(question: string, scopeVendorId?: string): Thread | null {
  const q = question.trim().toLowerCase().replace(/’/g, "'");
  if (!q || !payments.length) return null;
  const named = namedVendor(q);
  const scoped = vendors.find((x) => x.id === scopeVendorId);
  const v = named ?? (scoped ? rowScope(scoped) : undefined);
  const kind = kindOf(q, named, v);
  const body: Body | null = !kind ? null : kind === 'twice' ? paidTwice(v) : kind === 'why' ? whyFlagged(v) : kind === 'outstanding' ? outstanding(v)
    : kind === 'back' ? cameBack(v) : kind === 'waiting' ? waiting(v) : kind === 'byType' ? openByType(v) : kind === 'top' ? topVendors() : vendorTotal(v!);
  if (!body) return null;

  const open = findings.filter(isOpenFinding).length;
  return {
    id: '', question: question.trim(), keywords: [], asked: today, initial: 'done',
    steps: [
      { text: `Read ${company.source.name}`, read: `${plural(payments.length, 'payment')} · ${plural(vendors.length, 'vendor')}` },
      { text: 'Read findings and recoveries', read: `${open} open · ${plural(recoveries.length, 'recovery', 'recoveries')}` },
    ],
    worked: `From the current audit · checked ${plural(payments.length, 'payment')} · ${plural(findings.length, 'finding')}${company.locked ? ` · ${company.locked} more locked on your plan, not read` : ''}`,
    ...body,
    followUps: starters(scopeVendorId).filter((s) => s.toLowerCase() !== q).slice(0, 3),
  };
}
