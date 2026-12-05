import { afterEach, describe, expect, it } from 'vitest'
import { getSampleLedger } from '@/data/sampleLedger'
import { mergeImport, setCaseState, getCaseState } from '@/ledger/store'
import { confirmCase } from '@/ledger/caseState'
import { clearSampleSession, loadSampleSession, saveSampleSession } from '@/ledger/sampleSession'
import { clearStorageScope, setStorageScope } from '@/lib/storageScope'

const sample = () => mergeImport(null, { sourceLabel: 'Sample payment ledger', mode: 'sample', parsed: getSampleLedger() })

describe('sample session', () => {
  afterEach(() => {
    clearSampleSession()
    setStorageScope(null)
    window.sessionStorage.clear()
  })

  it('keeps the sample and the decisions made on it for this tab', () => {
    const env = sample()
    const finding = env.result.findings[0]
    const decided = setCaseState(env, finding.id, confirmCase(null))
    saveSampleSession(decided)

    const restored = loadSampleSession()
    expect(restored?.records.length).toBe(env.records.length)
    expect(restored && getCaseState(restored, finding.id).decision).toBe(getCaseState(decided, finding.id).decision)
    expect(restored?.records[0].paymentDate).toBeInstanceOf(Date)
  })

  it('never hands back anything but the sample', () => {
    const upload = mergeImport(null, { sourceLabel: 'own.csv', mode: 'upload', parsed: getSampleLedger() })
    saveSampleSession(upload)
    expect(loadSampleSession()).toBeNull()
  })

  it('belongs to one scope, and goes when that scope is cleared on log-out', () => {
    setStorageScope('guest')
    saveSampleSession(sample())
    expect(loadSampleSession()).not.toBeNull()

    setStorageScope('acct-1')
    expect(loadSampleSession()).toBeNull()

    setStorageScope('guest')
    clearStorageScope('guest')
    expect(loadSampleSession()).toBeNull()
  })
})
