// Run 3 §4: Reclaim as it runs in production, on this machine. The built app (dist/) is served by the real server
// with NODE_ENV=production, so the production startup checks, the Content-Security-Policy, HSTS, secure cookies,
// the cross-site write guard and the static routing are the ones a staging box would use.
//
// What is faked, and why:
//  - Email: production refuses to start without a provider. A placeholder Resend key satisfies the check, and the
//    mailer is replaced by the dev mailer, so mail lands in this run's database and is never sent. The dev mailbox
//    route is off in production; a second listener on 127.0.0.1 (MAILBOX_PORT) reads the table for the journeys.
//  - Every other provider key is absent (the stack scrubs them): no Google, Stripe, QuickBooks, Gmail or AI.
//  - Outbound requests: fetch to any host other than this machine is refused and logged as OUTBOUND-REFUSED, so a
//    code path that would contact a provider fails loudly instead of reaching it.
// SESSION_COOKIE_SECURE_OK lets the production build run on http://localhost (browsers treat it as secure).
// Usage (from the repo root, after npm run build): PORT=… MAILBOX_PORT=… DATABASE_PATH=… node e2e/browser/prodServer.ts
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { createApp } from '../../server/app.ts'
import { loadConfig } from '../../server/config.ts'
import { openDatabase } from '../../server/db.ts'
import { DevMailer } from '../../server/mailer.ts'

const port = Number(process.env.PORT)
const mailboxPort = Number(process.env.MAILBOX_PORT)
const origin = `http://localhost:${port}`

const realFetch = globalThis.fetch
globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
  const url = new URL(input instanceof Request ? input.url : String(input))
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    console.error(`OUTBOUND-REFUSED ${init?.method ?? 'GET'} ${url.host}${url.pathname}`)
    throw new Error(`prodServer: outbound request to ${url.host} refused (local production check)`)
  }
  return realFetch(input, init)
}) as typeof fetch

const config = loadConfig({
  ...process.env,
  NODE_ENV: 'production',
  APP_ORIGIN: origin,
  SESSION_COOKIE_SECURE_OK: '1',
  TRUST_PROXY: '0',
  DATA_KEY: randomBytes(32).toString('base64'),
  RESEND_API_KEY: 'placeholder-never-used',
  EMAIL_FROM: 'Reclaim <pilot@reclaim.test>',
})
const db = openDatabase(config.databasePath)
const app = createApp({ config, db, mailer: new DevMailer(db), staticDir: resolve('dist') })
await app.listen(port)

createServer((req, res) => {
  const to = new URL(req.url ?? '/', 'http://x').searchParams.get('to')?.toLowerCase() ?? ''
  const messages = db.prepare('SELECT subject, link FROM mailbox WHERE to_email = ? ORDER BY id DESC').all(to)
  res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ messages }))
}).listen(mailboxPort, '127.0.0.1')

console.log(`production build on ${origin}: email ${app.mailer.kind} (captured, never sent), production=${config.production}, devMailbox=${config.devMailbox}`)
for (const signal of ['SIGTERM', 'SIGINT'] as const) process.once(signal, () => { void app.close().finally(() => { db.close(); process.exit(0) }) })
