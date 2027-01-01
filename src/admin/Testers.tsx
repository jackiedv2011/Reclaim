import { useRef, useState, type FormEvent } from 'react'
import { LEAD_STATUSES, type Lead, type LeadStatus } from '@/contracts/admin'
import { Button, IconButton, Tabs, Tag } from '@/v4/components/primitives'
import { PersonList } from './Accounts'
import type { ScreenProps } from './AdminPage'
import { addLead, deleteLead, importLeads, updateLead, type LeadInput } from './api'
import { readLeadFile } from './leadFile'
import { Head, Section, TableBox } from './parts'
import { ago, counted, LEAD, plural, STAGE } from './words'

const SOURCE: Record<Lead['source'], string> = { contact_form: 'Contact form', added: 'Added by you', import: 'Imported' }
const MAX_IMPORT = 1000

/** People who may test Reclaim: whoever wrote through the site, whoever was added here, and accounts that stopped at the sample. */
export function Testers({ data, team, reload }: ScreenProps) {
  const [status, setStatus] = useState<'all' | LeadStatus>('all')
  const [adding, setAdding] = useState(false)
  const [file, setFile] = useState<{ name: string; rows: LeadInput[] } | null>(null)
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  const shown = data.leads.filter((l) => status === 'all' || l.status === status)
  const quiet = counted(data, team).filter((p) => p.stage === 'tried_sample' || p.stage === 'signed_up').sort((a, b) => b.lastSeenAt - a.lastSeenAt)

  /** Runs a change, says what went wrong if it did, and shows the list as the server now has it. */
  const act = async <T,>(work: Promise<{ ok: true; value: T } | { ok: false; message: string }>, done?: (value: T) => string) => {
    setBusy(true)
    const result = await work
    if (result.ok) await reload()
    setMessage(result.ok ? (done ? { text: done(result.value) } : null) : { text: result.message, bad: true })
    setBusy(false)
    return result.ok
  }

  const pick = async (chosen: File | undefined) => {
    if (picker.current) picker.current.value = '' // so the same file can be picked again
    if (!chosen) return
    setMessage(null)
    const rows = readLeadFile(await chosen.text())
    if (!rows.length) setMessage({ text: 'No people found in that file. It needs a header row with a name, email or company column.', bad: true })
    else if (rows.length > MAX_IMPORT) setMessage({ text: `That file has ${rows.length.toLocaleString('en-US')} people. Import up to 1,000 at a time.`, bad: true })
    else setFile({ name: chosen.name, rows })
  }

  return (
    <>
      <Head title="Possible testers" sub="People who may try Reclaim. Anyone who writes through the site’s contact form is added here.">
        <Button onClick={() => picker.current?.click()} disabled={busy}>Import a CSV</Button>
        <Button kind="primary" onClick={() => setAdding(true)} disabled={adding}>Add a person</Button>
        <input ref={picker} type="file" accept=".csv,text/csv" hidden aria-label="CSV file of people" onChange={(e) => void pick(e.target.files?.[0])} />
      </Head>
      <div className="adm-body">
        {message && <p className={`adm-said ${message.bad ? 'ink-risk' : ''}`} role={message.bad ? 'alert' : 'status'}>{message.text}</p>}
        {file && (
          <div className="hv-sample adm-ask">
            <span><b>{plural(file.rows.length, 'person', 'people')}</b> in {file.name}. Anyone already on the list is skipped.</span>
            <Button kind="primary" disabled={busy} onClick={() => void act(importLeads(file.rows), (v) => `Added ${plural(v.added, 'person', 'people')}${v.skipped ? `, skipped ${v.skipped} already on the list` : ''}.`).then((ok) => { if (ok) setFile(null) })}>Import</Button>
            <Button kind="ghost" disabled={busy} onClick={() => setFile(null)}>Cancel</Button>
          </div>
        )}
        {adding && <AddPerson busy={busy} cancel={() => setAdding(false)} save={(lead) => void act(addLead(lead), () => `Added ${lead.name || lead.company || lead.email}.`).then((ok) => { if (ok) setAdding(false) })} />}
        <Tabs label="Where things stand" className="adm-tabs" current={status} onSelect={(id) => setStatus(id as typeof status)}
          items={[{ id: 'all', label: 'Everyone', count: data.leads.length }, ...LEAD_STATUSES.map((s) => ({ id: s, label: LEAD[s], count: data.leads.filter((l) => l.status === s).length }))]} />
        <div className="h-card adm-table">
          {shown.length ? (
            <TableBox>
              <table className="table adm-leads">
                <thead><tr><th>Person</th><th>Status</th><th>Notes</th><th>From</th><th>Account</th><th>Updated</th><th><span className="adm-hide">Remove</span></th></tr></thead>
                <tbody>{shown.map((l) => <LeadRow key={l.id} lead={l} now={data.generatedAt} busy={busy} act={act} />)}</tbody>
              </table>
            </TableBox>
          ) : <p className="adm-none adm-pad">{data.leads.length ? 'Nobody has this status.' : 'Nobody yet. Add someone, or import your outreach list as a CSV.'}</p>}
        </div>
        <Section title="Signed up, not using their own data" cap="They have an account but haven’t uploaded their own payments. Worth a message.">
          <PersonList people={quiet.slice(0, 20)} empty="Nobody right now." note={(p) => STAGE[p.stage].label} />
          {quiet.length > 20 && <p className="hv-cap">{plural(quiet.length - 20, 'more person', 'more people')} on the People page.</p>}
        </Section>
      </div>
    </>
  )
}

function LeadRow({ lead: l, now, busy, act }: { lead: Lead; now: number; busy: boolean; act: (work: ReturnType<typeof updateLead>) => Promise<boolean> }) {
  const [note, setNote] = useState(l.note)
  const [saved, setSaved] = useState(l.note)
  const [removing, setRemoving] = useState(false)
  // A refresh brings in a note changed elsewhere, but never over words being typed here.
  if (l.note !== saved) {
    setSaved(l.note)
    if (note === saved) setNote(l.note)
  }
  const title = l.name || l.company || l.email
  const saveNote = () => { if (note.trim() !== l.note) void act(updateLead(l.id, { note })) }
  return (
    <tr>
      <td>
        <span className="adm-who"><span><b>{title}</b>{(l.name && l.company) || l.role ? <small>{[l.name ? l.company : '', l.role].filter(Boolean).join(' · ')}</small> : null}{l.email && <small><a className="link" href={`mailto:${l.email}`}>{l.email}</a></small>}</span></span>
      </td>
      <td>
        <select className="input" aria-label={`Status of ${title}`} value={l.status} disabled={busy} onChange={(e) => void act(updateLead(l.id, { status: e.target.value as LeadStatus }))}>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{LEAD[s]}</option>)}
        </select>
      </td>
      <td className="adm-note">
        {l.message && <details><summary>“{l.message}”</summary></details>}
        <input className="input" aria-label={`Note about ${title}`} placeholder="Add a note" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      </td>
      <td className="nowrap">{SOURCE[l.source]}</td>
      <td>{l.accountStage ? <Tag tone={STAGE[l.accountStage].tone}>{STAGE[l.accountStage].label}</Tag> : <span className="muted">None</span>}</td>
      <td className="nowrap">{ago(l.updatedAt, now)}</td>
      <td className="nowrap">
        {removing
          ? <><Button kind="danger" disabled={busy} onClick={() => void act(deleteLead(l.id))}>Remove</Button> <Button kind="ghost" onClick={() => setRemoving(false)}>Keep</Button></>
          : <IconButton icon="x" label={`Remove ${title}`} onClick={() => setRemoving(true)} />}
      </td>
    </tr>
  )
}

function AddPerson({ busy, save, cancel }: { busy: boolean; save(lead: LeadInput): void; cancel(): void }) {
  const [problem, setProblem] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const at = (name: string) => String(form.get(name) ?? '').trim()
    const lead = { name: at('name'), email: at('email'), company: at('company'), role: at('role'), note: at('note') }
    if (!lead.name && !lead.email && !lead.company) return setProblem('Enter a name, an email or a company.')
    setProblem('')
    save(lead)
  }
  return (
    <form className="h-card hv-card adm-form" onSubmit={submit} aria-label="Add a person">
      <label>Name<input className="input" name="name" maxLength={120} autoFocus /></label>
      <label>Email<input className="input" name="email" type="email" maxLength={254} /></label>
      <label>Company<input className="input" name="company" maxLength={200} /></label>
      <label>Role<input className="input" name="role" maxLength={80} /></label>
      <label className="wide">Note<input className="input" name="note" maxLength={2000} /></label>
      {problem && <p className="ink-risk wide" role="alert">{problem}</p>}
      <div className="wide adm-acts"><Button kind="primary" type="submit" disabled={busy}>Add</Button><Button kind="ghost" onClick={cancel}>Cancel</Button></div>
    </form>
  )
}
