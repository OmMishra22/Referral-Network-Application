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
  attended:'Confirmed interview completed', hire:'Confirmed hire', close:'Closed case',
}
export function CaseHistory({id}:{id:number}) {
  const [entries,setEntries]=useState<Entry[]>([])
  const [before,setBefore]=useState<number>()
  const [more,setMore]=useState(false)
  const [error,setError]=useState(false)
  useEffect(()=>{
    let current=true
    request('/referrals/history?referral='+id+(before?'&before='+before:'')).then(r=>r.json()).then((page:Entry[])=>{
      if(!current)return
      setEntries(old=>before?[...old,...page]:page)
      setMore(page.length===20)
    }).catch(()=>{if(current){setError(true);setEntries([])}})
    return ()=>{current=false}
  },[id,before])
  return <section className="case-history">
    <h3>Case history</h3>
    {!entries.length && <p className="hint">{error?'History unavailable. Refresh to check access.':'No recorded actions yet.'}</p>}
    <ol>{entries.map(event=><li key={event.id}>
      <strong>{descriptions[event.action] ?? event.action}</strong>
      {event.stage==='delivered' && event.action==='propose' && ' · Delivered with advance consent'}
      {event.interviewAt && <div>Interview · {new Date(event.interviewAt).toLocaleString()}</div>}
      <div className="hint">{event.actor==='[system]'?'System':event.actor==='[hr]'?'HR':event.actor==='[referrer]'?'Another referrer':'@'+event.actor} · {new Date(event.at).toLocaleString()} · {stageLabels[event.stage]}</div>
    </li>)}</ol>
    {more && entries.length>0 && <button className="secondary" onClick={()=>{setMore(false);setBefore(entries.at(-1)?.id)}}>Earlier activity</button>}
  </section>
}
