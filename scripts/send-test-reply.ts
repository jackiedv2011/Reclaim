/**
 * Local only: deliver a fake vendor reply to a case's reply address, signed the
 * way the inbound webhook expects (server/inbound/webhook.ts, "fixture" provider).
 *   node --env-file-if-exists=.env --env-file-if-exists=.env.local scripts/send-test-reply.ts <reply-address> "<reply text>" [baseUrl]
 */
import { randomUUID } from 'node:crypto'
import { signWebhook, SIGNATURE_HEADER, TIMESTAMP_HEADER } from '../server/inbound/webhook.ts'

const [to, text, base = 'http://localhost:8791'] = process.argv.slice(2)
const secret = process.env.INBOUND_WEBHOOK_SECRET
if (!to || !text || !secret) {
  console.error('Usage: send-test-reply.ts <reply-address> "<reply text>" [baseUrl]  (needs INBOUND_WEBHOOK_SECRET)')
  process.exit(1)
}
const body = JSON.stringify({
  messageId: `<${randomUUID()}@vendor.test>`,
  to,
  from: 'Accounts Receivable <billing@sierracoffee.test>',
  subject: 'Re: Duplicate payment on invoice INV-3305',
  text,
  authentication: { spf: 'pass', dkim: 'pass', dmarc: 'pass' },
})
const ts = Math.floor(Date.now() / 1000)
const res = await fetch(`${base}/api/inbound/webhook/fixture`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', [SIGNATURE_HEADER]: signWebhook(secret, ts, body), [TIMESTAMP_HEADER]: String(ts) },
  body,
})
console.log(res.status, await res.text())
