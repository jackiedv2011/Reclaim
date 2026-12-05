// Ask Reclaim's answers: a deterministic engine over the live bindings (sample.ts), no model and no pre-written text.
// It answers a fixed set of questions with real figures, the records they come from and links to them; anything else
// gets null and the screens say it can't be answered from your payments.
// Why not an endpoint: /api/assistant/ask answers one case only, /api/intelligence/assistant/ask is off unless
// RECLAIM_INTELLIGENCE_API=1, and /api/ai/draft only drafts recovery emails.
import { day, money, MONTH_LABELS } from '../format';
import { describeTypes } from './derive';
import { DUPLICATE_TYPES, findingHref, isOpenFinding } from './insights-extra';
import { approvals, company, findings, payments, people, recoveries, today, vendors, type Finding, type Sentence, type Vendor } from './sample';
import type { Source, Thread } from './ask-extra';

const sum = <T,>(xs: T[], of: (x: T) => number) => xs.reduce((a, x) => a + of(x), 0);
const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const vname = (id: string) => vendors.find((v) => v.id === id)?.name ?? id;
const year = () => payments[0]?.date.slice(0, 4) ?? '';
const chipOf = (f: Finding) => { const p = payments.find((x) => x.findingIds?.includes(f.id) || x.findingId === f.id); return p ? (p.bill !== '—' ? p.bill : p.id) : undefined; };
const findingSentence = (f: Finding): Sentence => {
  const c = chipOf(f);
  return { text: `${vname(f.vendorId)}: ${f.type.toLowerCase()}, ${money(f.amount)}, paid ${day(f.date)}`, chips: c ? [c] : undefined, action: { label: 'Open', href: findingHref(f.id) } };
};
const findingSource = (f: Finding): Source => ({ label: `${f.type} · ${vname(f.vendorId)}`, meta: `${money(f.amount)} · ${f.status}`, href: findingHref(f.id) });
const paymentsSource = (): Source => ({ label: company.source.name, meta: `${plural(payments.length, 'payment')}, ${company.source.covers}`, href: '#/payments' });

/** The questions the engine answers; the Ask screens offer these as starters. */
export function starters(scopeVendorId?: string): string[] {
  const v = vendors.find((x) => x.id === scopeVendorId) ?? [...vendors].sort((a, b) => b.paidThisYear - a.paidThisYear)[0];
  return [
    'Which vendors did we pay the most this year?',
    'Have we paid anything twice?',
    'What is waiting on someone else?',
    'What did we get back so far?',
    'What findings are open, by type?',
    ...(v ? [`How much did we pay ${v.name} this year?`] : []),
  ];
}

/** A vendor named in the question: the longest full name, else a unique first word of four letters or more. */
function namedVendor(q: string): Vendor | undefined {
  const full = vendors.filter((v) => v.name.length > 1 && q.includes(v.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0];
  if (full) return full;
  const words = new Set(q.split(/[^a-z0-9&'-]+/));
  const byShort = vendors.filter((v) => v.short.length >= 4 && words.has(v.short.toLowerCase()));
  return byShort.length === 1 ? byShort[0] : undefined;
}

type Body = Omit<Thread, 'id' | 'question' | 'keywords' | 'asked' | 'initial' | 'followUps' | 'steps' | 'worked'>;

function topVendors(): Body | null {
  const order = [...vendors].filter((v) => v.paidThisYear > 0).sort((a, b) => b.paidThisYear - a.paidThisYear);
  if (!order.length) return null;
  const total = sum(order, (v) => v.paidThisYear);
  const top = order.slice(0, 5);
  return {
    lead: `${order[0].name} was paid the most in ${year()}: ${money(order[0].paidThisYear)}, ${pct(order[0].paidThisYear, total)} of the ${money(total)} paid to ${plural(order.length, 'vendor')}.`,
    paragraphs: [{ text: `Your top ${top.length} took ${pct(sum(top, (v) => v.paidThisYear), total)} of it`, action: { label: 'All vendors', href: '#/vendors' } }],
    table: { heads: ['Vendor', `Paid in ${year()}`, 'Share', 'Bills'], rows: top.map((v) => [v.name, money(v.paidThisYear), pct(v.paidThisYear, total), String(v.bills)]), moneyCols: [1] },
    sources: [paymentsSource(), ...top.map((v) => ({ label: v.name, meta: `${plural(v.payments, 'payment')} in ${year()}`, href: `#/vendors/${v.id}` }))],
  };
}

function paidTwice(v?: Vendor): Body {
  const list = findings.filter((f) => DUPLICATE_TYPES.includes(f.type) && f.status !== 'Dismissed' && (!v || f.vendorId === v.id)).sort((a, b) => b.amount - a.amount);
  const where = v ? ` with ${v.name}` : '';
  if (!list.length) return { lead: `Nothing${where} looks paid twice in ${company.source.covers}.`, paragraphs: [], sources: [paymentsSource()] };
  return {
    lead: `${describeTypes(list)}${where}, ${money(sum(list, (f) => f.amount))} flagged.`,
    paragraphs: list.slice(0, 3).map(findingSentence),
    table: { heads: ['Vendor', 'Type', 'Paid', 'Flagged', 'Status'], rows: list.map((f) => [vname(f.vendorId), f.type, day(f.date), money(f.amount), f.status]), moneyCols: [3] },
    sources: [paymentsSource(), ...list.map(findingSource)],
  };
}

function openByType(v?: Vendor): Body {
  const open = findings.filter((f) => isOpenFinding(f) && (!v || f.vendorId === v.id)).sort((a, b) => b.amount - a.amount);
  const where = v ? ` for ${v.name}` : '';
  if (!open.length) return { lead: `No findings are open${where}.`, paragraphs: [], sources: [paymentsSource()] };
  const types = [...new Set(open.map((f) => f.type))].map((t) => { const fs = open.filter((f) => f.type === t); return { t, n: fs.length, amount: sum(fs, (f) => f.amount) }; })
    .sort((a, b) => b.amount - a.amount);
  return {
    lead: `${plural(open.length, 'finding is', 'findings are')} open${where}, ${money(sum(open, (f) => f.amount))} flagged: ${describeTypes(open)}.`,
    paragraphs: [{ ...findingSentence(open[0]), text: `The largest is ${findingSentence(open[0]).text}` }],
    table: { heads: ['Type', 'Open', 'Flagged'], rows: types.map((x) => [x.t, String(x.n), money(x.amount)]), moneyCols: [2] },
    sources: open.slice(0, 10).map(findingSource),
  };
}

const RECOVERING = ['Approved', 'With vendor', 'Vendor agreed', 'Partly returned'];
function cameBack(v?: Vendor): Body {
  const rs = recoveries.filter((r) => !v || r.vendorId === v.id);
  const where = v ? ` from ${v.name}` : '';
  const back = rs.filter((r) => r.returned > 0);
  const out = rs.filter((r) => RECOVERING.includes(r.status) && r.requested > r.returned);
  const ready = rs.filter((r) => r.status === 'Ready to request');
  const returned = money(sum(back, (r) => r.returned));
  const paragraphs: Sentence[] = [];
  if (out.length) paragraphs.push({ text: `Still outstanding: ${money(sum(out, (r) => r.requested - r.returned))} on ${plural(out.length, 'request')}`, action: { label: 'Recoveries', href: '#/recoveries' } });
  if (ready.length) paragraphs.push({ text: `Not asked for yet: ${money(sum(ready, (r) => r.requested))} on ${plural(ready.length, 'recovery', 'recoveries')} ready to request`, action: { label: 'Recoveries', href: '#/recoveries' } });
  return {
    lead: back.length ? `${returned} has come back${where} so far, on ${plural(back.length, 'recovery', 'recoveries')}.` : `Nothing has come back${where} yet.`,
    returned: back.length ? returned : undefined,
    paragraphs,
    table: rs.length ? { heads: ['Vendor', 'Status', 'Requested', 'Returned'], rows: rs.map((r) => [vname(r.vendorId), r.status, money(r.requested), money(r.returned)]), moneyCols: [2, 3] } : undefined,
    sources: rs.length ? rs.map((r) => ({ label: r.title, meta: `${vname(r.vendorId)} · ${r.status}`, href: `#/recoveries/${r.id}` })) : [{ label: 'Recoveries', meta: 'none yet', href: '#/recoveries' }],
  };
}

function waiting(v?: Vendor): Body {
  const rs = recoveries.filter((r) => !v || r.vendorId === v.id);
  const asking = approvals.filter((a) => a.state === 'waiting' && rs.some((r) => r.id === a.recoveryId));
  const onApprover = rs.filter((r) => asking.some((a) => a.recoveryId === r.id));
  const onVendor = rs.filter((r) => r.status === 'With vendor' || r.status === 'Vendor agreed');
  const onYou = rs.filter((r) => (r.status === 'Ready to request' && !onApprover.includes(r)) || r.status === 'Approved');
  const needInfo = findings.filter((f) => f.status === 'Needs info' && (!v || f.vendorId === v.id));
  const n = onApprover.length + onVendor.length + onYou.length + needInfo.length;
  const where = v ? ` for ${v.name}` : '';
  if (!n) return { lead: `Nothing${where} is waiting on anyone.`, paragraphs: [], sources: [{ label: 'Recoveries', meta: plural(rs.length, 'recovery', 'recoveries'), href: '#/recoveries' }] };
  const approver = people.approver?.name || 'your approver';
  const items = (list: { vendorId: string; requested: number }[]) => list.map((r) => `${vname(r.vendorId)}, ${money(r.requested)}`).join('; ');
  const paragraphs: Sentence[] = [];
  if (onApprover.length) paragraphs.push({ text: `On ${approver}, to approve: ${items(onApprover)}`, action: { label: 'Approvals', href: '#/approvals' } });
  if (onVendor.length) paragraphs.push({ text: `On the vendor: ${items(onVendor)}`, action: { label: 'Recoveries', href: '#/recoveries' } });
  if (onYou.length) paragraphs.push({ text: `On you, to request or send: ${items(onYou)}`, action: { label: 'Recoveries', href: '#/recoveries' } });
  if (needInfo.length) paragraphs.push({ text: `On you, more information: ${needInfo.map((f) => `${vname(f.vendorId)}, ${money(f.amount)}`).join('; ')}`, action: { label: 'Findings', href: findingHref(needInfo[0].id) } });
  const parts = [onApprover.length && `${onApprover.length} on ${approver}`, onVendor.length && `${onVendor.length} on vendors`, onYou.length + needInfo.length && `${onYou.length + needInfo.length} on you`].filter(Boolean);
  return {
    lead: `${plural(n, 'item is', 'items are')} waiting${where}: ${parts.join(', ')}.`,
    paragraphs,
    sources: [...[...onApprover, ...onVendor, ...onYou].map((r) => ({ label: r.title, meta: `${vname(r.vendorId)} · ${r.status}`, href: `#/recoveries/${r.id}` })), ...needInfo.map(findingSource)],
  };
}

function vendorTotal(v: Vendor): Body {
  const open = findings.filter((f) => f.vendorId === v.id && isOpenFinding(f));
  const paragraphs: Sentence[] = [{ text: `Average bill ${money(v.averageBill)}, last paid ${day(v.lastPaid)}, terms ${v.terms}`, action: { label: 'Open vendor', href: `#/vendors/${v.id}` } }];
  if (v.paidExtra) paragraphs.push({ text: `${money(v.paidExtra)} of it was paid beyond what was billed` });
  if (open.length) paragraphs.push({ text: `${describeTypes(open)} open, ${money(sum(open, (f) => f.amount))} flagged`, action: { label: 'Review', href: findingHref(open[0].id) } });
  const rows = v.monthly.map((c, m) => [`${MONTH_LABELS[m]} ${year()}`, money(c)]).filter((_, m) => v.monthly[m] > 0);
  return {
    lead: `${v.name} was paid ${money(v.paidThisYear)} in ${year()}, in ${plural(v.payments, 'payment')} for ${plural(v.bills, 'bill')}.`,
    paragraphs,
    table: rows.length ? { heads: ['Month', 'Paid'], rows, moneyCols: [1] } : undefined,
    sources: [{ label: v.name, meta: `${plural(v.payments, 'payment')} in ${year()}`, href: `#/vendors/${v.id}` }, ...open.map(findingSource)],
  };
}

/** Answers a question from the live data, or null when it can't be answered from your payments. */
export function answer(question: string, scopeVendorId?: string): Thread | null {
  const q = question.trim().toLowerCase().replace(/’/g, "'");
  if (!q || !payments.length) return null;
  const named = namedVendor(q);
  const v = named ?? vendors.find((x) => x.id === scopeVendorId);
  let body: Body | null = null;
  if (/twice|duplicate|double|two times|same (bill|invoice)/.test(q)) body = paidTwice(v);
  else if (/\bback\b|returned|recovered|refund|credit/.test(q)) body = cameBack(v);
  else if (/wait|pending|on whom|approv|who .*(hold|owe)/.test(q)) body = waiting(v);
  else if (/finding|flagged|by type/.test(q)) body = openByType(v);
  else if (/\b(most|largest|biggest|top)\b/.test(q) && !named) body = topVendors();
  else if (named || (v && /how much|total|spen[dt]|paid|pay|bill/.test(q))) body = vendorTotal(v!);
  if (!body) return null;

  const open = findings.filter(isOpenFinding).length;
  return {
    id: '', question: question.trim(), keywords: [], asked: today, initial: 'done',
    steps: [
      { text: `Read ${company.source.name}`, read: `${plural(payments.length, 'payment')} · ${plural(vendors.length, 'vendor')}` },
      { text: 'Read findings and recoveries', read: `${open} open · ${plural(recoveries.length, 'recovery', 'recoveries')}` },
    ],
    worked: `Checked ${plural(payments.length, 'payment')} · ${plural(findings.length, 'finding')}${company.locked ? ` · ${company.locked} more locked on your plan, not read` : ''}`,
    ...body,
    followUps: starters(scopeVendorId).filter((s) => s.toLowerCase() !== q).slice(0, 3),
  };
}
