import {useEffect,useState} from 'react'
import {request} from './api'
import {stageLabels} from './memberInbox'

type Entry={id:number;actor:string;action:string;stage:string;at:number;interviewAt?:number}
const descriptions:Record<string,string>={
  expire:'Referral deadline passed', request:'Requested a referral', accept:'Accepted referral', delegate:'Proposed Referrer 2',
  approveSecond:'Approved Referrer 2', propose:'Proposed HR', approve:'Approved HR delivery',
  decline:'Declined', reject:'Rejected application', withdraw:'Withdrew application',
  remind:'Sent reminder', hold:'Put on hold', resume:'Resumed review', screen:'Started screening',
  shortlist:'Shortlisted', interview:'Scheduled interview', offer:'Recorded offer',
  noShow:'Recorded interview no-show', attended:'Confirmed interview completed', hire:'Confirmed hire', close:'Closed case',
}
export function CaseHistory({id}:{id:number}) {
  const [expanded,setExpanded]=useState(false)
  const [entries,setEntries]=useState<Entry[]>([])
  const [pages,setPages]=useState<number[]>([])
  const before=pages.at(-1)
  const [more,setMore]=useState(false)
  const [error,setError]=useState(false)
  useEffect(()=>{
    if(!expanded)return
    let current=true
    request('/referrals/history?referral='+id+(before?'&before='+before:'')).then(r=>r.json()).then((page:Entry[])=>{
      if(!current)return
      setEntries(page.slice(0,10))
      setMore(page.length>10)
    }).catch(()=>{if(current){setError(true);setEntries([])}})
    return ()=>{current=false}
  },[id,before,expanded])
  return <details className="case-history" onToggle={e=>setExpanded(e.currentTarget.open)}>
    <summary className="cursor-pointer font-semibold">Case history</summary>
    {!entries.length && <p className="hint">{error?'History unavailable. Refresh to check access.':'No recorded actions yet.'}</p>}
    <ol>{entries.map(event=><li key={event.id}>
      <strong>{descriptions[event.action] ?? event.action}</strong>
      {event.stage==='delivered' && event.action==='propose' && ' · Delivered with advance consent'}
      {event.interviewAt && <div>Interview · {new Date(event.interviewAt).toLocaleString()}</div>}
      <div className="hint">{event.actor==='[system]'?'System':event.actor==='[hr]'?'HR':event.actor==='[referrer]'?'Another referrer':'@'+event.actor} · {new Date(event.at).toLocaleString()} · {stageLabels[event.stage]}</div>
    </li>)}</ol>
    {before && <button className="secondary" onClick={()=>setPages(pages.slice(0,-1))}>Newer activity</button>}
    {more && entries.length>0 && <button className="secondary" onClick={()=>{setMore(false);setPages([...pages,entries[entries.length-1].id])}}>Earlier activity</button>}
  </details>
}
