import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

/** `RCLMBK1` + newline, then a 12-byte IV, the ciphertext, and the 16-byte GCM tag. */
const MAGIC = Buffer.from('RCLMBK1\n', 'utf8')

/** Backups get their own key, derived from DATA_KEY, so a backup is never sealed under the same key as a row inside it. */
export function backupKey(dataKey: Buffer): Buffer {
  return Buffer.from(hkdfSync('sha256', dataKey, Buffer.alloc(0), 'reclaim-backup-v1', 32))
}

function integrityCheck(file: string): void {
  const copy = new DatabaseSync(file, { readOnly: true })
  try {
    const result = copy.prepare('PRAGMA integrity_check').get() as { integrity_check: string }
    if (result.integrity_check !== 'ok') throw new Error(`Backup ${file} failed its integrity check: ${result.integrity_check}`)
  } finally {
    copy.close()
  }
}

/**
 * A consistent copy of the SQLite file, safe to take while the server is
 * running: `VACUUM INTO` reads one snapshot of the database (WAL included)
 * and writes it to a new, compacted file. The copy is then opened and
 * integrity-checked. Restoring encrypted audits also requires the matching
 * DATA_KEY; SQLite integrity alone cannot confirm that the key is retained.
 *
 *   node server/backup.ts                  # DATABASE_PATH → <its folder>/backups/
 *   node server/backup.ts /mnt/offsite     # or into a folder you name
 *
 * The file holds every account and audit. With DATA_KEY set (always, in
 * production) the whole copy is encrypted under a key derived from it and
 * written as `.sqlite.enc`; restore with `--restore`. Keep backups off the
 * server and apart from the key; see docs/deploy.md.
 *
 *   node server/backup.ts --restore <backup.sqlite.enc> <restored.sqlite>
 */
export function backupDatabase(databasePath: string, outDir: string, now = new Date(), dataKey: Buffer | null = null): { file: string; bytes: number } {
  const source = resolve(databasePath)
  // Opening a missing path would create an empty database and "back it up".
  if (!existsSync(source)) throw new Error(`No database at ${source}. Check DATABASE_PATH.`)
  // A backup is the whole database: only this user may read the folder or the file.
  mkdirSync(outDir, { recursive: true, mode: 0o700 })
  const plainFile = join(resolve(outDir), `reclaim-${now.toISOString().replace(/[:.]/g, '-')}.sqlite`)
  const file = dataKey ? `${plainFile}.enc` : plainFile
  if (existsSync(file) || existsSync(plainFile)) throw new Error(`${file} already exists.`)

  const db = new DatabaseSync(source, { timeout: 10_000 })
  try {
    db.prepare('VACUUM INTO ?').run(plainFile)
  } finally {
    db.close()
  }

  chmodSync(plainFile, 0o600)
  try {
    integrityCheck(plainFile)
    if (!dataKey) return { file, bytes: statSync(file).size }
    // The whole file is encrypted, account details included: a leaked backup without the key is noise.
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', backupKey(dataKey), iv)
    cipher.setAAD(MAGIC)
    const body = Buffer.concat([cipher.update(readFileSync(plainFile)), cipher.final()])
    writeFileSync(file, Buffer.concat([MAGIC, iv, body, cipher.getAuthTag()]), { mode: 0o600, flag: 'wx' })
    return { file, bytes: statSync(file).size }
  } finally {
    if (dataKey) rmSync(plainFile, { force: true })
  }
}

/** Decrypts a `.sqlite.enc` backup into `outFile`, trying each key in turn (the current DATA_KEY, then the previous one). */
export function restoreBackup(encFile: string, outFile: string, dataKeys: Buffer[]): { file: string; bytes: number } {
  const raw = readFileSync(encFile)
  if (!raw.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error(`${encFile} is not an encrypted Reclaim backup.`)
  if (existsSync(outFile)) throw new Error(`${outFile} already exists.`)
  const iv = raw.subarray(MAGIC.length, MAGIC.length + 12)
  const tag = raw.subarray(raw.length - 16)
  const body = raw.subarray(MAGIC.length + 12, raw.length - 16)
  for (const key of dataKeys) {
    try {
      const decipher = createDecipheriv('aes-256-gcm', backupKey(key), iv)
      decipher.setAAD(MAGIC)
      decipher.setAuthTag(tag)
      const plain = Buffer.concat([decipher.update(body), decipher.final()])
      writeFileSync(outFile, plain, { mode: 0o600, flag: 'wx' })
      integrityCheck(outFile)
      return { file: outFile, bytes: plain.length }
    } catch (err) {
      if (existsSync(outFile)) { rmSync(outFile, { force: true }); throw err }
    }
  }
  throw new Error('No key opens this backup. Set DATA_KEY (or DATA_KEY_PREVIOUS) to the key that was current when it was taken.')
}

function keysFromEnv(): Buffer[] {
  return ['DATA_KEY', 'DATA_KEY_PREVIOUS'].flatMap((name) => {
    const value = process.env[name]?.trim()
    if (!value) return []
    const key = Buffer.from(value, 'base64')
    if (key.length !== 32) throw new Error(`${name} must be 32 random bytes, base64-encoded.`)
    return [key]
  })
}

if (import.meta.main) {
  try {
    const keys = keysFromEnv()
    if (process.argv[2] === '--restore') {
      const [, , , encFile, outFile] = process.argv
      if (!encFile || !outFile) throw new Error('Usage: node server/backup.ts --restore <backup.sqlite.enc> <restored.sqlite>')
      const { file, bytes } = restoreBackup(encFile, outFile, keys)
      console.log(`restored: ${file} (${(bytes / 1024).toFixed(0)} KB, integrity ok)`)
    } else {
      const databasePath = process.env.DATABASE_PATH ?? './data/reclaim.sqlite'
      const outDir = process.argv[2] ?? process.env.BACKUP_DIR ?? join(dirname(resolve(databasePath)), 'backups')
      if (!keys.length && process.env.NODE_ENV === 'production') throw new Error('DATA_KEY is not set: refusing to write an unencrypted backup.')
      const { file, bytes } = backupDatabase(databasePath, outDir, new Date(), keys[0] ?? null)
      console.log(`backup written: ${file} (${(bytes / 1024).toFixed(0)} KB, ${keys.length ? 'encrypted, ' : ''}integrity ok)`)
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : err)
    process.exit(1)
  }
}
