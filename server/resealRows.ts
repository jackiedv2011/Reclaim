import type { DatabaseSync } from 'node:sqlite'
import { openSecret, sealSecret } from './crypto.ts'

type Keys = { current: Buffer; previous: Buffer | null } | null
type Row = { id: string; user_id: string | null; value: string }

/**
 * Every column sealed with `createSealer` (sealedJson.ts), with the context its store binds in.
 * Audits (projectStore.ts) and the server ledger (ledger.ts) re-seal themselves; these are the rest.
 */
export const SEALED_COLUMNS: ReadonlyArray<{ table: string; column: string; context: (row: Row) => string }> = [
  { table: 'documents', column: 'filename_sealed', context: (r) => `document:name:${r.user_id}:${r.id}` },
  { table: 'documents', column: 'content_sealed', context: (r) => `document:content:${r.user_id}:${r.id}` },
  { table: 'proposed_facts', column: 'body_sealed', context: (r) => `proposed_fact:${r.user_id}:${r.id}` },
  { table: 'inbound_messages', column: 'content_sealed', context: (r) => `inbound:${r.user_id}:${r.id}` },
  { table: 'action_proposals', column: 'payload_sealed', context: (r) => `proposal:${r.user_id}:${r.id}` },
]

const opens = (stored: string, key: Buffer, context: string) => {
  try { openSecret(stored, key, context); return true } catch { return false }
}

/**
 * At startup, once DATA_KEY is set: seals any row still stored as plain JSON (written before a key existed),
 * and, while DATA_KEY_PREVIOUS is set, re-seals rows still under the old key. Without this, removing the old
 * key after a rotation would leave documents, replies and proposals unreadable. Returns how many rows changed.
 */
export function resealRows(db: DatabaseSync, keys: Keys): number {
  if (!keys) return 0
  const exists = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?")
  let changed = 0
  let unreadable = 0
  db.exec('BEGIN')
  try {
    for (const { table, column, context } of SEALED_COLUMNS) {
      if (!exists.get(table)) continue
      const filter = keys.previous ? `${column} IS NOT NULL` : `${column} IS NOT NULL AND ${column} NOT LIKE 'v1.%'`
      const rows = db.prepare(`SELECT id, user_id, ${column} AS value FROM ${table} WHERE ${filter}`).all() as Row[]
      const update = db.prepare(`UPDATE ${table} SET ${column} = ? WHERE id = ?`)
      for (const row of rows) {
        const ctx = context(row)
        let plain: string
        if (!row.value.startsWith('v1.')) plain = row.value
        else if (opens(row.value, keys.current, ctx)) continue
        else if (keys.previous && opens(row.value, keys.previous, ctx)) plain = openSecret(row.value, keys.previous, ctx)
        else { unreadable++; continue }
        update.run(sealSecret(plain, keys.current, ctx), row.id)
        changed++
      }
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
  if (unreadable) console.warn(`  ${unreadable} sealed rows open under neither DATA_KEY nor DATA_KEY_PREVIOUS; they were left as they are`)
  return changed
}
