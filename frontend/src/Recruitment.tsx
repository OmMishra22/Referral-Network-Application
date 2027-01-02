import {Priority} from './Priority'
import {useEffect, useState, type ReactNode} from 'react'
import {ArrowUpRight, CalendarClock, ChevronRight, Clock3, ListChecks, LockKeyhole, Search, Send, Users} from 'lucide-react'
import {takeGuidedCase,post} from './api'
import {stageLabels, type Referral} from './memberInbox'
import './recruitment.css'

type Item=Referral & {rankScore?:number;credibility?:number;finalReferrer:string; priority:number; receivedAt:number; followUp:number|null}
type Queue={items:Item[]; totals:{total:number;due:number;today:number;offers:number;held:number};more:boolean}
type Save=(path:string,body:object,message:string)=>Promise<boolean>
const cards=[
  ['all','Open cases','total',Users],['due','Follow up','due',ListChecks],
  ['today','Interviews today','today',CalendarClock],['offer','Open offers','offers',Send],
  ['held','On hold','held',Clock3],
] as const
const steps=['delivered','screening','shortlisted','interview','offer']
const when=(time:number)=>new Date(time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
const dateValue=(time:number)=>{
  const date=new Date(time)
  return new Date(time-date.getTimezoneOffset()*60000).toISOString().slice(0,16)
}
function PrivateTools({item,save}:{item:Item;save:Save}) {
  const [at,setAt]=useState(item.followUp?dateValue(item.followUp):'')
  return <section className="private-tools">
    <h3><LockKeyhole size={16}/> Only you can see these settings</h3>
    <p className="hint my-2">Priority for all referrals from @{item.finalReferrer} · 5 is highest</p>
    <Priority key={item.finalReferrer+item.priority} peer={item.finalReferrer} value={item.priority}
      save={priority=>save('/hr/priority',{id:item.id,priority},'Referrer priority saved.')}/>
    <form className="mt-3" onSubmit={e=>{
      e.preventDefault()
      save('/hr/follow-up',{id:item.id,at:new Date(at).getTime()},'Private follow-up scheduled.')
    }}>
      <label>Next follow-up<input type="datetime-local" required value={at} onChange={e=>setAt(e.target.value)}/></label>
      <div className="flex flex-wrap gap-2 mt-2">
        <button className="secondary">Save follow-up</button>
        {item.followUp && <button className="secondary" type="button" onClick={()=>save('/hr/follow-up',
          {id:item.id,at:null},'Follow-up completed.')}>Mark done</button>}
      </div>
    </form>
  </section>
}

export function Recruitment({csrf,refresh,save,details,clear}:{csrf:string;refresh:number;save:Save;
  details:(item:Referral,close:()=>void,tools:ReactNode)=>ReactNode;clear:()=>void}) {
  const [search,setSearch]=useState('')
  const [filter,setFilter]=useState('all')
  const [page,setPage]=useState(0)
  const [data,setData]=useState<Queue>()
  const [selected,setSelected]=useState<number|undefined>(takeGuidedCase)
  const [error,setError]=useState(false)
  const [loading,setLoading]=useState(false)
  const [retry,setRetry]=useState(0)
  useEffect(()=>{
    let current=true
    setLoading(true)
    const timer=setTimeout(()=>{
      const day=new Date()
      const start=day.setHours(0,0,0,0)
      const end=day.setDate(day.getDate()+1)
      post('/hr/queue',csrf,JSON.stringify({start,end,filter,search,page})).then(r=>r.json()).then((queue:Queue)=>{
        if(!current)return
        setData(queue)
        setError(false)
        if(!queue.items.length && page>0)setPage(page-1)
        if(!queue.items.some(row=>row.id===selected))setSelected(undefined)
      }).catch(()=>{if(current){setError(true);setData(undefined)}}).finally(()=>{if(current)setLoading(false)})
    },search?180:0)
    return ()=>{current=false;clearTimeout(timer)}
  },[csrf,refresh,filter,search,page,retry])
  function choose(next:string){setPage(0);setFilter(next);setSelected(undefined)}
  const item=data?.items.find(row=>row.id===selected)
  const now=Date.now()
  return <section className="recruitment">
    <div className="between flex-wrap gap-3">
      <div><p className="eyebrow">{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p>
        <h2>Hiring desk</h2></div>
      <label className="recruit-search"><Search size={17}/><input type="search" maxLength={100}
        placeholder="Candidate, role or referrer" aria-label="Search hiring desk" value={search}
        onChange={e=>{setPage(0);setSearch(e.target.value)}}/></label>
    </div>
    <div className="work-counts">{cards.map(([key,label,count,Icon])=>
      <button key={key} aria-pressed={filter===key} onClick={()=>choose(key)}>
        <span><Icon size={17}/>{label}</span><b>{data?.totals[count]??'–'}</b><ArrowUpRight size={16}/>
      </button>)}</div>
    <div className="card work-list" aria-busy={loading}>
      <div className="between gap-3 flex-wrap"><h3>Recruitment queue</h3>
        <details className="hint"><summary className="cursor-pointer">How match rank works</summary>
          Your private priority contributes 70% after scaling 1–5 to 0–100. Referrer credibility contributes 30%.
          New referrers get the platform average. Newest delivery wins a tie. This orders referrals by source, not candidate ability.</details></div>
      <div className="lanes my-4">{['all',...steps].map(step=>
        <button key={step} aria-pressed={filter===step} onClick={()=>choose(step)}>
          {step==='all'?'All stages':step==='delivered'?'New':stageLabels[step]}</button>)}</div>
      {filter==='due' && <p className="hint mb-3">Includes overdue items and follow-ups through today in your local time.</p>}
      {error && <button className="secondary" onClick={()=>setRetry(x=>x+1)}>Retry loading queue</button>}
      {data?.items.map(row=>{
        const held=row.holdUntil && row.holdUntil>now
        return <div className="work-row" key={row.id}>
          <button className="person" onClick={()=>{clear();setSelected(row.id)}}><b>{row.candidateName}</b><small>{row.title} · #{row.id}</small></button>
          <span><b className="score">Priority {row.priority}</b><small>@{row.finalReferrer}</small>{row.rankScore!=null && <details className="rank-info"><summary>Match rank {row.rankScore}</summary>
            <small>70% × {(row.priority-1)*25} priority + 30% × {row.credibility==null?'platform average':row.credibility+' credibility'}. Only you see this ranking.</small></details>}</span>
          <span><b>{row.stage==='interview' && row.noShow?'No-show':row.stage==='interview' && row.attendedAt?'Interview completed':stageLabels[row.stage]}</b><small>{row.holdUntil ? held?'Held until '+when(row.holdUntil):'Hold ended · review' :
            row.stage==='interview' && row.interviewAt?when(row.interviewAt):'Received '+when(row.receivedAt)}</small></span>
          <span className={row.followUp && row.followUp<now?'danger':''}>{row.followUp ? 'Follow up' : 'Set follow-up'}
            <small>{row.followUp ? when(row.followUp) : 'Open case'}</small></span><ChevronRight size={17}/>
        </div>
      })}
      {!loading && data && !data.items.length && <div className="empty-work">
        <ListChecks size={28}/><b>{filter==='all' && !search?'No open applications':'No matching tasks'}</b>
        <p>{filter==='all' && !search?'Approved referrals will appear here. Review past decisions in Inbox.':'Change the filter or clear your search.'}</p>
        {(search || filter!=='all') && <button className="secondary" onClick={()=>{setSearch('');choose('all')}}>Clear filters</button>}
      </div>}
      {(page>0 || data?.more) && <div className="between mt-4">
        <button className="secondary" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>Page {page+1}
        <button className="secondary" disabled={!data?.more} onClick={()=>setPage(page+1)}>Next</button></div>}
    </div>
    {item && details(item,()=>setSelected(undefined),<PrivateTools key={item.id+'-'+item.followUp} item={item} save={save}/>)}
  </section>
}
