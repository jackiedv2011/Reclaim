import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readLists } from '../../scripts/iso4217/generate.ts'
import { ISO4217_ACTIVE, ISO4217_HISTORIC, ISO4217_SOURCE } from './iso4217.generated.ts'

const dir = join(process.cwd(), 'scripts', 'iso4217')
const one = readFileSync(join(dir, 'list-one.xml'), 'utf8')
const three = readFileSync(join(dir, 'list-three.xml'), 'utf8')
const sha = (s: string) => createHash('sha256').update(s).digest('hex')

describe('ISO 4217 table is generated from the pinned SIX lists', () => {
  it('matches the pinned files byte for byte', () => {
    expect(sha(one)).toBe(ISO4217_SOURCE.listOneSha256)
    expect(sha(three)).toBe(ISO4217_SOURCE.listThreeSha256)
  })

  it('holds every code from the lists, with the official minor units', () => {
    const lists = readLists(one, three)
    expect(Object.keys(ISO4217_ACTIVE)).toHaveLength(lists.active.length)
    expect(Object.keys(ISO4217_HISTORIC)).toHaveLength(lists.historic.length)
    for (const a of lists.active) expect(ISO4217_ACTIVE[a.code]?.[2], a.code).toBe(a.minorUnits)
  })

  it('records the minor units a pilot depends on', () => {
    const units = (c: string) => ISO4217_ACTIVE[c]?.[2]
    expect([units('USD'), units('CAD'), units('EUR'), units('GBP')]).toEqual([2, 2, 2, 2])
    expect([units('JPY'), units('KRW'), units('CLP'), units('ISK')]).toEqual([0, 0, 0, 0])
    expect([units('KWD'), units('BHD'), units('OMR'), units('JOD'), units('TND'), units('LYD'), units('IQD')]).toEqual([3, 3, 3, 3, 3, 3, 3])
    expect([units('CLF'), units('UYW')]).toEqual([4, 4])
  })

  it('classifies codes that are not cash currencies', () => {
    const kind = (c: string) => ISO4217_ACTIVE[c]?.[3]
    expect(kind('XAU')).toBe('metal')
    expect(kind('XTS')).toBe('testing')
    expect(kind('XXX')).toBe('no_currency')
    expect(kind('XDR')).toBe('accounting_unit')
    expect(kind('XBA')).toBe('accounting_unit')
    expect(kind('CLF')).toBe('fund')
    expect(kind('USN')).toBe('fund')
    expect(kind('USD')).toBe('currency')
  })

  it('keeps withdrawn codes only when no country still uses them', () => {
    expect(ISO4217_HISTORIC.DEM).toBeDefined()
    expect(ISO4217_HISTORIC.HRK?.[1]).toBe('2023-01')
    expect(ISO4217_HISTORIC.USD).toBeUndefined()
    expect(ISO4217_HISTORIC.EUR).toBeUndefined()
  })
})
