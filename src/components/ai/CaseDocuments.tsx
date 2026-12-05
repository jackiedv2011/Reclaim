import { useCallback, useEffect, useRef, useState } from 'react'
import { FileText, Sparkles, Trash2, Upload } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { AiConsentSheet } from './AiConsentSheet'
import { DOCUMENT_KIND_LABEL as KIND, FACT_LABEL as FACT, documentsApi, type CaseDocument, type DocumentFact, type DocumentKind } from '@/lib/ai/gatewayClient'

const MONEY = new Set(['amount_due', 'amount_paid', 'credit_amount', 'statement_balance', 'line_amount'])

const showValue = (f: DocumentFact) => (MONEY.has(f.kind) && Number.isFinite(Number(f.value)) ? formatCurrency(Number(f.value)) : f.value)

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/**
 * Documents on a case: invoices, remittances and statements the person adds.
 * Reclaim reads the figures out with its own rules; AI can read lines the
 * rules couldn't, one document at a time with a one-time consent. What is
 * read is shown beside the case, never written into it.
 */
export function CaseDocuments({ projectId, findingId }: { projectId: string; findingId: string }) {
  const [docs, setDocs] = useState<Array<CaseDocument & { facts: number }> | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [facts, setFacts] = useState<Record<string, DocumentFact[]>>({})
  const [kind, setKind] = useState<DocumentKind>('invoice')
  const [busy, setBusy] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [aiFor, setAiFor] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      setDocs((await documentsApi.list(projectId, findingId)).documents)
    } catch {
      setDocs(null)
    }
  }, [projectId, findingId])
  useEffect(() => void load(), [load])

  if (!docs) return null

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key)
    setNotice(null)
    try {
      await fn()
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'That didn’t work. Try again.')
    }
    setBusy(null)
  }

  const showFacts = (id: string) =>
    run(id, async () => {
      if (open === id) return setOpen(null)
      const res = await documentsApi.get(id)
      setFacts((f) => ({ ...f, [id]: res.facts }))
      setOpen(id)
    })

  const upload = (file: File) =>
    run('upload', async () => {
      const { document, duplicate } = await documentsApi.upload(projectId, findingId, kind, file.name, await toBase64(file))
      if (duplicate) setNotice('That file is already on this audit.')
      else if (document.format !== 'pdf') {
        const { facts: read } = await documentsApi.read(document.id)
        setFacts((f) => ({ ...f, [document.id]: read }))
        setOpen(document.id)
      }
      await load()
    })

  const read = (id: string) =>
    run(id, async () => {
      const res = await documentsApi.read(id)
      setFacts((f) => ({ ...f, [id]: res.facts }))
      setOpen(id)
      await load()
    })

  const readWithAi = (id: string, consentId: string) =>
    run(id, async () => {
      const res = await documentsApi.readWithAi(id, consentId)
      setFacts((f) => ({ ...f, [id]: res.facts }))
      setOpen(id)
      setNotice(res.source !== 'ai' ? `AI didn’t run (${res.reason ?? 'not available'}).`
        : res.facts.some((f) => f.origin === 'ai') ? 'AI readings are marked “AI”. Check them against the document.'
        : 'AI read the unclear lines and found nothing new.')
      await load()
    })

  return (
    <section className="wk-panelcard" data-testid="case-documents" aria-labelledby="case-documents">
      <div className="wk-panelcard-head">
        <div>
          <h2 id="case-documents">Documents</h2>
          <p>Add the invoice, a remittance advice or a vendor statement. Reclaim reads the figures out; nothing here changes the case.</p>
        </div>
      </div>
      <div className="wk-panelcard-body wk-stack">
        <div className="wk-docs-add">
          <select className="wk-input" value={kind} onChange={(e) => setKind(e.target.value as DocumentKind)} aria-label="Document type">
            {(Object.keys(KIND) as DocumentKind[]).map((k) => <option key={k} value={k}>{KIND[k]}</option>)}
          </select>
          <button type="button" className="wk-btn" data-variant="outline" data-size="sm" disabled={busy !== null} onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" />{busy === 'upload' ? 'Adding…' : 'Add a document'}
          </button>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept=".txt,.csv,.pdf,text/plain,text/csv,application/pdf"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void upload(file)
            }}
          />
          <span className="wk-table-sub">Text, CSV or PDF, up to 2 MB. PDFs are kept but can’t be read yet.</span>
        </div>

        {docs.length ? (
          <ul className="wk-docs">
            {docs.map((d) => (
              <li key={d.id}>
                <div className="wk-docs-row">
                  <FileText aria-hidden="true" />
                  <div className="wk-docs-main">
                    <strong>{d.filename}</strong>
                    <span className="wk-table-sub">
                      {KIND[d.kind]} · {Math.max(1, Math.round(d.size / 1024))} KB · {d.status === 'extracted' ? `${d.facts} ${d.facts === 1 ? 'figure' : 'figures'} read` : d.status === 'unsupported_format' ? 'Stored, can’t be read' : 'Not read yet'}
                    </span>
                  </div>
                  <span className="wk-approvals-actions">
                    {d.status === 'received' ? (
                      <button type="button" className="wk-btn" data-variant="outline" data-size="sm" disabled={busy !== null} onClick={() => void read(d.id)}>Read it</button>
                    ) : d.status === 'extracted' ? (
                      <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={busy !== null} onClick={() => void showFacts(d.id)} aria-expanded={open === d.id}>
                        {open === d.id ? 'Hide figures' : 'Show figures'}
                      </button>
                    ) : null}
                    {d.format !== 'pdf' ? (
                      <button type="button" className="wk-btn" data-variant="ghost" data-size="sm" disabled={busy !== null} onClick={() => setAiFor(d.id)} title="Send this document’s unclear lines to AI">
                        <Sparkles aria-hidden="true" />Read with AI
                      </button>
                    ) : null}
                    <button type="button" className="wk-icon-btn" aria-label={`Delete ${d.filename}`} disabled={busy !== null} onClick={() => void run(d.id, async () => { await documentsApi.remove(d.id); await load() })}>
                      <Trash2 aria-hidden="true" />
                    </button>
                  </span>
                </div>
                {open === d.id && facts[d.id] ? (
                  facts[d.id].length ? (
                    <table className="wk-table wk-docs-facts">
                      <tbody>
                        {facts[d.id].map((f) => (
                          <tr key={f.id}>
                            <td className="wk-table-sub">{FACT[f.kind] ?? f.kind}{f.row ? ` ${f.row}` : ''}</td>
                            <td>{showValue(f)}</td>
                            <td>
                              {f.conflicts.length ? <span className="wk-chip" data-danger>Conflicting readings</span> : f.confidence !== 'high' ? <span className="wk-chip" data-tone="quiet">Check this</span> : null}
                              {f.origin === 'ai' ? <span className="wk-chip" data-tone="accent">AI</span> : null}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="wk-table-sub">No figures could be read from this file.</p>
                  )
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}

        {notice ? <p className="wk-table-sub" role="status">{notice}</p> : null}
      </div>

      {aiFor ? (
        <AiConsentSheet
          open
          onceOnly
          onOpenChange={(o) => !o && setAiFor(null)}
          task="extract_document_facts"
          projectId={projectId}
          findingId={findingId}
          input={{ documentId: aiFor }}
          onAllowed={(consentId) => void readWithAi(aiFor, consentId)}
        />
      ) : null}
    </section>
  )
}
