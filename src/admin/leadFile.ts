import Papa from 'papaparse'
import type { LeadStatus } from '@/contracts/admin'
import type { LeadInput } from './api'

/** Column names people use for the same thing, compared without case or punctuation. The outreach tracker's are among them. */
const COLUMNS = {
  name: ['name', 'contact', 'contactname', 'fullname', 'person'],
  email: ['email', 'emailform', 'emailaddress'],
  company: ['company', 'firm', 'business', 'organization'],
  role: ['role', 'type', 'title', 'jobtitle'],
  status: ['status', 'stage'],
  note: ['notes', 'note', 'comments'],
} as const

/** A list of people from a CSV: who they are, where things stand, and the file's own wording kept in the note. */
export function readLeadFile(text: string): LeadInput[] {
  const { data, meta } = Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: 'greedy' })
  const key = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '')
  const column = (names: readonly string[]) => names.map((n) => meta.fields?.find((f) => key(f) === n)).find(Boolean)
  const from = Object.fromEntries(Object.entries(COLUMNS).map(([field, names]) => [field, column(names)])) as Record<keyof typeof COLUMNS, string | undefined>
  return data.flatMap((row) => {
    const at = (field: keyof typeof COLUMNS) => (from[field] ? (row[from[field]] ?? '').trim() : '')
    // A contact page's address in the email column is kept in the note, since it isn't an email.
    const email = at('email').includes('@') ? at('email') : ''
    const lead = { name: at('name'), email, company: at('company'), role: at('role'), status: statusFrom(at('status')), note: [at('status'), at('note'), email ? '' : at('email')].filter(Boolean).join('. ') }
    return lead.name || lead.company || lead.email ? [lead] : []
  })
}

export function statusFrom(text: string): LeadStatus {
  if (/\b(pass(ed)?|declined?|not interested|no thanks|bounced?|unsubscribed?)\b/i.test(text)) return 'passed'
  if (/\b(test(ing)?|pilot|trial|trying)\b/i.test(text)) return 'testing'
  if (/\b(sent|scheduled|contacted|emailed|called|replied|follow)/i.test(text)) return 'contacted'
  return 'considering'
}
