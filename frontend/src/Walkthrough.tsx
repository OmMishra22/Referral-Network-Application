import {useState} from 'react'
import {RotateCcw} from 'lucide-react'
import {Hiring,Professional} from './Workspace'
import {NotificationBell} from './NotificationBell'
import {selectSample} from './api'
import {SearchSelect} from './SearchSelect'

const roles={asha:'Candidate',ben:'Referrer 1',noor:'Referrer 2',maya:'HR'}
const steps=[
  {actor:'asha',id:2,label:'Approve consent',tip:'Product designer · Review the private HR handoff.'},
  {actor:'ben',id:1,label:'Vouch',tip:'Frontend engineer · Accept the request, choose HR and write a vouch.'},
  {actor:'maya',id:7,label:'Hire',tip:'QA engineer · Mark hired, then switch to Candidate to see the alert.'}
]

export default function Walkthrough(){
  const [view,setView]=useState({actor:'asha',id:0,revision:0})
  const step=steps.find(s=>s.id===view.id)
  function show(actor:string,id=0){
    selectSample(actor,id)
    setView({actor,id,revision:view.revision+1})
  }
  return <div className="walkthrough">
    <section className="card sample-switch">
      <div className="flex items-center gap-2">
        <SearchSelect value={view.actor} aria-label="Demo role" onPick={actor=>show(actor)}>
          {Object.entries(roles).map(([key,label])=><option key={key} value={key}>{label} · @{key}</option>)}
        </SearchSelect>
        <button className="theme" aria-label="Reset cases" onClick={()=>location.reload()}><RotateCcw size={17}/></button>
        <NotificationBell key={view.actor} csrf="fictional"/>
      </div>
      <nav aria-label="Guided demo with separate fictional cases">{steps.map((s,i)=>
        <button key={s.id} aria-label={'Step '+(i+1)+': '+s.label} aria-pressed={step===s} onClick={()=>show(s.actor,s.id)}>
          <b>{i+1}</b>{s.label}
        </button>)}</nav>
      <small className="hint">{step?.tip??'Separate examples · Sample scores · Reload to reset'}</small>
    </section>
    {view.actor==='maya'?<Hiring key={view.revision} csrf="fictional" company={1} members/>:<Professional key={view.revision} csrf="fictional" members/>}
  </div>
}
