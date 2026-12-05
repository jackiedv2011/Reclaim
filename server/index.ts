import { chmodSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createApp, type App } from './app.ts'
import { loadConfig, type ServerConfig } from './config.ts'
import { installHealthCheck } from './health.ts'

let config: ServerConfig
try {
  config = loadConfig()
} catch (err) {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
}
// The database, its WAL and every backup hold customer data: readable by this user only.
// The umask covers files SQLite creates later (the -wal and -shm files, backups).
process.umask(0o077)
mkdirSync(dirname(resolve(config.databasePath)), { recursive: true, mode: 0o700 })
for (const file of ['', '-wal', '-shm'].map((suffix) => resolve(config.databasePath) + suffix)) {
  if (existsSync(file)) chmodSync(file, 0o600)
}
let app: App
try {
  app = createApp({
    config,
    staticDir: config.production ? resolve('dist') : null,
    // Vendor replies: both unset keeps reply addresses and the inbound webhook off.
    workstream: { inboundDomain: process.env.INBOUND_DOMAIN?.trim() || null, inboundWebhookSecret: process.env.INBOUND_WEBHOOK_SECRET?.trim() || null },
  })
} catch (err) {
  // Usually DATA_KEY not matching the database: the message says what to do.
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
}
installHealthCheck(app.server, app.db)
const port = await app.listen()
console.log(`Reclaim API listening on http://localhost:${port}`)
console.log(`  email delivery: ${app.mailer.kind}${config.devMailbox ? ' (dev mailbox at /api/dev/mailbox)' : ''}`)
console.log(`  google sign-in: ${config.google ? 'configured' : 'not configured'}`)
console.log(`  ai drafting:    ${config.anthropicApiKey ? config.anthropicModel : 'not configured'}`)
console.log(`  billing:        ${config.stripe ? `Stripe ${config.stripe.secretKey.includes('_live_') ? 'LIVE' : 'test mode'}${config.stripe.webhookSecret ? '' : ' (no STRIPE_WEBHOOK_SECRET: events refused)'}` : 'not configured'}`)
console.log(`  stored audits:  ${config.dataKeys ? 'encrypted (AES-256-GCM, DATA_KEY)' : 'plain JSON (set DATA_KEY to encrypt)'}`)
console.log(`  quickbooks:     ${config.quickbooks ? `${config.quickbooks.environment}, GET-only adapter; OAuth scope permits writes (redirect URI ${config.appOrigin}/api/integrations/quickbooks/callback)` : 'not configured'}`)

// Containers stop with SIGTERM: finish in-flight requests, then close SQLite so
// the WAL is checkpointed into the main file. Ten seconds, then exit regardless.
for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(signal, () => {
    console.log(`${signal} received, shutting down`)
    setTimeout(() => process.exit(1), 10_000).unref()
    app
      .close()
      .catch(() => {})
      .finally(() => {
        app.db.close()
        process.exit(0)
      })
  })
}
