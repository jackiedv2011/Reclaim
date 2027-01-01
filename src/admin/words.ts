import type { AdminDashboard, LeadStatus, Person, PersonStage } from '@/contracts/admin'
import type { TagTone } from '@/v4/components/primitives'

export const STAGE: Record<PersonStage, { label: string; tone: TagTone }> = {
  paying: { label: 'Paying', tone: 'positive' },
  real_data: { label: 'Uploaded real data', tone: 'positive' },
  tried_sample: { label: 'Sample only', tone: 'neutral' },
  signed_up: { label: 'Signed up', tone: 'neutral' },
  unconfirmed: { label: 'Email not confirmed', tone: 'caution' },
}
export const STAGES = Object.keys(STAGE) as PersonStage[]
export const LEAD: Record<LeadStatus, string> = { considering: 'Considering', contacted: 'Contacted', testing: 'Testing', passed: 'Passed' }
export const PLAN: Record<Person['plan'], string> = { free: 'Free', growth: 'Growth', flat: 'Flat' }

export const n = (value: number) => value.toLocaleString('en-US')
export const plural = (value: number, one: string, many = `${one}s`) => `${n(value)} ${value === 1 ? one : many}`
export const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const hour12 = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? 'am' : 'pm'}`
/** "3–4 pm", "11 am–12 pm". */
export function hourSpan(h: number): string {
  const [from, to] = [hour12(h), hour12(h + 1)]
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)}–${to}` : `${from}–${to}`
}
export const hourTick = hour12

/** A day like "2026-12-30", which is already in the dashboard's time zone. */
export const dayLabel = (day: string, weekday = false) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...(weekday ? { weekday: 'short' } : {}) })

export const dateTime = (at: number) => new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
export const date = (at: number) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/** "Just now", "12 min ago", "3 hr ago", then the date. */
export function ago(at: number, now: number): string {
  const minutes = Math.floor((now - at) / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} min ago`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} hr ago`
  return dateTime(at)
}

/** How long a visit lasted, from its first page to its last. One page has no length we can know. */
export function lasted(from: number, to: number): string {
  const minutes = Math.round((to - from) / 60_000)
  return to === from ? '' : minutes < 1 ? 'under a minute' : `${minutes} min`
}

/** The busiest hour of the week and of the day; null with nothing recorded. Ties go to the earlier one. */
export function busiest(hours: number[][]): { weekday: number; hour: number; count: number; dayHour: number } | null {
  let top = { weekday: 0, hour: 0, count: 0 }
  hours.forEach((row, weekday) => row.forEach((count, hour) => { if (count > top.count) top = { weekday, hour, count } }))
  if (!top.count) return null
  const byHour = Array.from({ length: 24 }, (_, h) => hours.reduce((sum, row) => sum + row[h], 0))
  return { ...top, dayHour: byHour.indexOf(Math.max(...byHour)) }
}

/** The people the figures count: everyone, unless the team is left out. */
export const counted = (d: AdminDashboard, team: boolean) => d.people.filter((p) => team || !p.internal)
export const usesOwnData = (p: Person) => p.realRows > 0

/** Whether visits were being counted for the whole of the period before this one; if not, comparing with it would mislead. */
export const canCompareVisits = (d: AdminDashboard) => d.trackingSince !== null && d.trackingSince <= d.generatedAt - 2 * d.days * 86_400_000

/** "+12% vs previous 30 days" */
export function change(now: number, before: number, days: number): string {
  const period = `previous ${days} days`
  if (now === before) return `Same as ${period}`
  if (!before) return `None in the ${period}`
  const percent = Math.round(((now - before) / before) * 100)
  return `${percent > 0 ? '+' : '−'}${Math.abs(percent)}% vs ${period}`
}

/** A round top for the scale, so gridlines land on whole people. */
export function niceTop(max: number): number {
  if (max <= 4) return 4
  const unit = 10 ** Math.floor(Math.log10(max))
  return [1, 2, 4, 6, 8, 10].map((m) => m * unit).find((v) => v >= max && v % 4 === 0) ?? Math.ceil(max / 20) * 20
}
