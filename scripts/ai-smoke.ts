/**
 * Live AI smoke test against a running dev server (default http://localhost:8790).
 * Creates a throwaway test account, seeds one synthetic duplicate-payment case,
 * turns AI on for the account, and runs a real draft through the AI gateway.
 * The case is written straight to the dev database (like server/e2e/recoveryFlow.test.ts),
 * because the HTTP import deliberately strips confirmed evidence.
 *   node --env-file-if-exists=.env --env-file-if-exists=.env.local scripts/ai-smoke.ts [baseUrl]
 */
import { authorizedProject } from '../server/testProject.ts'
import { loadConfig } from '../server/config.ts'
import { openDatabase } from '../server/db.ts'
import { ProjectStore } from '../server/projectStore.ts'

const base = process.argv[2] ?? 'http://localhost:8790'
const cookies = new Map<string, string>()

async function call(path: string, method = 'GET', json?: unknown) {
  const headers: Record<string, string> = {}
  if (json !== undefined) headers['Content-Type'] = 'application/json'
  if (cookies.size) headers.Cookie = [...cookies].map(([k, v]) => `${k}=${v}`).join('; ')
  const res = await fetch(base + path, { method, headers, body: json === undefined ? undefined : JSON.stringify(json), redirect: 'manual' })
  for (const line of res.headers.getSetCookie()) { const [k, v] = line.split(';')[0].split('='); cookies.set(k, v) }
  const text = await res.text()
  let body: any = text
  try { body = JSON.parse(text) } catch {}
  return { status: res.status, body }
}
function step(name: string, r: { status: number; body: any }, ok = r.status < 300) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  (${r.status})`)
  if (!ok) { console.log(JSON.stringify(r.body, null, 2)); process.exit(1) }
  return r.body
}

const email = `ai-smoke-${Date.now()}@reclaim.test`
const password = 'smoke-test-password-123'
step('sign up test account', await call('/api/auth/signup', 'POST', { firstName: 'Test', lastName: 'Owner', email, company: 'Smoke Test Co', password, confirmPassword: password, acceptedTerms: true, termsVersion: '2026-01' }))
const mail = (await call(`/api/dev/mailbox?to=${encodeURIComponent(email)}`)).body.messages?.[0]
if (mail?.link) step('verify email', await call('/api/auth/verify-email', 'POST', { token: new URL(mail.link).searchParams.get('token') }))
step('switch to paid plan (dev only)', await call('/api/dev/plan', 'POST', { plan: 'growth' }))

const { project, findingId } = authorizedProject('smoke1', { vendor: 'Sierra Coffee Supply', invoice: 'INV-4417', amount: 6800, requested: 6800 })
Object.assign(project.environment.caseStates[findingId], { approvedAt: null, requestedAmount: null, requestedResolution: null })
const me = step('read account', await call('/api/auth/me'))
const config = loadConfig(process.env)
new ProjectStore(openDatabase(config.databasePath), config.dataKeys).upsert(me.user.id, project)
console.log('PASS  add synthetic duplicate-payment case  (db)')

step('turn AI on for this account', await call('/api/ai/policy', 'PUT', { mode: 'on_demand', acknowledged: true }))
const input = { amountRequested: 6800, method: 'refund', sender: { businessName: 'Smoke Test Co', senderName: 'Test Owner' } }
const preview = step('preview what would be sent to the AI', await call('/api/ai/tasks/draft_recovery_request/preview', 'POST', { projectId: 'smoke1', findingId, input }))
console.log('\n--- packet the AI will see (real names replaced) ---\n' + JSON.stringify(preview.packet ?? preview, null, 2))
const consent = step('give one-time consent', await call('/api/ai/tasks/draft_recovery_request/consent', 'POST', { scope: 'packet', packetHash: preview.packetHash, projectId: 'smoke1', findingId }))
const run = await call('/api/ai/tasks/draft_recovery_request/run', 'POST', { projectId: 'smoke1', findingId, input, consentId: consent.consent?.id ?? null })
step('run real AI draft', run, run.status < 300 && run.body?.status !== 'fallback' && !run.body?.fallback)
console.log('\n--- AI result ---\n' + JSON.stringify(run.body, null, 2))
const ledger = step('check AI call was logged', await call('/api/ai/invocations'))
console.log(`\nledger entries: ${ledger.invocations?.length ?? 0}`)
console.log(`\nTest account: ${email} / ${password}`)
