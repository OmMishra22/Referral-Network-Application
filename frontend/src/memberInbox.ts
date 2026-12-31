import type { Group } from './inbox'

export type Referral = {
  id: number; company: number; title: string; note: string; link: string; job: number | null
  candidate: string; referrer: string; recipient: string | null
  second?: string; secondName?:string; secondHeadline?:string; career?:string|null
  interviewAt?:number; attendedAt?:number; noShow?:boolean; allowHidden?:boolean; advance?:boolean; approvedEmail?:string
  contactEmail?: string; candidateName: string; recipientName: string; recipientHeadline: string
  vouch: string; stage: string; deadline: number | null; reminded: boolean
  holdUntil: number | null; attached: boolean
}

export const stageLabels: Record<string,string> = {
  handoff:'Review Referrer 2', invited:'Awaiting Referrer 2', routing:'Choose HR',
  requested:'Awaiting referrer', accepted:'Vouch needed', proposed:'Approval needed',
  screening:'Screening', interview:'Interview', offer:'Offer', hired:'Hired',
  delivered:'In HR review', shortlisted:'Shortlisted', declined:'Declined', rejected:'Rejected',
  expired:'Expired', withdrawn:'Withdrawn', closed:'Closed'
}

export type InboxRow = {
  id:number; own?:boolean; role:string; company:string; candidate:string; group:Group; detail:string
  attentionAt:number|null; held:boolean; status:string
}

export function matches<T extends Pick<InboxRow,'id'|'role'|'company'|'candidate'|'group'|'detail'>>(
  rows:T[],filter:Group|'All',query:string
) {
  const term = query.trim().toLowerCase()
  return rows.filter(row => (filter === 'All' || row.group === filter) &&
    ['#'+row.id,row.role,row.company,row.detail,row.candidate].join(' ').toLowerCase().includes(term))
}

export function memberRows(items:Referral[],companies:{id:number;name:string}[],me:string,now:number) {
  const rank = { Action:0, Waiting:1, Closed:2 }
  return items.map((c):InboxRow => {
    const reviewer = c.referrer === me
    const owner = c.candidate === me
    const hr = c.recipient === me
    const closed = ['declined','rejected','expired','withdrawn','closed','hired'].includes(c.stage)
    const meeting = owner && c.stage==='interview' && c.interviewAt && c.interviewAt>now ? c.interviewAt : null
    const held = !meeting && !closed && !!c.holdUntil && c.holdUntil > now
    const commands: Record<string,string|false> = {
      handoff: owner && 'Approve Referrer 2', invited: c.second===me && 'Review request',
      routing: c.second===me && 'Choose HR',
      requested: reviewer && 'Review request', accepted: reviewer && 'Write a vouch',
      proposed: owner && 'Review consent', delivered: hr && 'Review application',
      screening: hr && 'Screen candidate', interview: meeting ? 'Attend interview' : hr ? c.attendedAt||c.noShow?'Decide next step':'Review interview' : false, offer: hr && 'Review offer',
      shortlisted: hr && 'Review shortlist',
    }
    const action = commands[c.stage]
    const status = c.stage==='interview' && c.attendedAt?'Interview completed':c.stage==='interview' && c.noShow?'No-show':stageLabels[c.stage]
    const detail = meeting ? 'Attend interview' : held ? 'On hold' : action && c.holdUntil ? 'Hold expired · decide now'
      : action || (c.stage === 'accepted' ? 'Waiting for vouch' : c.stage === 'proposed' ? 'Waiting for consent' : status)
    const attentionAt = meeting ?? (closed ? null : held ? Math.min(c.holdUntil!,c.deadline ?? Infinity) : c.deadline)
    return {id:c.id,own:owner,role:c.title,company:companies.find(x=>x.id===c.company)?.name ?? '',
      candidate:owner ? (c.candidateName || 'My application') : c.candidateName,group:closed ? 'Closed' : action && !held ? 'Action' : 'Waiting',
      detail,attentionAt,held:held && attentionAt===c.holdUntil,status}
  }).sort((a,b)=>rank[a.group]-rank[b.group] || (a.attentionAt ?? Infinity)-(b.attentionAt ?? Infinity))
}
