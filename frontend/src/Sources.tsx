import {useEffect,useState} from 'react'
import {post} from './api'
import {VerificationGuide} from './CheckDetails'

type Source={peer:string;name:string;priority:number;discoverable?:boolean;credibility?:number;rankScore?:number}
type Props={csrf:string;refresh:number;command:(path:string,data:object,message:string)=>Promise<boolean>}

export function Sources({csrf,refresh,command}:Props){
  const [discover,setDiscover]=useState(false)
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
    <p className="eyebrow">Only you can see your priorities</p>
    <h2 className="my-2">{discover?'Discover referrers':'Professional connections'}</h2>
    <div className="lanes mb-3">{['Connected','Discover'].map((label,i)=>
      <button key={label} aria-pressed={discover===!!i} onClick={()=>{
        if(discover!==!!i){setDiscover(!!i);setPriority(0);setPage(0);setQuery('');setData(undefined)}
      }}>{label}</button>)}</div>
    <details className="hint mb-4">
      <summary className="cursor-pointer">How is this ordered?</summary>
      {discover?'Opted-in professionals by credibility alone.':'70% private priority (1–5 scaled to 0–100) and 30% credibility.'}
      {' '}New and private scores use the platform average. New means fewer than 5 decisions or 3 candidates.
      Screening progression earns up to 20 points, completed interviews 20, hires 10 and on-time replies 30.
      Each rate includes five observations at the platform average. Verification adds zero points during the pilot.
    </details>
    <div className="panel-note mb-4">
      <p className="hint"><strong>Labels only.</strong> Work email and employment are unchecked for these professionals. Rank reflects referral history and your private priority on connected profiles.</p>
      <VerificationGuide/>
    </div>
    <label>Find a professional<input type="search" maxLength={60} placeholder="Name or @username" value={query}
      onChange={e=>{setQuery(e.target.value);setPage(0);setData(undefined)}}/></label>
    {!discover && <div className="lanes my-4" aria-label="Filter by priority" role="group">
      {[0,5,4,3,2,1].map(n=><button key={n} aria-pressed={priority===n}
        onClick={()=>{if(priority!==n){setPriority(n);setPage(0);setData(undefined)}}}>{n?'Priority '+n:'All priorities'}</button>)}
    </div>}
    {error?<p role="alert">Unable to load connections. Please refresh.</p>:!data?<p role="status">Searching…</p>:<>
      {!data.items.length && <p className="hint">No matching professionals.</p>}
      {data.items.map(c=><div className="between flex-wrap gap-3 py-3" key={c.peer}>
        <div><b>{c.name}</b> <small>@{c.peer}</small>
          <p className="hint">{c.credibility!=null?'Credibility '+c.credibility:discover||c.discoverable?'New':'Private · neutral baseline'}
          {!discover && c.rankScore!=null && ' · Rank '+c.rankScore}</p></div>
        {discover?<button className="secondary" onClick={()=>command('/connections',{action:'invite',peer:c.peer},'Connection requested.')}>Connect</button>:
        <div><div className="priority-scale">{[1,2,3,4,5].map(n=><button key={n} aria-pressed={c.priority===n}
          aria-label={'Priority '+n+' for '+c.peer}
          onClick={()=>command('/connections',{action:'priority',peer:c.peer,priority:n},'Priority updated.')}>{n}</button>)}</div>
          <button className="hint mt-2" onClick={()=>{if(confirm('Remove connection with @'+c.peer+'?'))command('/connections',{peer:c.peer,action:'remove'},'Connection removed.')}}>Remove connection</button></div>}
      </div>)}
      {(page>0||data.more)&&<div className="between"><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
        <button disabled={!data.more} onClick={()=>setPage(page+1)}>Next</button></div>}
    </>}
  </article>
}
