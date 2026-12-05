// @vitest-environment node
import { randomBytes } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import { openSecret, sealSecret } from './crypto.ts'
import { resealRows } from './resealRows.ts'
import { createSealer } from './sealedJson.ts'

const ctx = (user: string, id: string) => `inbound:${user}:${id}`

function db() {
  const d = new DatabaseSync(':memory:')
  d.exec('CREATE TABLE inbound_messages (id TEXT PRIMARY KEY, user_id TEXT, content_sealed TEXT)')
  return d
}

describe('resealRows', () => {
  it('moves rows from the previous DATA_KEY to the current one, so the old key can be destroyed', () => {
    const d = db()
    const oldKey = randomBytes(32)
    const newKey = randomBytes(32)
    d.prepare('INSERT INTO inbound_messages VALUES (?, ?, ?)').run('m1', 'u1', sealSecret('{"reply":"refund sent"}', oldKey, ctx('u1', 'm1')))

    expect(resealRows(d, { current: newKey, previous: oldKey })).toBe(1)
    const stored = (d.prepare('SELECT content_sealed AS v FROM inbound_messages').get() as { v: string }).v
    expect(openSecret(stored, newKey, ctx('u1', 'm1'))).toBe('{"reply":"refund sent"}')
    expect(() => openSecret(stored, oldKey, ctx('u1', 'm1'))).toThrow()
    // Nothing left to do on the next start.
    expect(resealRows(d, { current: newKey, previous: oldKey })).toBe(0)
  })

  it('seals rows written as plain JSON before a key existed, and the sealer then refuses plain JSON', () => {
    const d = db()
    const key = randomBytes(32)
    d.prepare('INSERT INTO inbound_messages VALUES (?, ?, ?)').run('m1', 'u1', '{"reply":"plain"}')
    expect(resealRows(d, { current: key, previous: null })).toBe(1)
    const stored = (d.prepare('SELECT content_sealed AS v FROM inbound_messages').get() as { v: string }).v
    const sealer = createSealer({ current: key, previous: null })
    expect(sealer.open(ctx('u1', 'm1'), stored)).toEqual({ reply: 'plain' })
    // Someone with write access to the file plants a plain row: it is not trusted.
    expect(() => sealer.open(ctx('u1', 'm2'), '{"reply":"planted"}')).toThrow(/should be encrypted/)
  })

  it('a row copied onto another account does not open there', () => {
    const d = db()
    const key = randomBytes(32)
    d.prepare('INSERT INTO inbound_messages VALUES (?, ?, ?)').run('m1', 'victim', sealSecret('{"reply":"x"}', key, ctx('victim', 'm1')))
    const stolen = (d.prepare('SELECT content_sealed AS v FROM inbound_messages').get() as { v: string }).v
    expect(() => createSealer({ current: key, previous: null }).open(ctx('attacker', 'm1'), stolen)).toThrow()
  })
})
