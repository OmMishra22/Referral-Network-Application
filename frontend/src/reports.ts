import type { Case, Viewer } from './inbox'

export const periods = ['Daily', 'Weekly', 'Monthly'] as const
export type Period = typeof periods[number]
export type Task = { at: number; type: string; count?: number }
export type SampleTask = Task & { viewer: Viewer; caseId?: number }

// Calendar arithmetic keeps local midnights intact across daylight saving changes.
export function move(mode: Period, anchor: number, amount: number) {
  const day = new Date(anchor)
  day.setHours(0, 0, 0, 0)
  if (mode === 'Monthly') day.setMonth(day.getMonth() + amount, 1)
  else if (mode === 'Weekly') day.setDate(day.getDate() - (day.getDay() + 6) % 7 + 7 * amount)
  else day.setDate(day.getDate() + amount)
  return day.getTime()
}

export function period(mode: Period, anchor: number) {
  const start = move(mode, anchor, 0)
  const end = move(mode, start, 1)
  const previousStart = move(mode, start, -1)
  const buckets = []
  for (let at = start; at < end;) {
    const date = new Date(at)
    const label = mode === 'Daily' ? String(date.getHours()).padStart(2, '0') + ':00'
      : mode === 'Weekly' ? date.toLocaleDateString('en', { weekday: 'short' }) : String(date.getDate())
    const until = mode === 'Daily' ? date.setHours(date.getHours() + 4) : move('Daily', at, 1)
    buckets.push({ at, until, label })
    at = until
  }
  return { start, end, previousStart, buckets }
}

export function summarize(tasks: Task[], range: ReturnType<typeof period>, type = '') {
  const counts = range.buckets.map(() => 0)
  const types = new Map<string, number>()
  let total = 0
  let previous = 0
  for (const row of tasks) {
    if ((type && row.type !== type) || row.at < range.previousStart || row.at >= range.end) continue
    const n = row.count ?? 1
    if (row.at < range.start) {
      previous += n
      continue
    }
    total += n
    counts[range.buckets.findIndex(bucket => row.at < bucket.until)] += n
    types.set(row.type, (types.get(row.type) ?? 0) + n)
  }
  const peak = total ? counts.indexOf(Math.max(...counts)) : null
  return { counts, peak, types: Array.from(types).sort((a,b) => b[1] - a[1]), total, previous }
}

const taskNames: Record<string, string> = {
  'Accept request': 'Request accepted', 'Ask intermediary': 'Route requested',
  'Propose HR': 'HR proposed', Reject: 'Rejected',
  'Approve sharing': 'Consent approved', 'Send reminder': 'Reminder sent',
  'Finish sample vouch': 'Vouch finished', 'Accept handoff': 'Handoff accepted',
  'Start review': 'Review started', Shortlist: 'Shortlisted', Withdraw: 'Withdrawn', Decline: 'Declined',
}

export function completed(before: Case, after: Case, viewer: Viewer, action: string, at: number): SampleTask | null {
  if (after.stage === 'expired' || (after.stage === before.stage && before.reminded === after.reminded)) return null
  return { at, type: taskNames[action], viewer, caseId: before.id }
}

// Fictional past tasks are separate from the currently playable cases.
export function sampleActivity(now: number): SampleTask[] {
  const kinds = {
    Candidate: ['Invitation sent', 'Consent approved', 'Reminder sent'],
    Referrer: ['Invitation accepted', 'Vouch finished'],
    Intermediary: ['Handoff accepted', 'Declined'],
    HR: ['Review started', 'Shortlisted', 'Role posted'],
  }
  // A repeatable mix of busy days and quieter weekends for each demo perspective.
  const dailyCounts = [4, 2, 6, 5, 3, 7, 4, 3, 6, 4, 8, 5, 4, 6, 3, 5, 2]
  const history: SampleTask[] = []
  for (const viewer of Object.keys(kinds) as Viewer[]) {
    const types = kinds[viewer]
    for (let day = 0; day < 62; day++) {
      const midnight = move('Daily', now, -day)
      const weekday = new Date(midnight).getDay()
      const volume = dailyCounts[(day + viewer.length) % dailyCounts.length]
      const count = weekday === 0 || weekday === 6 ? Math.ceil(volume / 3) : volume
      for (let i = 0; i < count; i++) {
        const time = new Date(midnight)
        time.setHours(8 + 2 * i, 15)
        const at = day ? time.getTime() : Math.floor(midnight + (now - midnight) * (i+1)/(count+1))
        history.push({ at, viewer, type: types[i < Math.ceil(count / 3) ? 0 : (day + i) % types.length] })
      }
    }
  }
  return history
}
