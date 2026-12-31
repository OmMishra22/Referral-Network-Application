import {ConnectionMenu} from './ConnectionMenu'
import {Priority} from './Priority'
import {useEffect,useState} from 'react'
import {post} from './api'
import {VerificationGuide} from './CheckDetails'

type Source={peer:string;name:string;priority:number;company?:number;credibility?:number;rankScore?:number}
type Props={csrf:string;refresh:number;command:(path:string,data:object,message:string)=>Promise<boolean>}

export function Sources({csrf,refresh,command}:Props){
  const [discover,setDiscover]=useState(false)
  const [ratings,setRatings]=useState<Record<string,number>>({})
  const [query,setQuery]=useState('')
  const [priority,setPriority]=useState(0)
  const [page,setPage]=useState(0)
  const [data,setData]=useState<{items:Source[];more:boolean}>()
  const [error,setError]=useState(false)
  useEffect(()=>{
    let active=true
    const timer=setTimeout(()=>{
      post('/hr/sources',csrf,JSON.stringify({discover,search:query.trim(),priority:priority||null,page})).then(r=>r.json()).then(d=>{
        if(active){
          setData(d)
          setError(false)
          if(!d.items.length && page)setPage(page-1)
        }
      }).catch(()=>{if(active)setError(true)})
    },180)
    return ()=>{active=false;clearTimeout(timer)}
  },[discover,query,priority,page,csrf,refresh])
  return <article className="card block-panel mb-5">
    <h2 className="my-2">Connections</h2>
    <div className="lanes mb-3">{['Connected','Find people'].map((label,i)=>
      <button key={label} aria-pressed={discover===!!i} onClick={()=>{
        if(discover!==!!i){setDiscover(!!i);setPriority(0);setPage(0);setQuery('');setData(undefined)}
      }}>{label}</button>)}</div>
    <details className="hint mb-4">
      <summary className="cursor-pointer">How is this ordered?</summary>
      {discover?'Professionals by credibility. HR members can also connect.':'70% private priority (1–5 scaled to 0–100) and 30% credibility.'}
      {' '}New scores use the platform average. New means fewer than 5 decisions or 3 candidates.
      Screening progression earns up to 20 points, interview credit 20 (attended or an offer after a no-show), hires 10 and on-time replies 30.
      Each rate includes five observations at the platform average. Verification adds zero points during the pilot.
    <div className="mt-2">
      <p className="hint"><strong>Labels only.</strong> Work email and employment are unchecked for these professionals. Rank reflects referral history and your private priority on connected profiles.</p>
      <VerificationGuide/>
    </div>
    </details>
    <label>{discover?"Search members":"Find a professional"}<input type="search" maxLength={60} placeholder="Name or @username" value={query}
      onChange={e=>{setQuery(e.target.value);setPage(0);setData(undefined)}}/></label>
    {!discover && <label className="my-3">Filter by priority
      <input type="number" min={1} max={5} step={1} placeholder="All" style={{width:'5rem',marginLeft:8}}
        value={priority||''} onChange={e=>{
          if(e.target.validity.valid){setPriority(Number(e.target.value));setPage(0);setData(undefined)}
        }}/></label>}
    <p className="hint mt-2">Only you can see priority · 5 is highest</p>
    {error?<p role="alert">Unable to load connections. Please refresh.</p>:!data?<p role="status">Searching…</p>:<>
      {!data.items.length && <p className="hint">No matches. Try another name or username.</p>}
      {data.items.map(c=><div className="between flex-wrap gap-3 py-3" key={c.peer}>
        <div><b>{c.name}</b> <small>@{c.peer}</small>
          <p className="hint">{c.company?'HR':c.credibility!=null?'Credibility '+c.credibility:'New'}
          {!discover && c.rankScore!=null && ' · Rank '+c.rankScore}</p></div>
        {discover?<div className="flex gap-2 flex-wrap items-center">
          {!c.company && <Priority peer={c.peer} value={ratings[c.peer]??3} choose={n=>setRatings({...ratings,[c.peer]:n})}/>}
          <button className="secondary" disabled={ratings[c.peer]===0} onClick={()=>command('/connections',
            {action:'invite',peer:c.peer,priority:c.company?undefined:ratings[c.peer]??3},'Connection requested.')}>Connect</button>
        </div>:<div><Priority key={c.priority} peer={c.peer} value={c.priority}
          save={priority=>command('/connections',{action:'priority',peer:c.peer,priority},'Priority updated.')}/>
          <ConnectionMenu peer={c.peer} remove={()=>command('/connections',{peer:c.peer,action:'remove'},'Connection removed.')}/></div>}
      </div>)}
      {(page>0||data.more)&&<div className="between"><button disabled={!page} onClick={()=>{setData(undefined);setPage(page-1)}}>Previous</button>Page {page+1}
        <button disabled={!data.more} onClick={()=>{setData(undefined);setPage(page+1)}}>Next</button></div>}
    </>}
  </article>
}
