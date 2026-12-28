// A browser-only rehearsal. No authenticated data, server writes or delivery.
export const viewers = {
  Candidate: 'Asha Patel', Referrer: 'Ben Taylor', Intermediary: 'Noor Ali', HR: 'Maya Shah',
}
export type Viewer = keyof typeof viewers
export type Group = 'Action' | 'Waiting' | 'Closed'
export const labels = {
  request: 'Referral requested', routing: 'HR selection needed', rejected: 'Rejected',
  consent: 'Consent needed', vouch: 'Vouch pending', bridge: 'Handoff pending',
  submitted: 'Submitted', review: 'In review', shortlisted: 'Shortlisted',
  withdrawn: 'Withdrawn', declined: 'Declined', expired: 'Expired',
}
type Stage = keyof typeof labels
export type Case = {
  id: number; candidate: string; company: string; role: string; stage: Stage
  via: boolean; due: number | null; reminded?: boolean; holdUntil?: number
}
const hour = 3600000

export function startRequest(now: number): Case {
  return { id: 10, candidate: viewers.Candidate, company: 'Maple Studio', role: 'Frontend engineer',
    stage: 'request', via: false, due: now + 7 * 24 * hour }
}

export function examples(now: number): Case[] {
  const base = { candidate: viewers.Candidate, via: false }
  return [
    { ...base, id: 1, company: 'Maple Studio', role: 'Product designer', stage: 'consent', via: true, due: now + 4 * hour },
    { ...base, id: 2, company: 'Orbit Labs', role: 'UX engineer', stage: 'consent', due: now + 29 * hour },
    { ...base, id: 3, company: 'Pine Digital', role: 'Design systems lead', stage: 'vouch', due: now + 75 * hour },
    { ...base, id: 4, company: 'Arc Works', role: 'Product designer', stage: 'review', due: null },
    { ...base, id: 5, company: 'Wave Health', role: 'UI designer', stage: 'bridge', via: true, due: now + 48 * hour },
    { ...base, id: 6, company: 'Cedar Works', role: 'UX designer', stage: 'expired', due: null },
    { ...base, id: 7, candidate: 'Ira Lee', company: 'Maple Studio', role: 'Java engineer', stage: 'submitted', due: null },
    { ...base, id: 8, candidate: 'Alex Kim', company: 'Maple Studio', role: 'Data analyst', stage: 'review', due: null },
    { ...base, id: 9, candidate: 'Sam Reed', company: 'Maple Studio', role: 'Data engineer', stage: 'bridge', via: true, due: now + 6 * hour },
  ]
}

const owners: Partial<Record<Stage, Viewer>> = {
  request: 'Referrer', routing: 'Intermediary', vouch: 'Referrer', consent: 'Candidate', bridge: 'Intermediary', submitted: 'HR', review: 'HR',
}
const commands: Partial<Record<Stage, string>> = {
  request: 'Accept request', routing: 'Propose HR', vouch: 'Finish sample vouch', consent: 'Approve sharing', bridge: 'Accept handoff',
  submitted: 'Start review', review: 'Shortlist',
}
const next: Partial<Record<Stage, Stage>> = {
  request: 'vouch', routing: 'consent', vouch: 'consent', bridge: 'submitted', submitted: 'review', review: 'shortlisted',
}

function current(item: Case, now: number): Case {
  return item.due !== null && now >= item.due ? { ...item, holdUntil: undefined, stage: 'expired', due: null } : item
}

export function received(stage: Stage) {
  return stage === 'submitted' || stage === 'review' || stage === 'shortlisted'
}

function visible(item: Case, viewer: Viewer) {
  switch (viewer) {
    case 'Candidate': return item.candidate === viewers.Candidate
    case 'Referrer': return true // All fixtures use the same first referrer.
    case 'Intermediary': return item.via && (item.stage === 'routing' || item.stage === 'bridge' || received(item.stage))
    case 'HR': return item.company === 'Maple Studio' && received(item.stage)
  }
}

function describe(item: Case, viewer: Viewer, now: number) {
  const { stage } = item
  const closed = ['declined', 'expired', 'withdrawn', 'rejected'].includes(stage)
  const owner = owners[stage]
  const reminder = viewer === 'Candidate' && stage === 'vouch' && !item.reminded
  const held = !!item.holdUntil && now < item.holdUntil
  const attentionAt = held ? item.holdUntil : item.due
  const holds = owner === viewer && viewer !== 'Candidate' && !item.holdUntil
    ? [1, 24, 48].filter(hours => item.due === null || now + hours * hour < item.due)
    : []
  const command = held && owner === viewer ? undefined : reminder ? 'Send reminder' : viewer === owner ? commands[stage] : undefined
  const group: Group = closed ? 'Closed' : command ? 'Action' : 'Waiting'
  let detail = owner ? 'Waiting for ' + owner : labels[stage]
  if (stage === 'shortlisted') detail = 'Shortlisted · awaiting next steps'
  if (stage === 'vouch' && item.reminded) detail = 'Reminder sent · waiting for referrer'
  if (closed) detail = stage === 'withdrawn' ? 'Access revoked' : labels[stage] + ' · see options'
  if (command) detail = command === 'Approve sharing' ? 'Review consent' : command
  if (held && !command) detail = 'On hold · ' + owner
  if (item.holdUntil && !held && viewer === owner) detail = 'Hold expired · decide now'
  const limited = viewer === 'Intermediary' && (stage === 'routing' || stage === 'bridge')
  return { ...item, candidate: limited ? '' : item.candidate, limited, owner, held, holds, attentionAt, group, command, detail }
}

export type Entry = ReturnType<typeof describe>

export function inbox(items: Case[], viewer: Viewer, now: number): Entry[] {
  const rank = { Action: 0, Waiting: 1, Closed: 2 }
  return items.map(item => current(item, now)).filter(item => visible(item, viewer))
    .map(item => describe(item, viewer, now))
    .sort((a, b) => rank[a.group] - rank[b.group] || (a.attentionAt ?? Infinity) - (b.attentionAt ?? Infinity))
}

export function canWithdraw(item: Case, viewer: Viewer) {
  return viewer === 'Candidate' && (received(item.stage) || item.stage === 'bridge')
}

export function act(original: Case, viewer: Viewer, command: string, now: number): Case {
  const item = current(original, now)
  if (!visible(item, viewer)) return item
  if (command === 'Withdraw' && canWithdraw(item, viewer)) {
    return { ...item, holdUntil: undefined, stage: 'withdrawn', due: null }
  }
  const entry = describe(item, viewer, now)
  const duration = entry.holds.find(hours => command === 'Hold ' + hours + 'h')
  if (duration) return { ...item, holdUntil: now + duration * hour }
  if (entry.held && entry.owner === viewer) {
    return command === 'Resume' ? { ...item, holdUntil: undefined } : item
  }
  if (entry.owner === viewer && command === 'Reject' && viewer === 'HR') {
    return { ...item, holdUntil: undefined, stage: 'rejected', due: null }
  }
  if (entry.owner === viewer && viewer !== 'HR' && command === 'Decline') {
    return { ...item, holdUntil: undefined, stage: 'declined', due: null }
  }
  if (viewer === 'Referrer' && item.stage === 'vouch' && command === 'Ask intermediary') {
    return { ...item, holdUntil: undefined, via: true, stage: 'routing', due: now + 3 * 24 * hour }
  }
  if (!entry.command || command !== entry.command) return item
  if (command === 'Send reminder') return { ...item, reminded: true }
  const stage = item.stage === 'consent' ? (item.via ? 'bridge' : 'submitted') : next[item.stage]
  if (!stage) return item
  const days = stage === 'vouch' ? 10 : stage === 'consent' ? 5 : stage === 'bridge' ? 3 : 0
  return { ...item, holdUntil: undefined, stage, due: days ? now + days * 24 * hour : null }
}
