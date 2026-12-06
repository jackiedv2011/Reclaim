import { describe, expect, it } from 'vitest'
import type { APRecord } from '@/types'
import { currencyIssues } from './currencyCheck'

// Q15 (docs/overnight/QA.md): one row read "1 row use …". Wording only: kinds, codes and rows are unchanged.
const row = (currency: string, rowIndex: number, amountPaid = 10) => ({ currency, amountPaid, rowIndex, source: { raw: { currency } } }) as unknown as APRecord

describe('currencyIssues wording', () => {
  it('agrees with one row', () => {
    const messages = currencyIssues([row('USD', 0), row('XYZ', 1), row('', 2), row('XAU', 3), row('USD', 4, 1.234)]).map((i) => i.message)
    expect(messages).toEqual(expect.arrayContaining([
      expect.stringMatching(/^1 row uses "XYZ"/),
      expect.stringMatching(/^1 row leaves the currency blank\. Its currency is shown as not known and it is not counted/),
      expect.stringMatching(/^1 row uses XAU\./),
      expect.stringMatching(/^1 row has more decimal places than USD/),
    ]))
  })

  it('agrees with several rows', () => {
    const messages = currencyIssues([row('XYZ', 0), row('XYZ', 1), row('', 2), row('', 3)]).map((i) => i.message)
    expect(messages).toEqual(expect.arrayContaining([
      expect.stringMatching(/^2 rows use "XYZ"/),
      expect.stringMatching(/^2 rows leave the currency blank\. Their currency is shown as not known and they are not counted/),
    ]))
  })
})
