import {useEffect,useState} from 'react'
import {post} from './api'

type Result={name:string;role:string;company:string;at:number|null}
type Stage='hired'|'rejected'|'closed'

export function Outcomes({counts,csrf}:{counts:Record<Stage,number>;csrf:string}){
  const [stage,select]=useState<Stage>()
  const [page,setPage]=useState(0)
  const [data,setData]=useState<{items:Result[];more:boolean}>()
  const [error,setError]=useState(false)
  const total=stage?counts[stage]:0
  useEffect(()=>{
    if(!stage)return
    let live=true
    setData(undefined)
    setError(false)
    post('/referrals/outcomes',csrf,JSON.stringify({stage,page})).then(r=>r.json()).then(result=>{
      if(live)setData(result)
    }).catch(()=>{if(live)setError(true)})
    return ()=>{live=false}
  },[stage,page,csrf,total])
  return <section className="mb-5" aria-label="Referral outcomes">
    <p className="hint mb-2">Your referrals · Both referrer roles, all time</p>
    <div className="outcome-grid">{(['hired','rejected','closed'] as const).map(s=>
      <button className="card" key={s} aria-expanded={s===stage} onClick={()=>{
        setData(undefined);setPage(0);select(s===stage?undefined:s)
      }}><strong className="capitalize">{s}</strong><b>{counts[s]}</b></button>)}</div>
    {stage && <div className="panel-note mt-2" aria-live="polite">
      {error?'Could not load outcomes. Close and retry.':!data?'Loading…':!data.items.length?'No results yet.':
        data.items.map((row,i)=><div key={i} className="between flex-wrap py-2 gap-2">
          <div><b>{row.name}</b><p>{row.role} · {row.company}</p></div>
          <small>{row.at?new Date(row.at).toLocaleDateString():'Date unavailable'}</small>
        </div>)}
      {(page>0||data?.more)&&<div className="between">
        <button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>Page {page+1}
        <button disabled={!data?.more} onClick={()=>setPage(page+1)}>Next</button>
      </div>}
    </div>}
  </section>
}
