import type { ReactNode } from 'react'
import type { CaseState } from '@/ledger/caseState'
import { caseStatus, type CaseStatus } from '@/recovery/status'

/** A case's status as a tinted chip, coloured by who holds the ball. */
export function StatusChip({ state, status, internal = false, now, size, icon }: { state?: CaseState; status?: CaseStatus; internal?: boolean; now?: number; size?: 'lg'; icon?: ReactNode }) {
  const s = status ?? caseStatus(state, now, internal)
  return (
    <span className="wk-status" data-status-tone={s.tone} data-size={size}>
      {icon}{s.label}
    </span>
  )
}
