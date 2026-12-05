import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LiveWorkspace } from '@/v4/LiveWorkspace'
import { AccountSettings } from '@/v4/screens/live/AccountSettings'
import { Audits as V4Audits } from '@/v4/screens/live/Audits'
import { Reports as V4Reports } from '@/v4/screens/live/Reports'
import { Plans as V4Plans } from '@/v4/screens/live/Plans'
import type { Status as V4Status } from '@/v4/data/sample'
import { PreferencesProvider } from '@/workspace/preferences'
import { PLAN_LABEL } from '@/lib/plans'
import { isClaim } from '@/lib/claims'
import { checkRepeatUpload, forgetUpload, rememberUpload } from '@/ledger/uploadRegistry'
import { AUDIT_TOO_LARGE, MAX_AUDIT_BYTES, MAX_AUDIT_ROWS, repeatMessage } from '../server/uploads.ts'
import { SyncNotice } from '@/components/audit/SyncNotice'
import { useTheme } from '@/workspace/theme'
import { CheckCircle2, Plus } from 'lucide-react'
import { ImportDialog, type ImportIntent } from '@/components/audit/ImportDialog'
import { ClearLedgerDialog } from '@/components/audit/ClearLedgerDialog'
import { LegacyImportDialog } from '@/components/audit/LegacyImportDialog'
import { deferLegacyProjects, discardLegacyProjects, importLegacyProjects, legacyProjectsPresent, type LegacySummary } from '@/ledger/legacyMigration'
import { WorkspaceShell } from '@/workspace/WorkspaceShell'
import { Launch } from '@/workspace/views/Launch'
import { Onboarding, type OnboardingNext } from '@/onboarding/Onboarding'
import { emptyProfile, type OnboardingProfile } from '../server/onboarding.ts'
import { Plans } from '@/workspace/views/Plans'
import { SettingsView } from '@/workspace/views/Settings'
import { CaseDetail } from '@/workspace/views/CaseDetail'
import { useAuditRoute, loadPersistedContext, type RouteMode } from '@/audit/useAuditRoute'
import { clearSampleSession, loadSampleSession, saveSampleSession } from '@/ledger/sampleSession'
import {
  loadEnvironment,
  mergeImport,
  removeImport,
  inspectImport,
  setCaseState,
  getCaseState,
  recordEvidence,
  acknowledgeNewFindings,
  serializeEnvironment,
  type LedgerEnvironment,
  type MergeImportInput,
} from '@/ledger/store'
import {
  createProject,
  deleteProject,
  findingBefore,
  getActiveProjectId,
  hasMemoryOnlyProjects,
  latestProject,
  listProjects,
  loadProject,
  migrateLegacyLedger,
  saveProject,
  toStorable,
  type LedgerProject,
  type LedgerProjectSummary,
} from '@/ledger/projects'
import {
  confirmCase,
  markExpected,
  markNeedsInfo,
  markRecoveryRequested,
  recordRecoveryOutcome,
  reopenDecision,
  reopenOutcome,
  updateCaseReason,
  updateRecoveryPackage,
  withHistory,
  type CaseState,
  type DecisionValue,
  type DismissalTag,
  type RecoveryMethod,
  type RecoveryVerification,
  type VendorUpdate,
} from '@/ledger/caseState'
import { approveRecovery, beginNewRequestReview, closeWithoutRecovery, recordHistoricalSettlement, recordVendorUpdate, reconcileRecovery, recordEmailSent, recordFollowUpSent, reopenRemainingBalance, setFollowUpAfterDays, setContactHold, setNextFollowUp, startRecoveryRequest, verifyRecovery, reverseSettlement, type ReversalInput } from '@/recovery/model'
import { activeReturned, verifiedReturned } from '@/recovery/financials'
import type { GmailSendReceipt } from '@/lib/gmailApi'
import { assertRecoveryEligible, evaluateEligibility, type RecoveryEvidence } from '@/recovery/eligibility'
import { useEntitlements, useOptionalAuth } from '@/lib/auth/AuthContext'
import { Locked } from '@/components/plan/Locked'
import { UpgradeDialog } from '@/components/plan/UpgradeDialog'
import { visibleFindingIds } from '@/workspace/planGates'
import { projectSync } from '@/ledger/projectSync'
import type { SenderProfile } from '@/lib/senderProfile'
import type { RequestPackage } from '@/workspace/views/RecoveryPanels'
import { findCaseView } from '@/ledger/views'
import { getRecoverySampleEvidence, getRecoverySampleLedger, getSampleLedger } from '@/data/sampleLedger'
import type { ImportInput, QuickBooksImportContext } from '@/components/audit/ImportPanel'
import { describeQuickBooksSync, lastQuickBooksPull, mergeQuickBooksSync, planQuickBooksSync } from '@/ledger/quickbooksSync'
import { QuickBooksSyncStatus } from '@/components/audit/QuickBooksSource'
import { useQuickBooksAutoSync } from '@/components/audit/useQuickBooksAutoSync'
import { linkQuickBooksAudit } from '@/lib/quickbooksApi'

const TITLES: Record<RouteMode, string> = {
  dashboard: 'Overview',
  audits: 'Audits',
  findings: 'Findings',
  recoveries: 'Recoveries',
  reports: 'Reports',
  plans: 'Plans',
  settings: 'Settings',
}

function sampleImportInput(): MergeImportInput {
  return { sourceLabel: 'Sample payment ledger', mode: 'sample', parsed: getSampleLedger() }
}

/** V4's Dismiss reasons (v4/data/sample.ts dismissReasons) as the live dismissal tags. */
const V4_DISMISSAL_TAG: Record<string, DismissalTag> = {
  'Not a match': 'not_a_match',
  'Intentional (split payment, deposit…)': 'intentional',
  'Known vendor exception': 'known_vendor_exception',
  'Reclaim got this wrong': 'detection_error',
}

export function AuditApp() {
  const { route, navigate } = useAuditRoute()
  const auth = useOptionalAuth()
  const entitlements = useEntitlements()
  // Lives here, not in Settings, so a `system` choice follows the OS on every screen.
  const { choice: themeChoice, resolved: resolvedTheme, choose: chooseTheme } = useTheme()
  const [limitDialog, setLimitDialog] = useState(false)
  const [onboardingRequested, setOnboardingRequested] = useState(false)
  const account = auth?.user && !auth.user.isGuest ? auth.user : null
  // Someone who arrived with a deliberate entry (`?entry=upload`, `?entry=sample`, `?sample=1`)
  // came to do that first. Kept for the whole visit, since running it clears the entry from the route.
  const [arrivedForAudit] = useState(() => route.entry !== null || ['1', 'recovery'].includes(new URLSearchParams(window.location.search).get('sample') ?? ''))
  const actor = account ? account.name || account.email : null
  const teamWorkspace = account?.workspace ?? null
  const approvalRole = useMemo(() => ({
    canApprove: teamWorkspace ? teamWorkspace.can.approve : true,
    secondApprover: teamWorkspace?.secondApprover ?? false,
    userId: account?.id ?? null,
    team: (teamWorkspace?.memberCount ?? 1) > 1,
  }), [teamWorkspace, account?.id])
  const sender = useMemo<SenderProfile>(
    () => ({ businessName: account?.onboardingProfile?.businessName || account?.company || '', senderName: account?.name ?? '', senderEmail: account?.email ?? '' }),
    [account]
  )
  // The sample this tab was in before a reload, unless the address asks for a saved audit.
  const [restoredSample] = useState(() => (route.projectId ? null : loadSampleSession()))
  const [project, setProject] = useState<LedgerProject | null>(() => {
    migrateLegacyLedger(loadEnvironment)
    if (restoredSample) return null
    const projectId = route.projectId ?? getActiveProjectId()
    return projectId ? loadProject(projectId) : null
  })
  const [projects, setProjects] = useState<LedgerProjectSummary[]>(() => listProjects())
  const [environment, setEnvironment] = useState<LedgerEnvironment | null>(() => restoredSample ?? project?.environment ?? null)
  // First run: the account (or guest tab) has not been through onboarding and has nothing to look at
  // yet, so its last step (upload or try the sample) is the way in. Someone who arrived for an audit,
  // or already has one or the sample open, is never stopped by it: the questions are in Settings, and
  // a request to a vendor still signs off properly without them.
  const onboardingOpen =
    onboardingRequested ||
    (auth !== null && auth.status === 'ready' && auth.user !== null && !auth.user.onboardingSeenAt && !arrivedForAudit && !environment && projects.length === 0)
  const [running, setRunning] = useState(false)
  const [entryError, setEntryError] = useState<string | null>(null)
  // `?entry=upload` (and /scanner, which rewrites to it) is a deliberate
  // "I have a file" entry, so the import surface opens with the screen rather
  // than hiding behind the secondary button.
  const [importDialogOpen, setImportDialogOpen] = useState(() => route.entry === 'upload')
  const [importIntent, setImportIntent] = useState<ImportIntent>('new')
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  /** What the last QuickBooks import did ("12 new payments, 1 changed, 30 already in this audit"). */
  const [importNotice, setImportNotice] = useState<string | null>(null)
  const [sampleSession, setSampleSession] = useState(restoredSample !== null)
  const [legacy, setLegacy] = useState<LegacySummary | null>(() => legacyProjectsPresent())
  const [syncState, setSyncState] = useState(() => ({ pending: projectSync.pending, issues: projectSync.issues }))

  const environmentRef = useRef(environment)
  const projectRef = useRef(project)
  const runActiveRef = useRef(false)
  /** Set once the QuickBooks auto-sync hook exists (it is declared after runImport). */
  const quickBooksRecheck = useRef<(() => void) | null>(null)
  environmentRef.current = environment
  projectRef.current = project
  const caseOriginRef = useRef<{ mode: RouteMode; y: number }>({ mode: route.mode, y: 0 })

  const refreshProjects = useCallback(() => setProjects(listProjects()), [])

  /** Another tab may have saved this audit since it was read here; build on that copy, so neither tab's decision is lost. */
  const catchUp = useCallback(() => {
    const current = projectRef.current
    if (!current) return
    const latest = latestProject(current)
    if (latest === current) return
    projectRef.current = latest
    environmentRef.current = latest.environment
    setProject(latest)
    setEnvironment(latest.environment)
  }, [])

  useEffect(() => {
    const refreshSyncState = () => setSyncState({ pending: projectSync.pending, issues: projectSync.issues })
    const stop = projectSync.onPending(refreshSyncState)
    refreshSyncState()
    const synced = (event: Event) => {
      const id = (event as CustomEvent<{ id: string }>).detail.id
      refreshProjects()
      refreshSyncState()
      if (id !== projectRef.current?.id) return
      const saved = loadProject(id)
      if (!saved) return
      projectRef.current = saved
      environmentRef.current = saved.environment
      setProject(saved)
      setEnvironment(saved.environment)
    }
    window.addEventListener('reclaim:project-synced', synced)
    return () => { stop(); window.removeEventListener('reclaim:project-synced', synced) }
  }, [refreshProjects])

  const downloadLocalCopy = (projectId: string) => {
    const current = (projectId && loadProject(projectId)) || projectRef.current
    if (!current) return
    const url = URL.createObjectURL(new Blob([JSON.stringify(toStorable(current), null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${current.id}-unsynced.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const openImport = useCallback(
    (intent: ImportIntent) => {
      // Starting a new audit counts against the plan; adding records to an open one does not.
      if (intent === 'new' && account && !entitlements.canStartAudit) {
        setLimitDialog(true)
        return
      }
      setImportIntent(intent)
      setImportDialogOpen(true)
    },
    [account, entitlements.canStartAudit]
  )

  const runImport = useCallback(
    async (input: MergeImportInput, options: { replaceEnvironment?: boolean; persist?: boolean; targetProjectId?: string } = {}) => {
      if (runActiveRef.current) return
      runActiveRef.current = true
      setEntryError(null)
      setImportDialogOpen(false)
      setRunning(true)
      // Yield one tick so the running label actually paints before the
      // (synchronous) merge/detection work runs — honest for large files,
      // imperceptible for small ones. A macrotask yield (not requestAnimationFrame)
      // since rAF doesn't fire reliably in a backgrounded or non-compositing tab.
      await new Promise((resolve) => setTimeout(resolve, 0))
      try {
        // A QuickBooks company already in another audit is synced into that audit, not started again.
        if (options.targetProjectId && options.targetProjectId !== projectRef.current?.id) {
          const target = loadProject(options.targetProjectId)
          if (target) {
            projectRef.current = target
            environmentRef.current = target.environment
          }
        }
        if (!options.replaceEnvironment) catchUp()
        const base = options.replaceEnvironment ? null : environmentRef.current
        let next: LedgerEnvironment
        if (input.quickbooks) {
          // QuickBooks names every payment, so a repeat import is a sync: no duplicate-file refusal.
          const synced = mergeQuickBooksSync(base, { ...input, quickbooks: input.quickbooks })
          next = synced.env
          setImportNotice(`QuickBooks import: ${describeQuickBooksSync(synced.summary)}.`)
          if (base && next === base) {
            const current = projectRef.current
            if (current) {
              setProject(current)
              navigate({ projectId: current.id, mode: 'dashboard', caseId: null, draft: false, entry: null }, { replace: true })
            }
            setEnvironment(base)
            return
          }
        } else {
          const inspection = inspectImport(base, input)
          if (inspection.duplicateFile) {
            setEntryError('This exact file is already in this audit, so no records were added. To read it differently, remove it first under Audits, then upload it again.')
            setImportDialogOpen(true)
            return
          }
          next = mergeImport(base, input)
          // Said where it is seen: a payment left out as a repeat should never be left out quietly.
          const repeats = inspection.rowResults.filter((row) => row.status === 'exact_duplicate' || row.status === 'possible_overlap').length
          setImportNotice(repeats > 0 ? `${repeats} ${repeats === 1 ? 'row was' : 'rows were'} already in this audit and not added again. Each is listed under Audits.` : null)
        }
        // Said before anything is saved: an audit the account would refuse would otherwise sit in this browser only.
        if (options.persist !== false && next.records.length > 5_000 && serializeEnvironment(next).length > MAX_AUDIT_BYTES - 64 * 1024) {
          setEntryError(AUDIT_TOO_LARGE)
          setImportDialogOpen(true)
          return
        }
        if (options.persist !== false) {
          const current = projectRef.current
          const latestImport = next.imports.at(-1)
          const saved = current && !options.replaceEnvironment
            ? saveProject({ ...current, environment: next, sourceLabel: latestImport?.sourceLabel ?? current.sourceLabel })
            : createProject({
                name: input.sourceLabel.replace(/\.[^.]+$/, '') || 'Ledger review',
                sourceLabel: input.sourceLabel,
                mode: input.mode,
                environment: next,
              })
          projectRef.current = saved
          setProject(saved)
          if (input.mode === 'upload') rememberUpload(input.parsed.records, saved.id)
          // This audit is now the one signing in keeps current with that QuickBooks company.
          // The server links only audits it already holds, so the save goes first.
          if (input.quickbooks && account) void projectSync.flush().then(() => linkQuickBooksAudit(saved.id)).then(() => quickBooksRecheck.current?.())
          refreshProjects()
          // A new audit counts against the plan once the server has it.
          if (!current || options.replaceEnvironment) void projectSync.flush().then(() => auth?.refreshEntitlements())
          navigate({ projectId: saved.id, mode: 'dashboard', caseId: null, draft: false, entry: null }, { replace: true })
        } else {
          projectRef.current = null
          setProject(null)
          navigate({ projectId: null, mode: 'dashboard', caseId: null, draft: false, entry: null }, { replace: true })
        }
        environmentRef.current = next
        setEnvironment(next)
        setSampleSession(options.persist === false)
      } catch (err) {
        console.error('Reclaim: import failed', err)
        setEntryError('Something went wrong processing that file. No audit results were saved.')
      } finally {
        runActiveRef.current = false
        setRunning(false)
      }
    },
    [navigate, refreshProjects, auth, account, catchUp]
  )

  const handleRemoveImport = useCallback(
    (batchId: string) => {
      catchUp()
      const env = environmentRef.current
      const current = projectRef.current
      const batch = env?.imports.find((b) => b.id === batchId)
      if (!env || !current || !batch) return
      const next = removeImport(env, batchId)
      const saved = saveProject({ ...current, environment: next, sourceLabel: next.imports.at(-1)?.sourceLabel ?? current.sourceLabel })
      projectRef.current = saved
      environmentRef.current = next
      setProject(saved)
      setEnvironment(next)
      refreshProjects()
      setImportNotice(`Removed “${batch.sourceLabel}”: ${env.records.length - next.records.length} of its payments are out of this audit.`)
    },
    [catchUp, refreshProjects]
  )

  const runSampleAudit = useCallback(() => {
    void runImport(sampleImportInput(), { replaceEnvironment: true, persist: false })
  }, [runImport])

  const completeOnboarding = useCallback(
    async (profile: OnboardingProfile, next: OnboardingNext) => {
      await auth?.saveOnboarding(profile)
      setOnboardingRequested(false)
      if (next === 'upload') openImport('new')
      else if (next === 'sample') runSampleAudit()
    },
    [auth, openImport, runSampleAudit]
  )

  // One-time bootstrap: honor a first-time `?sample=1` CTA from the landing
  // page, and restore the last working context on a bare reload (no query
  // string at all) so returning to /audit picks up exactly where it left off.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('sample') === 'recovery') {
      void runImport({ sourceLabel: 'Sample recovery exercise', mode: 'sample', parsed: getRecoverySampleLedger() }, { replaceEnvironment: true, persist: false })
      return
    }
    if (!environmentRef.current) {
      // "Run a free audit" on the site links to `?entry=sample`. A visitor without an account
      // came to see the sample, so it runs straight away rather than waiting on a second click.
      if (params.get('sample') === '1' || (params.get('entry') === 'sample' && !account)) {
        void runImport(sampleImportInput(), { replaceEnvironment: true, persist: false })
      }
      return
    }
    if (window.location.search === '') {
      const persisted = loadPersistedContext()
      if (persisted && (persisted.mode !== 'dashboard' || persisted.caseId)) {
        navigate(persisted, { replace: true })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Arriving at (or being sent to) the upload entry re-opens it, including the
  // hand-off after deleting an audit, which leaves the workspace with nothing
  // to show.
  useEffect(() => {
    if (route.entry === 'upload') openImport('new')
  }, [route.entry, openImport])

  useEffect(() => {
    if (!route.projectId || route.projectId === projectRef.current?.id) return
    const selected = loadProject(route.projectId)
    if (!selected) {
      navigate({ projectId: projectRef.current?.id ?? null, caseId: null, draft: false }, { replace: true })
      return
    }
    projectRef.current = selected
    environmentRef.current = selected.environment
    setProject(selected)
    setEnvironment(selected.environment)
    setSampleSession(false)
  }, [navigate, route.projectId])

  // Viewing the findings list counts as having seen what's new since the last import.
  useEffect(() => {
    if (route.mode === 'findings' && environment && environment.newFindingIds.length > 0) {
      const next = acknowledgeNewFindings(environment)
      const currentProject = projectRef.current
      if (currentProject) {
        // This browser's own note, never sent: a save here would overtake a decision still on its way.
        const saved = saveProject({ ...currentProject, environment: next }, { localOnly: true })
        projectRef.current = saved
        setProject(saved)
      }
      environmentRef.current = next
      setEnvironment(next)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.mode, environment])

  const activeCase = useMemo(
    () => (environment && route.caseId ? findCaseView(environment, route.caseId) : null),
    [environment, route.caseId]
  )

  // The dashboard routes by hash now (v4/store.ts). Older links say ?case= or ?mode=; open the same page there.
  useEffect(() => {
    if (!environment) return
    const page = route.caseId ? `case/${route.caseId}` : route.mode === 'dashboard' ? null : route.mode
    if (route.caseId || route.mode !== 'dashboard') navigate({ mode: 'dashboard', caseId: null, draft: false })
    if (page && !window.location.hash) window.location.hash = `#/${page}`
  }, [environment, route.caseId, route.mode, navigate])
  // Drop a stale/unknown case id from the URL instead of dead-ending the user.
  useEffect(() => {
    if (environment && route.caseId && !activeCase) {
      navigate({ caseId: null, draft: false }, { replace: true })
    }
  }, [environment, route.caseId, activeCase, navigate])

  // Restore the exact list position when a case folds back into its origin.
  useEffect(() => {
    if (route.caseId || route.mode !== caseOriginRef.current.mode) return
    const targetY = caseOriginRef.current.y
    const timeout = window.setTimeout(() => {
      try {
        window.scrollTo({ top: targetY, left: 0, behavior: 'instant' })
      } catch {
        // scrollTo is unavailable in some test environments — non-fatal
      }
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [route.caseId, route.mode])

  const persistCaseState = useCallback(
    (findingId: string, update: (current: ReturnType<typeof getCaseState>) => ReturnType<typeof getCaseState>, command?: { type: string; input: unknown }) => {
      catchUp()
      const env = environmentRef.current
      if (!env) return
      const current = getCaseState(env, findingId)
      const internal = env.result.findings.find((finding) => finding.id === findingId)?.class !== 'recoverable'
      const next = setCaseState(env, findingId, withHistory(current, update(current), actor, internal))
      const currentProject = projectRef.current
      if (currentProject) {
        const saved = saveProject({ ...currentProject, environment: next }, { sync: !account || !command })
        projectRef.current = saved
        setProject(saved)
        refreshProjects()
        if (account && command) projectSync.command(saved.id, findingId, command.type, command.input, findingBefore(env, findingId))
      }
      environmentRef.current = next
      setEnvironment(next)
    },
    [refreshProjects, actor, account, catchUp]
  )


  const handleDecide = useCallback(
    (findingId: string, value: DecisionValue, reason: string | null, dismissalTag: DismissalTag | null = null) => {
      persistCaseState(findingId, (current) => {
        const decided = current.decision === value
          ? updateCaseReason(current, reason)
          : value === 'confirmed'
            ? confirmCase(reason)
            : value === 'needs_info'
              ? markNeedsInfo(reason)
              : markExpected(reason, dismissalTag)
        return (current.activeRequestGeneration ?? 1) > 1
          ? { ...decided, activeRequestGeneration: current.activeRequestGeneration, archivedRequests: current.archivedRequests, recoverySettlements: current.recoverySettlements, recoveredAmount: verifiedReturned(current), legacyRecoveredAmount: current.legacyRecoveredAmount, requiresRevalidation: current.requiresRevalidation, history: current.history }
          : decided
      },
        { type: 'decision', input: { decision: value, reason, dismissalTag } }
      )
    },
    [persistCaseState]
  )

  // Vendor-facing steps on a recovery candidate re-check the evidence gate here,
  // so a stale screen can never approve or send an ineligible request.
  const recoveryBlocked = useCallback((findingId: string, requestedAmount: number) => {
    const findings = environmentRef.current?.result.findings ?? []
    const finding = findings.find((row) => row.id === findingId)
    if (!finding || finding.class !== 'recoverable') return false
    try {
      assertRecoveryEligible(finding, findings, requestedAmount)
      const current = environmentRef.current ? getCaseState(environmentRef.current, findingId) : null
      if (current) {
        const previousReturn = verifiedReturned(current) - activeReturned(current)
        const potentialMinor = evaluateEligibility(finding, finding.evidence, findings).potentialAmountMinor ?? 0
        if (Math.round(requestedAmount * 100) > potentialMinor - Math.round(previousReturn * 100)) return true
      }
      return false
    } catch {
      return true
    }
  }, [])

  const handleBeginNewRequestReview = useCallback((findingId: string) => {
    persistCaseState(findingId, (current) => beginNewRequestReview(current), { type: 'begin_new_request_review', input: { acknowledged: true } })
  }, [persistCaseState])

  const handleHistoricalSettlement = useCallback((findingId: string, generation: number, proof: RecoveryVerification) => {
    persistCaseState(findingId, (current) => {
      const finding = environmentRef.current?.result.findings.find((row) => row.id === findingId)
      const findings = environmentRef.current?.result.findings ?? []
      const potentialMinor = finding ? evaluateEligibility(finding, finding.evidence, findings).potentialAmountMinor : null
      return recordHistoricalSettlement(current, generation, proof, potentialMinor == null ? 0 : potentialMinor / 100)
    }, { type: 'historical_settlement', input: { ...proof, generation } })
  }, [persistCaseState])

  const handleSaveEvidence = useCallback((findingId: string, evidence: RecoveryEvidence) => {
    catchUp()
    const env = environmentRef.current
    if (!env) return
    const next = recordEvidence(env, findingId, evidence)
    const currentProject = projectRef.current
    if (currentProject) {
      const saved = saveProject({ ...currentProject, environment: next }, { sync: !account })
      projectRef.current = saved
      setProject(saved)
      refreshProjects()
      if (account) projectSync.command(saved.id, findingId, 'evidence', evidence, findingBefore(env, findingId))
    }
    environmentRef.current = next
    setEnvironment(next)
  }, [refreshProjects, account, catchUp])

  const handleMarkRequested = useCallback(
    (findingId: string, pkg: RequestPackage) => {
      if (recoveryBlocked(findingId, pkg.requestedAmount)) return
      persistCaseState(findingId, (current) => {
        const finding = environmentRef.current?.result.findings.find((row) => row.id === findingId)
        if (finding?.class !== 'recoverable') return markRecoveryRequested(updateRecoveryPackage(current, { subject: pkg.subject, body: pkg.body, requestedResolution: pkg.method }), finding ? Math.min(pkg.requestedAmount, finding.dollarImpact) : pkg.requestedAmount)
        if (current.recoverySubject !== pkg.subject || current.recoveryDraft !== pkg.body || current.requestedAmount !== pkg.requestedAmount || current.requestedResolution !== pkg.method || (current.recoveryRecipientEmail ?? '') !== pkg.recipientEmail || (current.recoveryEvidenceAttachment ?? null) !== (pkg.evidenceAttachment ?? null) || !pkg.recipientConfirmed) return current
        const requested = startRecoveryRequest(current, pkg.requestedAmount, Date.now(), finding?.dollarImpact)
        return sampleSession ? { ...requested, recoverySimulated: true } : requested
      }, { type: 'request', input: pkg })
    },
    [persistCaseState, recoveryBlocked, sampleSession]
  )

  // Who approves, as the server records it (the signed-in email); a guest's approvals carry no name.
  const approverLabel = account?.email ?? null
  const approvedBy = useCallback((state: CaseState): CaseState => ({ ...state, approvedBy: approverLabel, approvalRequest: null, approvalReturned: null }), [approverLabel])

  const handleApproveRecovery = useCallback((findingId: string, pkg: RequestPackage, knownBeforeReclaim: boolean, knownBeforeNote: string | null) => {
    if (recoveryBlocked(findingId, pkg.requestedAmount)) return
    persistCaseState(findingId, (current) => approvedBy(approveRecovery(updateRecoveryPackage(current, { ...pkg, requestedResolution: pkg.method }), { knownBeforeReclaim, knownBeforeNote })), { type: 'approve', input: { package: pkg, knownBeforeReclaim, knownBeforeNote } })
  }, [persistCaseState, recoveryBlocked, approvedBy])

  // Shared workspaces: a request prepared for someone who can approve it. The server stamps who and when.
  const handleSubmitForApproval = useCallback((findingId: string, pkg: RequestPackage, knownBeforeReclaim: boolean, knownBeforeNote: string | null) => {
    if (recoveryBlocked(findingId, pkg.requestedAmount) || !account) return
    const note = knownBeforeReclaim ? knownBeforeNote?.trim() || null : null
    persistCaseState(findingId, (current) => ({
      ...updateRecoveryPackage(current, { ...pkg, evidenceAttachment: pkg.evidenceAttachment ?? null, requestedResolution: pkg.method }),
      approvalRequest: { subject: pkg.subject, body: pkg.body, evidenceAttachment: pkg.evidenceAttachment ?? null, recipientEmail: pkg.recipientEmail, requestedAmount: pkg.requestedAmount, method: pkg.method, knownBeforeReclaim, knownBeforeNote: note, preparedBy: account.email, preparedById: account.id, preparedAt: Date.now() },
      approvalReturned: null,
    }), { type: 'submit_for_approval', input: { package: pkg, knownBeforeReclaim, knownBeforeNote } })
  }, [persistCaseState, recoveryBlocked, account])

  const handleCancelApprovalRequest = useCallback((findingId: string, note: string | null) => {
    if (!account) return
    persistCaseState(findingId, (current) => {
      const own = current.approvalRequest?.preparedById === account.id
      return { ...current, approvalRequest: null, approvalReturned: own ? current.approvalReturned ?? null : { by: account.email, at: Date.now(), note } }
    }, { type: 'cancel_approval_request', input: { note } })
  }, [persistCaseState, account])

  // For a team where the approver is also the sender: one step, one save, and
  // the history still shows the approval before the request.
  const handleApproveAndSend = useCallback((findingId: string, pkg: RequestPackage, knownBeforeReclaim: boolean, knownBeforeNote: string | null) => {
    if (recoveryBlocked(findingId, pkg.requestedAmount)) return
    persistCaseState(findingId, (current) => {
      const approved = approvedBy(approveRecovery(updateRecoveryPackage(current, { ...pkg, requestedResolution: pkg.method }), { knownBeforeReclaim, knownBeforeNote }))
      return startRecoveryRequest(approved, pkg.requestedAmount)
    }, { type: 'approve_and_request', input: { package: pkg, knownBeforeReclaim, knownBeforeNote } })
  }, [persistCaseState, recoveryBlocked, approvedBy])

  // Gmail accepted the message: the request went out, so it is recorded even
  // if the case changed in the meantime. Nothing else marks a Gmail send.
  const handleEmailSent = useCallback((findingId: string, pkg: RequestPackage, receipt: GmailSendReceipt) => {
    persistCaseState(findingId, (current) => current.recoveryStage === 'confirmed'
      ? recordEmailSent(current, { channel: 'gmail', messageId: receipt.messageId, from: receipt.from, to: receipt.to, cc: receipt.cc, sentAt: receipt.sentAt }, pkg.requestedAmount)
      : current, { type: 'email_sent', input: { messageId: receipt.messageId } })
  }, [persistCaseState])

  const handleFollowUpSent = useCallback((findingId: string, receipt: GmailSendReceipt) => {
    persistCaseState(findingId, (current) => current.recoveryStage === 'requested'
      ? recordFollowUpSent(current, { channel: 'gmail', messageId: receipt.messageId, from: receipt.from, to: receipt.to, cc: receipt.cc, sentAt: receipt.sentAt })
      : current, { type: 'followup_sent', input: { messageId: receipt.messageId } })
  }, [persistCaseState])

  const handleFollowUpDays = useCallback((findingId: string, days: number) => {
    persistCaseState(findingId, (current) => setFollowUpAfterDays(current, days), { type: 'followup_days', input: { days } })
  }, [persistCaseState])

  const handleContactHold = useCallback((findingId: string, reason: string | null) => {
    persistCaseState(findingId, (current) => setContactHold(current, reason), { type: 'contact_hold', input: { reason } })
  }, [persistCaseState])

  const handleVendorUpdate = useCallback((findingId: string, update: VendorUpdate) => {
    persistCaseState(findingId, (current) => recordVendorUpdate(current, update), { type: 'vendor_update', input: update })
  }, [persistCaseState])

  const handleFollowUp = useCallback((findingId: string, at: number | null) => {
    persistCaseState(findingId, (current) => setNextFollowUp(current, at), { type: 'followup', input: { at } })
  }, [persistCaseState])

  const handleVerifyRecovery = useCallback((findingId: string, proof: RecoveryVerification) => {
    persistCaseState(findingId, (current) => verifyRecovery(current, proof), { type: 'settlement', input: proof })
  }, [persistCaseState])

  const handleReverseSettlement = useCallback((findingId: string, reversal: ReversalInput) => {
    persistCaseState(findingId, (current) => reverseSettlement(current, reversal), { type: 'reverse_settlement', input: reversal })
  }, [persistCaseState])

  const handleCloseRecovery = useCallback((findingId: string, reason: string) => {
    persistCaseState(findingId, (current) => closeWithoutRecovery(current, reason), { type: 'close', input: { reason } })
  }, [persistCaseState])

  const handleReconcileRecovery = useCallback((findingId: string, note: string, rootCause: string) => {
    persistCaseState(findingId, (current) => reconcileRecovery(current, { note, rootCause }), { type: 'reconcile', input: { note, rootCause } })
  }, [persistCaseState])

  const handleRecordOutcome = useCallback(
    (findingId: string, outcome: 'recovered' | 'not_recovered', amount: number | null, note: string | null, method: RecoveryMethod | null) => {
      const finding = environmentRef.current?.result.findings.find((f) => f.id === findingId)
      // Money can only come back on a claim; anything else closes without an amount.
      const claim = finding ? isClaim(finding) : false
      persistCaseState(findingId, (current) =>
        claim ? recordRecoveryOutcome(current, outcome, amount, note, method) : recordRecoveryOutcome(current, 'not_recovered', null, note, null)
      , { type: 'close', input: { reason: note ?? 'Internal review closed' } })
    },
    [persistCaseState]
  )

  const handleReopen = useCallback(
    (findingId: string) => {
      persistCaseState(findingId, (current) =>
        current.recoveryStage === 'recovered' || current.recoveryStage === 'not_recovered'
          ? reopenOutcome(current)
          : reopenDecision(current)
      , { type: 'reopen', input: {} })
    },
    [persistCaseState]
  )

  const handleReopenBalance = useCallback((findingId: string) => {
    persistCaseState(findingId, (current) => reopenRemainingBalance(current), { type: 'reopen_balance', input: {} })
  }, [persistCaseState])

  // V4's triage statuses, written as live case decisions. Its Dismiss reasons map onto the dismissal tags.
  const v4Decide = useCallback((findingId: string, to: V4Status, reason?: string) => {
    const env = environmentRef.current
    const current = env ? getCaseState(env, findingId) : null
    const finding = env?.result.findings.find((f) => f.id === findingId)
    const claim = finding ? isClaim(finding) : false
    const stage = current?.recoveryStage ?? null
    // As on the server (caseCommands 'decision') and the case page: once a claim's request has gone out, triage
    // can't change it; that happens on its recovery. A closed internal review can still be reopened.
    if (!finding || (claim && (stage === 'requested' || stage === 'recovered' || stage === 'not_recovered'))) return false
    const closedReview = stage === 'recovered' || stage === 'not_recovered'
    if (to === 'Needs review' || ((to === 'Investigating' || to === 'Ready to request') && closedReview)) { handleReopen(findingId); return true }
    if (to === 'Needs info') { handleDecide(findingId, 'needs_info', reason ?? null); return true }
    if (to === 'Dismissed') { handleDecide(findingId, 'expected', reason ?? null, V4_DISMISSAL_TAG[reason ?? ''] ?? 'other'); return true }
    if (to === 'Resolved') {
      // Closes an internal review the way the case page does: confirm, file it, close it. A vendor claim closes on its recovery.
      if (finding.class === 'recoverable' || closedReview) return false
      if (current?.decision !== 'confirmed') handleDecide(findingId, 'confirmed', null)
      if (stage !== 'requested') handleMarkRequested(findingId, { subject: 'Internal review', body: reason ?? 'Resolved', requestedAmount: 0, method: 'refund', recipientEmail: '', recipientConfirmed: false, evidenceAttachment: null })
      handleRecordOutcome(findingId, 'not_recovered', null, reason ?? 'Resolved', null)
      return true
    }
    handleDecide(findingId, 'confirmed', reason ?? null)
    return true
  }, [handleDecide, handleReopen, handleRecordOutcome, handleMarkRequested])

  /**
   * Where a QuickBooks import of this company goes: the open audit when adding
   * records to it, otherwise the audit that already holds this company, if any.
   */
  const quickBooksTarget = useCallback(
    (companyName: string): { id: string; name: string; environment: LedgerEnvironment } | null => {
      const open = projectRef.current
      const adding = importIntent === 'add' && route.entry !== 'upload'
      if (adding && open) return { id: open.id, name: open.name, environment: open.environment }
      const holds = (env: LedgerEnvironment | null | undefined) => Boolean(env?.imports.some((b) => b.quickbooks?.companyName === companyName))
      if (open && holds(open.environment)) return { id: open.id, name: open.name, environment: open.environment }
      for (const summary of listProjects()) {
        const candidate = loadProject(summary.id)
        if (candidate && holds(candidate.environment)) return { id: candidate.id, name: candidate.name, environment: candidate.environment }
      }
      return null
    },
    [importIntent, route.entry]
  )

  // Signed-in accounts only: guests and the sample never reach QuickBooks.
  const quickBooksAutoSync = useQuickBooksAutoSync(Boolean(account) && !sampleSession, (synced) => {
    refreshProjects()
    if (synced.id !== projectRef.current?.id || runActiveRef.current) return
    projectRef.current = synced
    environmentRef.current = synced.environment
    setProject(synced)
    setEnvironment(synced.environment)
  })

  quickBooksRecheck.current = quickBooksAutoSync.recheck

  const quickBooksContext = useMemo<QuickBooksImportContext>(
    () => ({
      sinceFor: (companyName) => lastQuickBooksPull(quickBooksTarget(companyName)?.environment ?? null, companyName),
      preview: (parsed, facts) => {
        const target = quickBooksTarget(facts.companyName)
        return { summary: planQuickBooksSync(target?.environment ?? null, parsed, facts).summary, targetName: target?.name ?? null, targetId: target?.id ?? null }
      },
    }),
    [quickBooksTarget]
  )

  const handleImport = useCallback(
    (input: ImportInput) => {
      const target = input.quickbooks ? quickBooksTarget(input.quickbooks.companyName) : null
      const replaceEnvironment = !target && (sampleSession || importIntent === 'new' || route.entry === 'upload')
      const already = target?.environment.records.length ?? (replaceEnvironment ? 0 : (environmentRef.current?.records.length ?? 0))
      const adding = input.parsed.records.length
      // Re-importing a QuickBooks company updates the payments it already has, so its rows don't add up this way.
      if (adding > MAX_AUDIT_ROWS || (!input.quickbooks && already + adding > MAX_AUDIT_ROWS)) {
        const rows = (n: number) => n.toLocaleString('en-US')
        setEntryError(
          adding > MAX_AUDIT_ROWS
            ? `This file has ${rows(adding)} payments. One audit can hold up to ${rows(MAX_AUDIT_ROWS)}. Split the file by date and start an audit for each part.`
            : `This audit already has ${rows(already)} payments, and one audit can hold up to ${rows(MAX_AUDIT_ROWS)}. Start a new audit with this file instead.`
        )
        return
      }
      // Free: each ledger is audited once. A repeat — the same file, a renamed
      // copy, or a trimmed piece of it — is flagged here, before anything runs.
      // Re-importing a QuickBooks company into its own audit is a sync, never a repeat.
      if (entitlements.limits.blocksRepeatUploads) {
        const check = checkRepeatUpload(input.parsed.records, target?.id ?? (replaceEnvironment ? null : projectRef.current?.id ?? null))
        if (check.repeat) {
          setEntryError(repeatMessage(check))
          return
        }
      }
      setEntryError(null)
      return runImport({ sourceLabel: input.sourceLabel, mode: input.mode, parsed: input.parsed, ...(input.quickbooks ? { quickbooks: input.quickbooks } : {}) }, { replaceEnvironment, ...(target ? { targetProjectId: target.id } : {}) })
    },
    [importIntent, route.entry, runImport, entitlements.limits.blocksRepeatUploads, quickBooksTarget, sampleSession]
  )

  const handleOpenProject = useCallback(
    (id: string) => {
      navigate({ projectId: id, mode: 'dashboard', caseId: null, draft: false, entry: null })
    },
    [navigate]
  )

  /** After an import the account's project list (and possibly the open audit) changed under us: reload from the cache. */
  const reloadFromCache = useCallback(() => {
    refreshProjects()
    const nextId = getActiveProjectId()
    const next = nextId ? loadProject(nextId) : null
    projectRef.current = next
    environmentRef.current = next?.environment ?? null
    setProject(next)
    setEnvironment(next?.environment ?? null)
    setSampleSession(false)
    navigate({ projectId: next?.id ?? null, mode: 'dashboard', caseId: null, draft: false, entry: next ? null : 'upload' }, { replace: true })
  }, [navigate, refreshProjects])

  const handleImportLegacy = useCallback(async () => {
    await importLegacyProjects()
    setLegacy(null)
    reloadFromCache()
  }, [reloadFromCache])

  const handleClearLedger = useCallback(() => {
    const currentProject = projectRef.current
    if (!sampleSession && currentProject) {
      // Never saved to the account: its ledger was not audited there, so it can be uploaded again.
      if (account && projectSync.revisionOf(currentProject.id) === undefined) forgetUpload(currentProject.id)
      deleteProject(currentProject.id)
    }
    const nextProjectId = getActiveProjectId()
    const nextProject = nextProjectId ? loadProject(nextProjectId) : null
    projectRef.current = nextProject
    environmentRef.current = nextProject?.environment ?? null
    setProject(nextProject)
    setEnvironment(nextProject?.environment ?? null)
    setSampleSession(false)
    setClearDialogOpen(false)
    setEntryError(null)
    refreshProjects()
    navigate(
      {
        projectId: nextProject?.id ?? null,
        mode: 'dashboard',
        caseId: null,
        draft: false,
        entry: nextProject ? null : 'upload',
      },
      { replace: true }
    )
  }, [navigate, refreshProjects, sampleSession, account])

  // Another tab saved or deleted an audit, or the account's audits arrived after a failed first try.
  useEffect(() => {
    const changed = (event: Event) => {
      const id = (event as CustomEvent<{ id: string | null }>).detail.id
      refreshProjects()
      if (runActiveRef.current || sampleSession) return
      const current = projectRef.current
      if (!current) {
        if (!environmentRef.current && route.entry === null && getActiveProjectId()) reloadFromCache()
        return
      }
      const saved = loadProject(current.id)
      if (saved) {
        if (id !== null && id !== current.id) return
        if (saved.updatedAt === current.updatedAt && saved.environment.newFindingIds.length === current.environment.newFindingIds.length) return
        projectRef.current = saved
        environmentRef.current = saved.environment
        setProject(saved)
        setEnvironment(saved.environment)
      } else if (!listProjects().some((item) => item.id === current.id)) reloadFromCache()
    }
    window.addEventListener('reclaim:projects-changed', changed)
    return () => window.removeEventListener('reclaim:projects-changed', changed)
  }, [refreshProjects, reloadFromCache, sampleSession, route.entry])

  // The sample is kept for this tab, decisions and all, so a reload or the back button brings it back.
  // Leaving it for a saved audit, or clearing it, lets it go.
  useEffect(() => {
    if (sampleSession && environment) saveSampleSession(environment)
    else if (!sampleSession) clearSampleSession()
  }, [sampleSession, environment])

  // Closing the tab now would lose the only copy: it fits nowhere in this browser and has not been saved.
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (account && projectSync.unsent > 0 && hasMemoryOnlyProjects()) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [account])

  const auditsProblem = account ? (auth?.auditsProblem ?? null) : null
  /** The account couldn't be read and this browser holds none of it: nothing on screen may read as "no audits". */
  const auditsUnknown = Boolean(auditsProblem?.unreachable) && projects.length === 0
  const accountNotices = account ? (
    <>
      {auditsProblem ? (
        <div className="wk-alert" role="alert" data-testid="audits-problem" style={{ marginBottom: 20 }}>
          <p>{auditsProblem.message}{auditsProblem.unreachable && projects.length > 0 ? ' Showing what is saved in this browser.' : ''}</p>
          <div className="wk-alert-actions">
            <button type="button" className="wk-linklike" onClick={() => void auth?.reloadAudits()}>Try again</button>
          </div>
        </div>
      ) : null}
      <SyncNotice issues={syncState.issues} pending={syncState.pending} onDownload={downloadLocalCopy} />
    </>
  ) : null

  // The entry sequence and the running state share one screen, so arriving from
  // the marketing site never flashes through a differently-styled interstitial.
  const legacyDialog = (
    <LegacyImportDialog
      summary={legacy}
      onImport={handleImportLegacy}
      onDefer={() => {
        deferLegacyProjects()
        setLegacy(null)
      }}
      onDiscard={() => {
        discardLegacyProjects()
        setLegacy(null)
      }}
    />
  )

  // Onboarding takes the whole screen; when it ends, whatever comes next (the first audit
  // it asked for, the Overview, or the Settings page it was reopened from) renders in its place.
  if (auth?.user && onboardingOpen && legacy === null) {
    return (
      <Onboarding
        initial={auth.user.onboardingProfile ?? { ...emptyProfile(), businessName: account?.company ?? '' }}
        revisit={onboardingRequested}
        onComplete={completeOnboarding}
      />
    )
  }

  // Plans is reachable before a first audit too: it's where someone decides how to use Reclaim.
  if (!running && route.entry === null && !environment && route.mode === 'plans') {
    return (
      <>
        <WorkspaceShell
          mode="plans"
          onModeChange={(mode) => navigate({ mode, caseId: null, draft: false })}
          auditCount={projects.length}
          findingCount={0}
          recoveryCount={0}
          title={TITLES.plans}
          workspaceLabel={project?.name ?? 'No audit yet'}
          workspaceId={project?.id ?? null}
          availableWorkspaces={projects.map((item) => ({ id: item.id, name: item.name }))}
          onOpenWorkspace={handleOpenProject}
          actions={
            <button type="button" className="wk-btn" data-variant="outline" data-size="sm" onClick={() => openImport('new')}>
              <Plus aria-hidden="true" />
              Start an audit
            </button>
          }
        >
          <Plans onStartAudit={() => openImport('new')} />
        </WorkspaceShell>
        <ImportDialog open={importDialogOpen} onOpenChange={setImportDialogOpen} onImport={handleImport} error={entryError} intent="new" quickbooks={quickBooksContext} />
      </>
    )
  }

  if (running || route.entry !== null || !environment) {
    return (
      <>
        {legacyDialog}
        <WorkspaceShell
          mode={route.mode}
          onModeChange={(mode) => navigate({ mode, caseId: null, draft: false, entry: null })}
          auditCount={projects.length}
          findingCount={0}
          recoveryCount={0}
          title={TITLES[route.mode]}
          workspaceLabel={project?.name ?? 'No audit yet'}
          workspaceId={project?.id ?? null}
          availableWorkspaces={projects.map((item) => ({ id: item.id, name: item.name }))}
          onOpenWorkspace={handleOpenProject}
          tourReady={false}
        >
          {running ? null : accountNotices}
          {route.mode === 'settings' && !running && route.entry === null ? (
            <SettingsView
              onEditOnboarding={() => setOnboardingRequested(true)}
              env={null}
              onClear={() => {}}
              theme={themeChoice}
              resolvedTheme={resolvedTheme}
              onThemeChange={chooseTheme}
            />
          ) : auditsUnknown && !running && route.entry === null ? null : (
            <Launch onRunSample={runSampleAudit} onUseOwn={() => openImport('new')} running={running} note={entryError ?? undefined} showHeading={route.mode === 'dashboard'} />
          )}
        </WorkspaceShell>
        <UpgradeDialog
          open={limitDialog}
          onOpenChange={setLimitDialog}
          reason={`You've used ${entitlements.usage.auditsThisMonth} of ${entitlements.limits.auditsPerMonth ?? '∞'} audits this month on the Free plan.`}
        />
        <ImportDialog open={importDialogOpen} onOpenChange={setImportDialogOpen} onImport={handleImport} error={entryError} intent="new" quickbooks={quickBooksContext} />
      </>
    )
  }

  const visible = visibleFindingIds(environment, entitlements)

  // The live case page's inputs: its data and every handler. V4's recovery screens use the same set (host.caseProps).
  const caseDetailProps = (caseView: NonNullable<ReturnType<typeof findCaseView>>) => {
    const caseDiscoveredAt = environment.imports.find((batch) => batch.findingIds?.includes(caseView.finding.id))?.importedAt ?? null
    return {
      finding: caseView.finding,
      findings: environment.result.findings,
      projectId: sampleSession ? undefined : project?.id,
      sample: sampleSession,
      owner: actor,
      sampleEvidence: sampleSession ? getRecoverySampleEvidence(caseView.finding) : undefined,
      onSaveEvidence: handleSaveEvidence,
      state: caseView.state,
      records: environment.records,
      imports: environment.imports,
      discoveredAt: caseDiscoveredAt,
      sender: sender,
      onDecide: handleDecide,
      onMarkRequested: handleMarkRequested,
      onRecordOutcome: handleRecordOutcome,
      onReopen: handleReopen,
      onReopenBalance: handleReopenBalance,
      onBeginNewRequestReview: handleBeginNewRequestReview,
      onHistoricalSettlement: handleHistoricalSettlement,
      onApproveRecovery: handleApproveRecovery,
      onApproveAndSend: handleApproveAndSend,
      approval: approvalRole,
      onSubmitForApproval: account ? handleSubmitForApproval : undefined,
      onCancelApprovalRequest: account ? handleCancelApprovalRequest : undefined,
      onEmailSent: handleEmailSent,
      onFollowUpSent: handleFollowUpSent,
      onFollowUpDays: handleFollowUpDays,
      onContactHold: handleContactHold,
      onVendorUpdate: handleVendorUpdate,
      onFollowUp: handleFollowUp,
      onVerifyRecovery: handleVerifyRecovery,
      onReverseSettlement: handleReverseSettlement,
      onCloseRecovery: handleCloseRecovery,
      onReconcileRecovery: handleReconcileRecovery,
    }
  }

  return (
    <>
      <LiveWorkspace
        env={environment}
        visible={visible}
        workspaceName={sampleSession ? 'Sample payment ledger' : project?.name ?? 'Current audit'}
        planLabel={PLAN_LABEL[entitlements.plan]}
        user={account ? { name: account.name, email: account.email } : null}
        approver={null}
        host={{
          decide: v4Decide,
          // In the sample, importing starts the visitor's own audit in its place (handleImport replaces the
          // sample), the same path as Audits > Start a new audit (Q14: the button was disabled with no reason).
          canImport: !(teamWorkspace && !teamWorkspace.can.write),
          canWrite: !(teamWorkspace && !teamWorkspace.can.write),
          importPayments: () => openImport(sampleSession ? 'new' : 'add'),
          lockedCount: environment.result.findings.length - visible.size,
          caseProps: (findingId) => {
            const caseView = findCaseView(environment, findingId)
            return caseView && visible.has(findingId) ? caseDetailProps(caseView) : null
          },
          notices: (
            <PreferencesProvider>
              <div className="wk v4-notices">
                <QuickBooksSyncStatus state={quickBooksAutoSync.state} onSyncNow={quickBooksAutoSync.syncNow} />
              {accountNotices}
              {importNotice ? (
                <div className="wk-callout" data-tone="done" role="status" data-testid="import-notice" style={{ marginBottom: 20 }}>
                  <CheckCircle2 aria-hidden="true" />
                  <div className="wk-callout-body">
                    <p>
                      {importNotice}{' '}
                      <button type="button" className="wk-linklike" onClick={() => setImportNotice(null)}>
                        Dismiss
                      </button>
                    </p>
                  </div>
                </div>
              ) : null}
              {hasMemoryOnlyProjects() ? (
                <div className="wk-alert" role="status" data-testid="storage-notice" style={{ marginBottom: 20 }}>
                  <p>
                    {account
                      ? projectSync.unsent > 0 ? 'This audit is too large for browser storage and is still saving to your account. Keep this tab open until the save finishes.' : 'This audit is too large to keep in this browser’s storage. It is saved to your account and will load from there next time.'
                      : 'This audit is too large to keep in this browser’s storage. It works in this tab, but it will be gone when the tab closes — create an account to keep it.'}
                  </p>
                </div>
              ) : null}
              </div>
            </PreferencesProvider>
          ),
          slot: (top, id) => {
            // Live screens V4 does not draw yet; each phase of the port removes one of these.
            const live = (node: ReactNode) => <PreferencesProvider><div className="wk v4-live"><main className="wk-body">{node}</main></div></PreferencesProvider>
            if (top === 'case') {
              const findingId = id
              const caseView = findingId ? findCaseView(environment, findingId) : null
              if (!caseView) return undefined
              const caseLocked = !visible.has(caseView.finding.id)
              return live(
                <>
                {caseLocked ? (
                  <Locked
                    title="This finding is part of Growth and Flat"
                    note={`The Free plan shows the ${entitlements.limits.findingsVisible} lowest-value findings in full. Growth and Flat show every finding, with its evidence.`}
                  >
                    {/* A placeholder, not the real case: nothing about a locked finding is put in the page. */}
                    <section className="wk-section" aria-hidden="true">
                      <div className="wk-card" style={{ minHeight: 220 }}>
                        <span className="wk-label">Locked finding</span>
                        <p className="wk-dim" style={{ marginTop: 8 }}>Vendor, amount, evidence and recovery steps are part of Growth and Flat.</p>
                      </div>
                    </section>
                  </Locked>
                ) : (
                    <CaseDetail {...caseDetailProps(caseView)} />
                )}
                </>
              )
            }
            const v4 = (node: ReactNode) => <PreferencesProvider>{node}</PreferencesProvider>
            if (top === 'audits') return v4(
                <V4Audits
                  env={environment}
                  projects={projects}
                  activeProjectId={project?.id ?? null}
                  sampleSession={sampleSession}
                  onOpenProject={handleOpenProject}
                  onStartAudit={() => openImport('new')}
                  onAddRecords={() => openImport('add')}
                  onRunSample={runSampleAudit}
                  onRemoveImport={handleRemoveImport}
                />
            )
            if (top === 'reports') return v4(<V4Reports env={environment} />)
            if (top === 'plans') return v4(<V4Plans onStartAudit={() => openImport('new')} />)
            if (top === 'settings') return v4(
                <AccountSettings
                  onEditOnboarding={() => setOnboardingRequested(true)}
                  env={environment}
                  onClear={() => setClearDialogOpen(true)}
                  theme={themeChoice}
                  resolvedTheme={resolvedTheme}
                  onThemeChange={chooseTheme}
                />
            )
            return undefined
          },
        }}
      />

      <ImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        onImport={handleImport}
        error={entryError}
        intent={importIntent}
        quickbooks={quickBooksContext}
      />
      <ClearLedgerDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen} onConfirm={handleClearLedger} />
      <UpgradeDialog
        open={limitDialog}
        onOpenChange={setLimitDialog}
        reason={`You've used ${entitlements.usage.auditsThisMonth} of ${entitlements.limits.auditsPerMonth ?? '∞'} audits this month on the Free plan.`}
      />
      {legacyDialog}
    </>
  )
}
