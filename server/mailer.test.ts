// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { loadConfig } from './config.ts'
import { GmailMailer } from './mailer.ts'

describe('Gmail delivery', () => {
  it('is configured only when both the address and the app password are set', () => {
    expect(loadConfig({ NODE_ENV: 'test', GMAIL_USER: 'reclaimbusiness1@gmail.com' }).gmail).toBeNull()
    expect(loadConfig({ NODE_ENV: 'test', GMAIL_USER: 'reclaimbusiness1@gmail.com', GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' }).gmail).toEqual({
      user: 'reclaimbusiness1@gmail.com',
      appPassword: 'abcd efgh ijkl mnop',
    })
  })

  it('reports a failed send without echoing the server reply', async () => {
    const mailer = new GmailMailer('nobody@example.invalid', 'wrong-password')
    // Swap in a failing transport so the test never touches the network.
    ;(mailer as unknown as { transport: { sendMail: () => Promise<never> } }).transport = { sendMail: () => Promise.reject(new Error('535 bad credentials wrong-password')) }
    await expect(mailer.send({ to: 'a@b.test', subject: 's', body: 'b' })).rejects.toThrow(/^Email delivery failed \(gmail\)$/)
  })
})

describe('test addresses away from production', () => {
  it('keeps mail for reserved test domains in the dev mailbox and sends the rest', async () => {
    const { DatabaseSync } = await import('node:sqlite')
    const { DevMailer, TestAddressMailer } = await import('./mailer.ts')
    const db = new DatabaseSync(':memory:')
    db.exec('CREATE TABLE mailbox (id INTEGER PRIMARY KEY, to_email TEXT, subject TEXT, body TEXT, link TEXT, created_at INTEGER)')
    const sent: string[] = []
    const real = { kind: 'gmail' as const, send: async (mail: { to: string }) => void sent.push(mail.to) }
    const mailer = new TestAddressMailer(real, new DevMailer(db))
    for (const to of ['ben@reclaim.test', 'a@b.example', 'x@host.localhost', 'owner@bakery.com']) await mailer.send({ to, subject: 'Hi', body: 'Body' })
    expect(sent).toEqual(['owner@bakery.com'])
    expect(db.prepare('SELECT to_email FROM mailbox ORDER BY id').all().map((r) => r.to_email)).toEqual(['ben@reclaim.test', 'a@b.example', 'x@host.localhost'])
    expect(mailer.kind).toBe('gmail')
  })
})
