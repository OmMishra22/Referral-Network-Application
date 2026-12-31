import {useEffect,useState} from 'react'
import {Clock3, TrendingUp} from 'lucide-react'
import {post} from './api'

const labels={received:'Received',reviewed:'Reviewed',shortlisted:'Shortlisted',interviewed:'Interviewed',hired:'Hired',rejected:'Rejected'}
type Stats=Record<keyof typeof labels,number> & {averageMs:number|null}

function duration(ms:number|null){
  if(ms===null)return '—'
  if(ms<60000)return '<1 min'
  return ms<3600000?Math.round(ms/60000)+' min':ms<86400000?(ms/3600000).toFixed(1)+' h':(ms/86400000).toFixed(1)+' days'
}

export function HiringReport({csrf,start,end}:{csrf:string;start:number;end:number}){
  const [stats,setStats]=useState<Stats>()
  const [failed,setFailed]=useState(false)
  const [retry,setRetry]=useState(0)
  useEffect(()=>{
    let active=true
    post('/hr/report',csrf,JSON.stringify({start,end})).then(r=>r.json()).then(result=>{
      if(active)setStats(result)
    }).catch(()=>{if(active)setFailed(true)})
    return ()=>{active=false}
  },[start,end,csrf,retry])
  if(!stats)return failed?<button className="secondary" onClick={()=>{setFailed(false);setRetry(x=>x+1)}}>Retry hiring report</button>:<p role="status">Loading hiring report…</p>
  return <article className="card block-panel mb-5">
    <p className="eyebrow">Hiring outcomes · Your deliveries</p>
    <h2 className="my-2">From referral to hire</h2>
    <p className="hint">Applications received in this period, tracked through today. Withdrawals excluded. The task filter applies to activity only.</p>
    <div className="hiring-stats">
      <div>{(Object.keys(labels) as (keyof typeof labels)[]).map(k=>
        <div key={k} className="stage-meter">
          <span>{labels[k]}</span>
          <div><i style={{width:(stats.received?100*stats[k]/stats.received:0)+'%',background:k==='rejected'?'#cb725a':k==='hired'?'#07976f':undefined}}/></div>
          <b>{stats[k]}</b>
        </div>)}</div>
      <div className="hiring-kpis">
        <div><TrendingUp size={20}/>Hire conversion<b>{stats.received?(100*stats.hired/stats.received).toFixed(1)+'%':'—'}</b>Hired ÷ received</div>
        <div><Clock3 size={20}/>Average time to hire<b>{duration(stats.averageMs)}</b>HR delivery to confirmed hire</div>
      </div>
    </div>
    <p className="hint">{stats.received?'Reviewed includes a screening action or a decision. Shortlists and completed interviews count once per application. Stages can be skipped.':'No deliveries in this period. Try a previous week or a full month.'}</p>
  </article>
}
