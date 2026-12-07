import { beforeEach, describe, expect, it } from 'vitest'
import { parseCsv } from '@/lib/csv'
import { sampleLedgerCsv } from '@/data/sampleLedger'
import { checkRepeatUpload, forgetDemoRows, rememberUpload } from '@/ledger/uploadRegistry'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DEMO_LEDGER_FILE } from '@/data/demoLedgerEvidence'
import { isDemoLedgerFingerprint, rowFingerprint } from '../../server/uploads.ts'
import { setStorageScope } from '@/lib/storageScope'

const rows = (csv: string) => parseCsv(csv).records
const lines = sampleLedgerCsv.trim().split(/\r?\n/)
const header = lines[0]

describe('repeat-upload check in the browser (the only check a guest has)', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setStorageScope('guest')
  })

  it('a first upload is fine; the same file again, renamed or reordered, is a repeat', () => {
    const records = rows(sampleLedgerCsv)
    expect(checkRepeatUpload(records, null).repeat).toBe(false)
    rememberUpload(records, 'p1')
    const shuffled = rows([header, ...lines.slice(1).reverse()].join('\n'))
    expect(checkRepeatUpload(shuffled, null)).toMatchObject({ repeat: true, repeatedRows: records.length })
  })

  it('a trimmed piece of an uploaded file is a repeat', () => {
    rememberUpload(rows(sampleLedgerCsv), 'p1')
    expect(checkRepeatUpload(rows([header, ...lines.slice(1, 6)].join('\n')), null).repeat).toBe(true)
  })

  it('adding the same rows back into the audit they came from is not a repeat', () => {
    const records = rows(sampleLedgerCsv)
    rememberUpload(records, 'p1')
    expect(checkRepeatUpload(records, 'p1').repeat).toBe(false)
    expect(checkRepeatUpload(records, 'p2').repeat).toBe(true)
  })

  it('a different ledger is not a repeat, even if a couple of payments overlap', () => {
    rememberUpload(rows(sampleLedgerCsv), 'p1')
    const other = [header, 'New Vendor A,N-1,2026-01-01,2026-01-05,100,100,,,', 'New Vendor B,N-2,2026-01-01,2026-01-06,200,200,,,', 'New Vendor C,N-3,2026-01-02,2026-01-07,300,300,,,', lines[1]].join('\n')
    expect(checkRepeatUpload(rows(other), null)).toMatchObject({ repeat: false, repeatedRows: 1 })
  })

  describe('the fictional demo ledger', () => {
    const demo = rows(readFileSync(resolve(__dirname, '../../public', DEMO_LEDGER_FILE), 'utf8'))
    const registryKey = 'reclaim.u.guest.reclaim.upload-rows.v1'

    it('every row of the served demo file is recognised as demo, and nothing else is', () => {
      expect(demo).toHaveLength(31)
      expect(demo.every((r) => isDemoLedgerFingerprint(rowFingerprint(r)))).toBe(true)
      expect(rows(sampleLedgerCsv).some((r) => isDemoLedgerFingerprint(rowFingerprint(r)))).toBe(false)
    })

    it('is never remembered, so deleting a demo audit and trying the demo again is not a repeat', () => {
      rememberUpload(demo, 'demo1')
      expect(window.localStorage.getItem(registryKey)).toBeNull()
      expect(checkRepeatUpload(demo, null).repeat).toBe(false)
    })

    it('demo rows an older version remembered are ignored, and dropped by forgetDemoRows', () => {
      const real = rows(sampleLedgerCsv)
      rememberUpload(real, 'p1')
      const legacy = JSON.parse(window.localStorage.getItem(registryKey)!) as Record<string, string>
      for (const r of demo) legacy[rowFingerprint(r)] = 'old-demo'
      window.localStorage.setItem(registryKey, JSON.stringify(legacy))
      expect(checkRepeatUpload(demo, null).repeat).toBe(false)
      forgetDemoRows()
      const kept = Object.values(JSON.parse(window.localStorage.getItem(registryKey)!) as Record<string, string>)
      expect(kept).not.toContain('old-demo')
      expect(kept.length).toBeGreaterThan(0)
      // A real ledger is still a repeat.
      expect(checkRepeatUpload(real, null).repeat).toBe(true)
    })
  })
})
