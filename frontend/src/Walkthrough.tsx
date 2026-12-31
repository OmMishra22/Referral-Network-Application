import {useState} from 'react'
import {Hiring,Professional} from './Workspace'
import {NotificationBell} from './NotificationBell'
import {selectSample} from './api'

const roles={asha:'Candidate',ben:'Referrer 1',noor:'Referrer 2',maya:'HR'}
export default function Walkthrough(){
  const [person,setPerson]=useState('asha')
  return <div className="walkthrough">
    <section className="card block-panel mb-5">
      <div className="between gap-2">
        <p className="eyebrow">Fictional cases · Changes last until reload</p>
        <NotificationBell key={person} csrf="fictional"/>
      </div>
      <p className="hint my-2">Switch people to follow a request. Try Inbox for consent or HR for the hiring desk. Scores are illustrative. Use fictional details only.</p>
      <div className="sample-roles">{Object.entries(roles).map(([key,label])=>
        <button className="secondary" key={key} aria-pressed={person===key} onClick={()=>{
          selectSample(key);setPerson(key)
        }}>{label} · @{key}</button>)}
        <button className="success" onClick={()=>location.reload()}>Reset cases</button></div>
    </section>
    {person==='maya'?<Hiring csrf="fictional" company={1} members/>:<Professional key={person} csrf="fictional" members/>}
  </div>
}
