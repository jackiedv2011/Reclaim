// #/settings data: what each setting is, its current value, and the floors and fixed rows the decisions set.
// D5 proof tiers (floors from the D5 table), D8 "Always a person", D11 sending, D12 monthly email, D6 plan.
import { company, people } from './sample';

export const TIERS = ['Quick check', 'Standard', 'Full'] as const;
export type Tier = (typeof TIERS)[number];

export type Control =
  /** Tighten-only (D5): tiers below `floor` are drawn but disabled. */
  | { kind: 'tier'; floor: Tier; value: Tier }
  | { kind: 'toggle'; value: boolean; paid?: boolean }
  /** Fixed: a value nobody can change here ("Always a person", "30 seconds"). */
  | { kind: 'fixed'; text: string }
  /** A value with a text action that would open its own editor. */
  | { kind: 'value'; text: string; action?: string; danger?: boolean }
  /** A text field (Linear 41's Full name); its edits join the Save bar like any other change. */
  | { kind: 'input'; value: string }
  /** The person's avatar (Linear 41's Profile picture). */
  | { kind: 'avatar'; initials: string }
  /** System / Light / Dark, applied at once and kept on this device (D9 keeps light/dark as a user preference). */
  | { kind: 'theme' };

export type Row = { id: string; title: string; desc?: string; control: Control };
export type Section = { title: string; explain?: string; rows: Row[]; paidOnly?: string };
export type Tab = { id: string; label: string; sections: Section[] };

const floorDesc = (floor: Tier, extra = '') => `Lowest allowed: ${floor}.${extra}`;

export const settingsTabs: Tab[] = [
  {
    id: 'checks', label: 'Checks',
    sections: [
      {
        title: 'Proof before contacting a vendor',
        explain: 'What a person confirms before a request can go to the approver. Known facts are pre-filled. You can make a check stricter, never looser.',
        rows: [
          { id: 'tier-dup-small', title: 'Exact duplicates under $10,000', desc: floorDesc('Quick check', ' Three confirmations.'), control: { kind: 'tier', floor: 'Quick check', value: 'Quick check' } },
          { id: 'tier-dup-large', title: 'Exact duplicates of $10,000 or more', desc: floorDesc('Standard', ' Five confirmations: Quick check plus the bill and payment references.'), control: { kind: 'tier', floor: 'Standard', value: 'Standard' } },
          { id: 'tier-possible', title: 'Possible duplicates and overpayments', desc: floorDesc('Standard', ' Five confirmations: Quick check plus the bill and payment references.'), control: { kind: 'tier', floor: 'Standard', value: 'Standard' } },
          { id: 'tier-discount', title: 'Discounts not taken', desc: floorDesc('Quick check', ' Three confirmations.'), control: { kind: 'tier', floor: 'Quick check', value: 'Quick check' } },
          { id: 'tier-unusual', title: 'Unusual amounts', desc: 'Always Full. Six confirmations: Standard plus a written note on what was checked and where.', control: { kind: 'tier', floor: 'Full', value: 'Full' } },
        ],
      },
      {
        title: 'What the checks look for',
        rows: [
          { id: 'req-discounts', title: 'Request unclaimed discounts', desc: 'Discounts not taken count as Recoverable and can be requested from the vendor.', control: { kind: 'toggle', value: true } },
          { id: 'window', title: 'Duplicate window', desc: 'Pairs with the same bill and amount paid this close together are flagged.', control: { kind: 'value', text: '30 days', action: 'Change' } },
        ],
      },
    ],
  },
  {
    id: 'ai', label: 'AI & automation',
    sections: [
      {
        title: 'What Reclaim does on its own',
        explain: 'Small chores that change no money and contact no one. Each one shows in the activity and can be undone.',
        paidOnly: 'Reading replies and pre-filling proof are on paid plans. Reminders still run on fixed dates.',
        rows: [
          { id: 'ai-attach', title: 'Attach vendor replies to their recovery', desc: 'Replies to your requests are filed in the right recovery.', control: { kind: 'toggle', value: true, paid: true } },
          { id: 'ai-prefill', title: 'Pre-fill known facts for proof', desc: 'You still confirm each one.', control: { kind: 'toggle', value: true, paid: true } },
          { id: 'ai-remind', title: 'Set follow-up reminders', desc: '7 days after a request with no reply.', control: { kind: 'toggle', value: true } },
        ],
      },
      {
        title: 'What Reclaim prepares for you',
        explain: 'Drafts and suggestions wait for a person. Nothing here is sent or applied on its own.',
        paidOnly: 'Drafting and reading replies are on paid plans. Your findings and checks still run.',
        rows: [
          { id: 'ai-followups', title: 'Draft follow-ups after 7 days without a reply', desc: 'Drafts wait for you to send.', control: { kind: 'toggle', value: true, paid: true } },
          { id: 'ai-status', title: 'Suggest a status when a vendor replies', desc: 'For example “Vendor agreed”. You confirm it.', control: { kind: 'toggle', value: true, paid: true } },
          { id: 'ai-second', title: 'Second look on new findings', desc: 'A plain verdict with reasons and the records behind it.', control: { kind: 'toggle', value: false, paid: true } },
        ],
      },
      {
        title: 'Always a person',
        explain: 'These cannot be switched on for Reclaim, on any plan. They are enforced on the server, not only hidden here.',
        rows: [
          { id: 'fx-contact', title: 'Contact vendors', desc: 'Every request and follow-up is sent by a person.', control: { kind: 'fixed', text: 'Always a person' } },
          { id: 'fx-dismiss', title: 'Dismiss findings', control: { kind: 'fixed', text: 'Always a person' } },
          { id: 'fx-returned', title: 'Mark money returned', desc: 'Returned also needs a matched bank record.', control: { kind: 'fixed', text: 'Always a person' } },
          { id: 'fx-bank', title: 'Change vendor or bank details', control: { kind: 'fixed', text: 'Always a person' } },
          { id: 'fx-new', title: 'Email someone new', desc: 'Reclaim writes only to the vendor contact already on a recovery.', control: { kind: 'fixed', text: 'Always a person' } },
        ],
      },
    ],
  },
  {
    id: 'notifications', label: 'Notifications',
    sections: [
      {
        title: 'Sending',
        explain: 'Approved requests go from your own email, and replies come back to it and into the recovery.',
        rows: [
          { id: 'send-from', title: 'Send from', desc: 'Connected Google Workspace mailbox.', control: { kind: 'value', text: people.dana.email, action: 'Change' } },
          { id: 'send-hours', title: 'Business hours', desc: 'Requests approved outside these hours wait until the next opening, 9:00 AM.', control: { kind: 'value', text: `${company.businessHours}, Pacific`, action: 'Change' } },
          { id: 'send-undo', title: 'Undo window', desc: 'Every send waits so it can be taken back.', control: { kind: 'fixed', text: '30 seconds' } },
        ],
      },
      {
        title: 'Emails to people',
        rows: [
          { id: 'mail-approve', title: 'Approval requests', desc: `${people.marco.full} approves from email or phone. Approvers are free.`, control: { kind: 'toggle', value: true } },
          { id: 'mail-replies', title: 'Vendor replies', desc: `Tell ${people.dana.full} when a vendor answers a request.`, control: { kind: 'toggle', value: true } },
          { id: 'mail-monthly', title: 'Monthly insights email', desc: `New leaks, for ${people.marco.full}, on the 1st of each month. In the app is the default.`, control: { kind: 'toggle', value: false, paid: true } },
        ],
      },
    ],
  },
  {
    id: 'plan', label: 'Plan & billing',
    sections: [
      {
        title: 'Plan',
        rows: [
          { id: 'plan-current', title: company.plan, desc: '$15 a month. Every recovery at once, Ask Reclaim, automatic sync and more preparers.', control: { kind: 'value', text: 'Billed monthly', action: 'Change plan' } },
          { id: 'plan-free', title: 'Free', desc: 'Every finding in full, one open recovery at a time, no AI. Approvers are free on every plan.', control: { kind: 'value', text: '$0' } },
        ],
      },
    ],
  },
  /* Billing (Linear 39) and Plans (Linear 40) are drawn by Billing.tsx from data/billing.ts; Plans has no nav entry. */
  { id: 'plans', label: 'Plans', sections: [] },
  {
    id: 'profile', label: 'Profile',
    sections: [
      {
        title: 'Profile',
        rows: [
          { id: 'pr-picture', title: 'Profile picture', control: { kind: 'avatar', initials: people.dana.initials } },
          { id: 'pr-email', title: 'Email', desc: 'You sign in with this Google Workspace account.', control: { kind: 'value', text: people.dana.email, action: 'Change' } },
          { id: 'pr-name', title: 'Full name', desc: 'Vendors see it on every request you send.', control: { kind: 'input', value: people.dana.full } },
          { id: 'pr-role', title: 'Role', desc: `Set by ${people.marco.full}. Preparers confirm findings and draft requests; approvers send them.`, control: { kind: 'fixed', text: people.dana.role } },
        ],
      },
      {
        title: 'Company access',
        rows: [
          { id: 'pr-leave', title: `Remove yourself from ${company.name}`, desc: 'Your findings, requests and notes stay with the company.', control: { kind: 'value', text: '', action: 'Leave company', danger: true } },
        ],
      },
    ],
  },
  {
    id: 'security', label: 'Security',
    sections: [
      {
        title: 'Signing in',
        rows: [
          { id: 'sec-google', title: 'Google Workspace', desc: people.dana.email, control: { kind: 'fixed', text: 'Connected' } },
          { id: 'sec-2step', title: 'Two-step verification', desc: 'Asked for on every new device. Reclaim reads your books, so it stays on.', control: { kind: 'fixed', text: 'On, through Google' } },
          { id: 'sec-passkey', title: 'Passkeys', desc: 'Sign in with your fingerprint or face instead of a password.', control: { kind: 'value', text: 'None', action: 'Add' } },
        ],
      },
      {
        title: 'Where you’re signed in',
        explain: 'Sign out anything you don’t recognise. Each session can only read; sending still needs an approver.',
        rows: [
          { id: 'ses-this', title: 'Chrome on macOS', desc: 'San Francisco, CA · This device', control: { kind: 'fixed', text: 'Active now' } },
          { id: 'ses-phone', title: 'Safari on iPhone', desc: 'San Francisco, CA · Last active Nov 25', control: { kind: 'value', text: '', action: 'Sign out' } },
          { id: 'ses-all', title: 'Sign out of every other session', control: { kind: 'value', text: '', action: 'Sign out all', danger: true } },
        ],
      },
    ],
  },
  {
    id: 'team', label: 'Team',
    sections: [
      {
        title: 'People',
        explain: 'Preparers do the work; approvers say yes before a vendor is contacted.',
        rows: [
          { id: 'tm-dana', title: people.dana.full, desc: `${people.dana.email} · Preparer`, control: { kind: 'fixed', text: 'You' } },
          { id: 'tm-marco', title: people.marco.full, desc: `${people.marco.email} · Approver, free`, control: { kind: 'value', text: 'Approves every request', action: 'Change' } },
        ],
      },
    ],
  },
  {
    id: 'appearance', label: 'Appearance',
    sections: [
      {
        title: 'Appearance',
        explain: 'Applies now, on this device only.',
        rows: [
          { id: 'theme', title: 'Theme', desc: 'System follows your computer’s light or dark setting.', control: { kind: 'theme' } },
        ],
      },
    ],
  },
  {
    id: 'data', label: 'Data sources',
    sections: [
      {
        title: 'Connected',
        rows: [
          { id: 'ds-qbo', title: company.source.name, desc: `Covers ${company.source.covers} · ${company.source.payments.toLocaleString('en-US')} payments · ${company.source.vendors} vendors`, control: { kind: 'value', text: `Synced ${company.source.synced}`, action: 'Sync now' } },
          { id: 'ds-auto', title: 'Sync every morning', desc: 'Pulls new payments at 6:00 AM. On paid plans; Free pulls when you ask.', control: { kind: 'toggle', value: true, paid: true } },
        ],
      },
      {
        title: 'Other sources',
        rows: [
          { id: 'ds-xero', title: 'Xero', desc: 'Not connected.', control: { kind: 'value', text: '', action: 'Connect' } },
          { id: 'ds-file', title: 'CSV or XLSX import', desc: 'Adds to the same running record. Last import Nov 27.', control: { kind: 'value', text: '', action: 'Import a file' } },
        ],
      },
    ],
  },
];
