// #/ask (the full AI workspace): pre-written, synthetic threads. Three reuse the answers in sample.ts; the rest add
// the states the workspace must show: a plan before it runs, a run that fails once, a "Can't tell", and a step that
// needs the person's input before Reclaim can go on. Figures agree with sample.ts.
import { answers, company, type Answer, type Sentence, type VerdictWord } from './sample';

export type Step = { text: string; read: string };
export type Source = { label: string; meta: string; href?: string };
export type Proposal = { text: string; chips: string[]; action: string; href?: string; done: string; link?: { label: string; href: string } };
export type Choice = { name: string; label: string; email: string; note: string };
export type NoteDraft = { subject: string; body: (greeting: string) => string[] };

export type Thread = {
  id: string; question: string; keywords: string[]; asked: string;
  steps: Step[];
  /** The collapsed work line once it has run ("Checked 45 payments and 44 bills"). */
  worked: string;
  /** Where the thread starts: answered, waiting for Run, or paused on a question for the person. */
  initial: 'done' | 'plan' | 'input';
  /** The first run stops at this step with this sentence; Try again then succeeds. */
  failOnce?: { atStep: number; message: string };
  verdict?: VerdictWord;
  lead: string;
  /** A Returned figure inside the lead, set in the returned ink (amendment 1). */
  returned?: string;
  paragraphs: Sentence[];
  table?: Answer['table'];
  proposal?: Proposal;
  input?: { question: string; help: string; choices: Choice[]; action: string; draft: NoteDraft };
  sources: Source[];
  followUps: string[];
};

const a = (id: string) => answers.find((x) => x.id === id)!;
const fromSample = (id: string) => {
  const x = a(id);
  return { question: x.question, keywords: x.keywords, worked: x.worked, lead: x.lead, paragraphs: x.paragraphs, table: x.table, followUps: x.followUps };
};

export const threads: Thread[] = [
  {
    id: 'q-sierra-november', ...fromSample('q-sierra-november'), asked: 'Today, 9:12 AM', initial: 'done',
    steps: [
      { text: 'Read Sierra’s payments and bills for 2026', read: '45 payments, 44 bills' },
      { text: 'Compare November with January to October', read: '11 months' },
      { text: 'Match November’s payments to open findings and recoveries', read: '1 finding, 1 recovery' },
    ],
    proposal: {
      ...a('q-sierra-november').proposal!,
      done: 'Applied by Dana. Payments shows Sierra Coffee Supply, amounts over $5,000.',
      link: { label: 'Open Payments', href: '#/payments?vendor=sierra&min=5000' },
    },
    sources: [
      { label: 'Sierra Coffee Supply', meta: 'Vendor', href: '#/vendors/sierra' },
      { label: '45 payments', meta: 'QuickBooks, Jan 1 – Nov 27' },
      { label: '44 bills', meta: 'QuickBooks, Jan 1 – Nov 27' },
      { label: 'INV-3341, unusual amount', meta: 'Finding · Needs info', href: '#/findings?tab=info&open=f-sc-unusual' },
      { label: 'INV-3305 paid twice', meta: 'Recovery · Partly returned', href: '#/recoveries/r-sierra' },
    ],
  },
  {
    id: 'q-returned', question: 'What did we get back in 2026?', keywords: ['back', 'returned', 'recovered', 'get back'],
    asked: 'Today, 9:20 AM', initial: 'plan', worked: 'Checked 4 recoveries and 12 credit memos',
    steps: [
      { text: 'Read every recovery and its request', read: '4 recoveries' },
      { text: 'Match credit memos and refunds in QuickBooks to those requests', read: '12 credit memos' },
      { text: 'List what each vendor still owes on an open request', read: '2 recoveries' },
    ],
    failOnce: {
      atStep: 1,
      message: 'QuickBooks did not answer while Reclaim was reading credit memos, so nothing was counted. Nothing in Reclaim was changed.',
    },
    lead: '$3,400.00 has come back this year, all of it from Sierra.', returned: '$3,400.00',
    paragraphs: [
      { text: 'Sierra issued a credit against the duplicate payment of INV-3305, matched to the request on Nov 25', chips: ['CM-1182'] },
      { text: 'Sierra’s second $3,400.00 credit is expected on its December invoice, and Coastline has not replied in 10 days about $715.00; both are Outstanding, $4,115.00' },
      { text: 'Harbor Dairy’s $3,600.00 and Bayview’s $460.00 are Ready to request: nothing has been asked for yet' },
    ],
    sources: [
      { label: 'INV-3305 paid twice', meta: 'Recovery · Partly returned', href: '#/recoveries/r-sierra' },
      { label: 'CP-5521 overpaid', meta: 'Recovery · With vendor', href: '#/recoveries/r-coastline' },
      { label: 'CM-1182', meta: 'Credit memo, Nov 25' },
      { label: '12 credit memos', meta: 'QuickBooks, Jan 1 – Nov 27' },
    ],
    followUps: ['Draft a note asking Sierra for the INV-3341 invoice'],
  },
  {
    id: 'q-sierra-note', question: 'Draft a note asking Sierra for the INV-3341 invoice', keywords: ['draft', 'note', 'inv-3341', 'invoice'],
    asked: 'Today, 9:31 AM', initial: 'input', worked: 'Read 1 bill, 1 payment and 2 contacts',
    steps: [
      { text: 'Read INV-3341 and the payment of Nov 20', read: '1 bill, 1 payment' },
      { text: 'Find Sierra’s contacts already on file', read: '2 contacts' },
      { text: 'Write the note', read: 'waiting on you' },
    ],
    lead: 'Here is the note. It goes from your own email, and nothing is sent until you press Send.',
    paragraphs: [],
    input: {
      question: 'Who should get this note?',
      help: 'Reclaim writes only to contacts already on file for Sierra. It never emails someone new.',
      choices: [
        { name: 'Priya', label: 'Priya Natarajan, Accounts receivable', email: 'ar@sierracoffee.example', note: 'Replied about INV-3305 on Nov 18' },
        { name: '', label: 'Orders desk', email: 'orders@sierracoffee.example', note: 'Sends Sierra’s bills' },
      ],
      action: 'Write the note',
      draft: {
        subject: 'Invoice copy for INV-3341 ($9,950.00)',
        body: (g) => [
          `Hi${g ? ` ${g}` : ''}, we paid INV-3341 for $9,950.00 on Nov 20, but we don’t have a copy of the invoice.`,
          'Could you send it, with a line on what it covers? The memo on our side says “Equipment + beans”.',
          'Thank you,\nDana Mills, Copper Kettle Café',
        ],
      },
    },
    sources: [
      { label: 'INV-3341', meta: 'Bill, Nov 20 · $9,950.00', href: '#/findings?tab=info&open=f-sc-unusual' },
      { label: 'Payment Nov 20', meta: 'ACH · Operating ••4410' },
      { label: 'Sierra’s contacts', meta: '2 on file', href: '#/vendors/sierra' },
    ],
    followUps: ['Was Sierra’s $9,950.00 bill for equipment?'],
  },
  {
    id: 'q-equipment', question: 'Was Sierra’s $9,950.00 bill for equipment?', keywords: ['equipment', '9,950', 'for equipment'],
    asked: 'Today, 9:26 AM', initial: 'done', worked: 'Checked 44 bills and 1 memo',
    steps: [
      { text: 'Read INV-3341 and its memo', read: '1 bill' },
      { text: 'Look for the invoice copy in QuickBooks', read: 'not found' },
      { text: 'Compare with Sierra’s other bills this year', read: '43 bills' },
    ],
    verdict: "Can't tell",
    lead: 'INV-3341’s invoice copy is not in QuickBooks, so what the $9,950.00 covers can’t be shown.',
    paragraphs: [
      { text: 'The memo on the bill reads “Equipment + beans”, with no split between the two', chips: ['INV-3341'] },
      { text: 'None of Sierra’s other 43 bills this year mention equipment; all are for beans' },
      { text: 'Without the invoice, Reclaim can’t say how much is equipment', missing: ['Invoice copy'], action: { label: 'Add the invoice', href: '#/findings?tab=info&open=f-sc-unusual' } },
    ],
    sources: [
      { label: 'INV-3341', meta: 'Bill, Nov 20 · memo only', href: '#/findings?tab=info&open=f-sc-unusual' },
      { label: '43 other Sierra bills', meta: 'QuickBooks, Jan 1 – Nov 20' },
    ],
    followUps: ['Draft a note asking Sierra for the INV-3341 invoice'],
  },
  {
    id: 'q-waiting', ...fromSample('q-waiting'), asked: 'Today, 8:40 AM', initial: 'done',
    steps: [
      { text: 'Read open recoveries', read: '3 recoveries' },
      { text: 'Read approvals waiting on someone', read: '1 approval' },
    ],
    sources: [
      { label: 'HD-20931 paid twice', meta: 'Recovery · waiting on Marco', href: '#/recoveries/r-harbor' },
      { label: 'CP-5521 overpaid', meta: 'Recovery · With vendor', href: '#/recoveries/r-coastline' },
    ],
  },
  {
    id: 'q-duplicates', ...fromSample('q-duplicates'), asked: 'Yesterday, 4:05 PM', initial: 'done',
    steps: [
      { text: 'Group every payment by vendor, bill number and amount', read: '1,284 payments' },
      { text: 'Keep pairs paid within 30 days of each other', read: '4 pairs' },
      { text: 'Check which pairs are already findings', read: '3 findings' },
    ],
    proposal: { ...a('q-duplicates').proposal!, done: 'Opened by Dana as a finding: Mission Street Bakehouse, bill 1003, $486.00. It waits in Findings as Needs review.' },
    sources: [
      { label: '1,284 payments', meta: `${company.source.name}, ${company.source.covers}` },
      { label: 'INV-3305 paid twice', meta: 'Recovery · Partly returned', href: '#/recoveries/r-sierra' },
      { label: 'HD-20931 paid twice', meta: 'Recovery · Ready to request', href: '#/recoveries/r-harbor' },
      { label: 'INV-88213, duplicate payment', meta: 'Finding · Needs review', href: '#/findings?open=f-pp-dup' },
    ],
  },
];

export const threadById = (id: string) => threads.find((t) => t.id === id);

/** Match typed text to a pre-written thread: exact question, or two of its keywords. */
export function matchThread(q: string) {
  const t = q.trim().toLowerCase().replace(/’/g, "'");
  const norm = (s: string) => s.toLowerCase().replace(/’/g, "'");
  return threads.find((x) => norm(x.question) === t) ?? threads.find((x) => x.keywords.filter((k) => t.includes(k)).length >= 2);
}

export const starters = ['Why is Sierra’s November so high?', 'What did we get back in 2026?', 'Have we paid anything else twice this year?', 'What is waiting on someone else?'];
