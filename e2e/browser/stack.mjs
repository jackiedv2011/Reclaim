// Starts a disposable Reclaim stack for the browser journeys: the API on a new SQLite file in a temp folder, and the
// Vite dev server proxying /api to it. Both get a scrubbed environment: no .env file is read by the API, and every
// provider key (email, Google, Stripe, QuickBooks, AI) is removed, so mail goes to the dev mailbox, nothing is sent,
// charged or synced, and no AI model is called. Everything is deleted on stop().
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { freePort, sleep } from './cdp.mjs'

const ROOT = resolve(import.meta.dirname, '../..')
/** Variables that would reach a real provider, a real database or a real origin. */
const SCRUB = /KEY|SECRET|TOKEN|PASSWORD|STRIPE|RESEND|GMAIL|GOOGLE|ANTHROPIC|OPENAI|QBO|QUICKBOOKS|INBOUND|EMAIL_FROM|CONTACT_EMAIL|DATABASE|BACKUP|ORIGIN|^PORT$|^VITE_|RECLAIM_|DEV_MAILBOX|NODE_ENV|TRUST_PROXY/i

function scrubbedEnv(extra) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !SCRUB.test(name)))
  return { ...env, ...extra }
}

async function until(check, what, timeout = 60000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try { if (await check()) return } catch { /* not up yet */ }
    await sleep(300)
  }
  throw new Error(`${what} did not start within ${timeout / 1000}s`)
}

/**
 * E2E_STACK=prod (Run 3 §4): the built app (run `npm run build` first) served by the real server in production mode,
 * with its CSP, secure cookies and routing; email captured, every outside request refused. See prodServer.ts.
 */
async function startProductionStack({ log }) {
  if (!existsSync(join(ROOT, 'dist/index.html'))) throw new Error('E2E_STACK=prod needs a build: run npm run build first.')
  const dir = mkdtempSync(join(tmpdir(), 'reclaim-e2e-prod-'))
  const port = await freePort()
  const mailboxPort = await freePort()
  const app = `http://localhost:${port}`
  const output = []
  const keep = (chunk) => { for (const line of String(chunk).split(/\r?\n/).filter(Boolean)) output.push(`[prod] ${line}`) }
  const server = spawn(process.execPath, ['e2e/browser/prodServer.ts'], {
    cwd: ROOT,
    env: scrubbedEnv({ PORT: String(port), MAILBOX_PORT: String(mailboxPort), DATABASE_PATH: join(dir, 'reclaim.sqlite'), BACKUP_DIR: join(dir, 'backups') }),
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  server.stdout.on('data', keep); server.stderr.on('data', keep)
  const stop = async () => {
    try { server.kill() } catch { /* gone */ }
    await sleep(800)
    for (let i = 0; i < 5; i++) { try { rmSync(dir, { recursive: true, force: true }); break } catch { await sleep(500) } }
  }
  try {
    await until(async () => (await fetch(`${app}/api/auth/me`)).status < 500 && (await fetch(`${app}/audit`)).ok, 'The production server')
  } catch (err) {
    await stop()
    throw new Error(`${err.message}\n${output.slice(-30).join('\n')}`)
  }
  log(`stack: PRODUCTION BUILD at ${app} (dist/, NODE_ENV=production), data in a temp folder`)
  return {
    app, api: app, output, stop, production: true,
    /** Outside requests the server tried and was refused (should stay empty). */
    refused: () => output.filter((l) => l.includes('OUTBOUND-REFUSED')),
    async mailbox(to) { return (await (await fetch(`http://127.0.0.1:${mailboxPort}/?to=${encodeURIComponent(to)}`)).json()).messages ?? [] },
  }
}

export async function startStack({ log = () => {} } = {}) {
  if (process.env.E2E_STACK === 'prod') return startProductionStack({ log })
  const dir = mkdtempSync(join(tmpdir(), 'reclaim-e2e-stack-'))
  const apiPort = await freePort()
  const appPort = await freePort()
  const app = `http://localhost:${appPort}`
  const api = `http://127.0.0.1:${apiPort}`
  const output = []
  const keep = (who) => (chunk) => { for (const line of String(chunk).split(/\r?\n/).filter(Boolean)) output.push(`[${who}] ${line}`) }

  const server = spawn(process.execPath, ['server/index.ts'], {
    cwd: ROOT,
    env: scrubbedEnv({ NODE_ENV: 'development', PORT: String(apiPort), APP_ORIGIN: app, DATABASE_PATH: join(dir, 'reclaim.sqlite'), BACKUP_DIR: join(dir, 'backups'), DEV_MAILBOX: 'true' }),
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  server.stdout.on('data', keep('api')); server.stderr.on('data', keep('api'))
  const vite = spawn(process.execPath, [join(ROOT, 'node_modules/vite/bin/vite.js'), '--port', String(appPort), '--strictPort', '--host', 'localhost'], {
    cwd: ROOT,
    env: scrubbedEnv({ RECLAIM_API_ORIGIN: api, VITE_PORT: String(appPort) }),
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  vite.stdout.on('data', keep('vite')); vite.stderr.on('data', keep('vite'))

  const stop = async () => {
    for (const p of [vite, server]) { try { p.kill() } catch { /* gone */ } }
    await sleep(800)
    for (let i = 0; i < 5; i++) { try { rmSync(dir, { recursive: true, force: true }); break } catch { await sleep(500) } }
  }
  try {
    await until(async () => (await fetch(`${api}/api/auth/me`)).status < 500, 'The API')
    await until(async () => (await fetch(`${app}/audit`)).ok, 'The Vite dev server')
  } catch (err) {
    await stop()
    throw new Error(`${err.message}\n${output.slice(-30).join('\n')}`)
  }
  log(`stack: app ${app}, api ${api}, data in a temp folder`)
  return {
    app, api, output, stop,
    /** Messages the dev mailbox holds for one address: { subject, link }. */
    async mailbox(to) { return (await (await fetch(`${api}/api/dev/mailbox?to=${encodeURIComponent(to)}`)).json()).messages ?? [] },
  }
}
