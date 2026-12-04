// Recoveries, approvals and the phone page: data sample.ts does not carry (vendor threads, the Bayview draft,
// D2-safe step lines, who acts next). Same figures and records as sample.ts; nothing here repeats a figure differently.
import { day, money } from '../format';
import { draftById, findingById, payments, people, vendorById, type Draft, type Finding, type Recovery, type Status } from './sample';

/** One email in a recovery's thread with the vendor. Sent from Dana's own address (D11); replies come back here. */
export type Message = {
  date: string; time: string; dir: 'out' | 'in'; from: string; to: string; subject: string; body: string[];
  attachments?: string[];
  /** Provenance in words (principle 10): who approved, who sent, what Reclaim suggested. */
  note?: string;
  /** Reclaim's reading of a vendor reply (D8: it suggests a status, a person confirms). */
  reading?: string;
};

const sign = 'Thank you,\nDana Mills, Copper Kettle Café';

export const threads: Record<string, Message[]> = {
  'r-sierra': [
    {
      date: '2026-11-04', time: '9:00 AM', dir: 'out', from: 'Dana Mills', to: 'Priya Natarajan', subject: 'Duplicate payment, INV-3305',
      body: ['Hi Priya, we paid invoice INV-3305 ($6,800.00) twice, by ACH on Oct 27 and by check 1031 on Nov 3.',
        'Could you refund one payment or credit our account? Both payment records are attached.', sign],
      attachments: ['ACH payment Oct 27', 'check 1031'], note: 'Approved by Marco · sent from dana@copperkettle.cafe',
    },
    {
      date: '2026-11-16', time: '9:00 AM', dir: 'out', from: 'Dana Mills', to: 'Priya Natarajan', subject: 'Following up: INV-3305 paid twice',
      body: ['Hi Priya, following up on our Nov 4 request. INV-3305 ($6,800.00) was paid on Oct 27 and again on Nov 3. Could you refund or credit one payment?', sign],
      attachments: ['ACH payment Oct 27', 'check 1031'], note: 'Suggested by Reclaim · sent by Dana',
    },
    {
      date: '2026-11-18', time: '2:40 PM', dir: 'in', from: 'Priya Natarajan', to: 'Dana Mills', subject: 'Re: Following up: INV-3305 paid twice',
      body: ['Hi Dana, you’re right, INV-3305 was paid twice. We’ll issue two credits of $3,400.00, the second on your December invoice. The first, CM-1182, goes out this week.',
        'Best,\nPriya Natarajan, Accounts receivable, Sierra Coffee Supply'],
      reading: 'Read by Reclaim as Vendor agreed, two credits · confirmed by Dana',
    },
  ],
  'r-coastline': [
    {
      date: '2026-11-17', time: '9:00 AM', dir: 'out', from: 'Dana Mills', to: 'Accounts, Coastline Paper Goods', subject: 'Overpayment on invoice CP-5521',
      body: ['Hi, we paid invoice CP-5521 at $3,215.00, but the invoice total is $2,500.00, so we overpaid by $715.00.',
        'Could you send a refund or apply a credit to our next invoice? The payment record and invoice are attached.', sign],
      attachments: ['invoice CP-5521', 'ACH payment Nov 6'], note: 'Approved by Marco · sent from dana@copperkettle.cafe',
    },
  ],
};

/** Bayview was confirmed today; its first request is drafted on demand (D8: AI drafts, a person sends it to the approver). */
export const bayviewDraft: Draft = {
  id: 'd-bayview-request', recoveryId: 'r-bayview', kind: 'Request', state: 'draft',
  from: people.dana.email, to: { label: 'Rentals desk, Bayview Equipment Rental', email: 'billing@bayviewrental.example' },
  subject: 'Overpayment on bill BER-3391',
  body: ['Hi, we paid bill BER-3391 at $1,380.00 on Nov 13, but the bill total is $920.00, so we overpaid by $460.00.',
    'Could you refund the difference or credit our account? The bill and payment record are attached.', sign],
  attachments: ['bill BER-3391', 'ACH payment Nov 13'],
};

/** Reasons offered by Reject on Marco's page; a reason is required (D10). */
export const rejectReasons = ['Needs more proof', 'Don’t contact this vendor', 'Other…'];

/** The next business morning when an approval or send happens after hours (D11). Today is Friday, Nov 27. */
export const nextBusinessMorning = '9:00 AM Mon';

/** A preview switch, not a feature: `?at=night` shows the after-hours behaviour (D11). */
export const isAfterHours = (q: URLSearchParams) => q.get('at') === 'night';

/** The preview's clock: Friday Nov 27 opens at 10:41 AM, inside business hours (D11), then runs in real time.
 *  shortcut: a fixed start time, so a send scheduled from the real clock never reads as after hours; a real build uses the company's time zone. */
const LOADED = Date.now();
export function clockAt(ms: number): string {
  const m = 10 * 60 + 41 + Math.floor((ms - LOADED) / 60000);
  const h = Math.floor(m / 60) % 24;
  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
console.assert(clockAt(LOADED) === '10:41 AM' && clockAt(LOADED + 80 * 60000) === '12:01 PM', 'recoveries-extra: clockAt broke');

/* ---------------------------------------------------------------- recoveries confirmed during the session (M2) */

const TITLE: Record<string, (bill: string) => string> = {
  'Duplicate payment': (b) => `${b} paid twice`, 'Possible duplicate': (b) => `${b} possibly paid twice`,
  Overpayment: (b) => `${b} overpaid`, 'Discount not taken': (b) => `${b} discount not taken`, 'Unusual amount': (b) => `${b} unusual amount`,
};
const billOf = (f: Finding) => f.verdict.reasons[0].chips?.[0] ?? f.type;

/** A recoverable finding Dana confirmed in this session becomes a recovery at Ready to request (D2), id `r-<finding id>`. */
export function sessionRecovery(f: Finding): Recovery {
  const bill = billOf(f);
  return {
    id: `r-${f.id}`, vendorId: f.vendorId, findingId: f.id, status: 'Ready to request',
    title: (TITLE[f.type] ?? ((b: string) => b))(bill), sub: f.verdict.sentence.replace(/\.$/, ''),
    requested: f.amount, returned: 0, outstanding: 0, steps: [], nextStep: '',
    activity: [{ date: '2026-11-27', who: 'Dana', verb: 'confirmed the finding' }],
  };
}

/** The first request for a recovery (D10: it goes to Marco first). Sample text where it exists; otherwise drafted from
 *  the finding: its verdict, the amount, and the records it names, listed as attached (amendment 7). */
export function requestDraftFor(r: Recovery): Draft {
  if (r.id === 'r-bayview') return bayviewDraft;
  const known = r.draftId ? draftById(r.draftId) : undefined;
  if (known?.kind === 'Request') return known;
  const f = findingById(r.findingId)!;
  const v = vendorById(r.vendorId);
  const hi = /\s/.test(v.contact.name) ? `Hi ${v.contact.name.split(' ')[0]}` : 'Hi';
  const paid = payments.filter((p) => p.findingId === f.id && p.vendorId === f.vendorId)
    .map((p) => (p.method.startsWith('Check') ? p.method.toLowerCase() : `${p.method} payment ${day(p.date)}`));
  return {
    id: `d-${r.id}`, recoveryId: r.id, kind: 'Request', state: 'draft',
    from: people.dana.email, to: { label: `${v.contact.name}, ${v.name}`, email: v.contact.email },
    subject: `${f.type}, ${billOf(f)}`,
    body: [`${hi}, ${f.verdict.sentence}`, `Could you refund ${money(r.requested)} or credit our account? The invoice and the payment records are attached.`, sign],
    attachments: [`invoice ${billOf(f)}`, ...paid],
  };
}

/* ---------------------------------------------------------------- the money step line (D2-safe) */

/** A step shows one figure at most; each figure appears once on the page (amendment 9). Event steps carry a date. */
export type Step = { label: string; value?: string; cents?: number; note?: string; state: 'done' | 'now' | 'next'; returned?: boolean };

export type Live = {
  status: Status;
  /** Marco's side of the first request: waiting once Dana asks, then approved or rejected. */
  approval?: 'waiting' | 'approved' | 'rejected';
  /** Day Dana asked Marco. */
  askedOn?: string;
  /** Inside the 30-second undo window (D11): when the email leaves. Nothing has reached the vendor yet. */
  sendAt?: number;
  /** A follow-up went out today. */
  sentToday?: boolean;
};

const confirmedOn: Record<string, string> = { 'r-harbor': 'Nov 25' };

export function steps(r: Recovery, live: Live): Step[] {
  const next = (label: string): Step => ({ label, state: 'next' });
  switch (r.id) {
    case 'r-sierra': return [
      { label: 'Request sent', value: 'Nov 4', note: 'Approved by Marco', state: 'done' },
      { label: 'Vendor agreed', value: 'Nov 18', note: 'Priya agreed to two credits', state: 'done' },
      { label: 'Returned', cents: 340000, note: 'CM-1182 matched Nov 25', state: 'done', returned: true },
      { label: 'Outstanding', cents: 340000, note: 'Expected on the December invoice', state: 'now' },
    ];
    case 'r-coastline': return [
      { label: 'Request sent', value: 'Nov 17', note: 'Approved by Marco', state: 'done' },
      { label: 'Outstanding', cents: r.requested, note: live.sendAt ? `Follow-up sending ${clockAt(live.sendAt)}` : live.sentToday ? 'Follow-up sent Nov 27' : 'No reply in 10 days', state: 'now' },
      next('Vendor agreed'), next('Returned'),
    ];
  }
  if (live.status === 'Ready to request' || live.approval === 'rejected') return [
    { label: 'Ready to request', cents: r.requested, note: `Confirmed by Dana ${confirmedOn[r.id] ?? 'Nov 27'}`, state: 'now' },
    { label: 'Approved', note: live.approval === 'rejected' ? 'Rejected by Marco' : live.approval === 'waiting' ? 'Waiting on Marco' : '', state: 'next' },
    next('Vendor agreed'), next('Returned'),
  ];
  return [
    { label: 'Approved', value: 'Nov 27', note: 'By Marco', state: 'done' },
    { label: 'Outstanding', cents: r.requested - r.returned, state: 'now',
      note: live.sendAt ? `Sending ${clockAt(live.sendAt)}` : live.status === 'Approved' ? `Sends ${nextBusinessMorning}` : 'Request sent Nov 27' },
    next('Vendor agreed'), next('Returned'),
  ];
}

/** Who acts next, always visible (D10). `who` groups the list. During a send's undo window the person who sent it can
 *  still take it back, so it stays on their side until the email leaves; an approved request that has not left yet is
 *  its own group (re-review n3: not Waiting on Marco, not with the vendor). A closed recovery is no one's turn. */
export type Turn = { who: 'you' | 'marco' | 'approved' | 'vendor' | 'closed'; line: string };

export function turn(r: Recovery, live: Live, draftOpen: boolean): Turn {
  switch (r.id) {
    case 'r-sierra': return { who: 'vendor', line: 'Second credit expected on the December invoice' };
    case 'r-coastline':
      if (live.sendAt) return { who: 'you', line: `Follow-up sending ${clockAt(live.sendAt)}` };
      return draftOpen
        ? { who: 'you', line: 'Follow-up drafted · no reply in 10 days' }
        : { who: 'vendor', line: live.sentToday ? 'Follow-up sent today' : 'No reply in 10 days' };
  }
  if (live.status === 'Closed (nothing returned)') return { who: 'closed', line: live.approval === 'rejected' ? 'Closed after Marco rejected it' : 'Closed' };
  if (live.approval === 'rejected') return { who: 'you', line: 'Marco rejected the request' };
  // The status column already says Approved; the line says when it leaves.
  if (live.sendAt) return { who: 'approved', line: `Sending ${clockAt(live.sendAt)}` };
  if (live.status === 'Approved') return { who: 'approved', line: `Sends ${nextBusinessMorning}` };
  if (live.status === 'With vendor') return { who: 'vendor', line: 'Request sent today' };
  if (live.approval === 'waiting') {
    const days = live.askedOn ? Math.round((Date.parse('2026-11-27') - Date.parse(live.askedOn)) / 864e5) : 0;
    return { who: 'marco', line: `Waiting on Marco · ${days ? `${days} days` : 'asked today'}` };
  }
  return { who: 'you', line: draftOpen ? 'Request drafted, not sent to Marco' : 'Request not drafted yet' };
}
