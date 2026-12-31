import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck, ChevronRight } from 'lucide-react'
import { fictional, request, post } from './api'
import './bell.css'

const delivery = {
  SENT:'Sent to Mailpit',PENDING:'Mailpit queued',FAILED:'Mailpit failed · check SMTP port 1025',
  OFF:'Mailpit off at event time',SKIPPED:'Mail skipped · use @example.test in Profile'
}
type Notice = {kind:string;id:number;title:string;destination:'Workspace'|'Inbox'|'Connections'|'Profile';seen:boolean;at:number;delivery:keyof typeof delivery}

export function NotificationBell({csrf}:{csrf:string}) {
  const root=useRef<HTMLDivElement>(null)
  const [open,setOpen]=useState(false)
  const [page,setPage]=useState(0)
  const [tick,setTick]=useState(0)
  const [error,setError]=useState('')
  const [data,setData]=useState<{items:Notice[];more?:boolean;unread:number}>()
  useEffect(()=>{
    let current=true
    const refresh=()=>{if(!document.hidden)setTick(x=>x+1)}
    const timer=setInterval(refresh,30000)
    window.addEventListener('focus',refresh)
    document.addEventListener('visibilitychange',refresh)
    request('/notifications?page='+page).then(r=>r.json()).then(result=>{
      if(current){setData(result);setError('')}
    }).catch(()=>{if(current){setData(undefined);setError('Could not refresh notifications.')}})
    return ()=>{
      current=false
      clearInterval(timer)
      window.removeEventListener('focus',refresh)
      document.removeEventListener('visibilitychange',refresh)
    }
  },[page,tick])
  useEffect(()=>{
    function outside(e:PointerEvent){if(!root.current?.contains(e.target as Node))setOpen(false)}
    document.addEventListener('pointerdown',outside)
    return ()=>document.removeEventListener('pointerdown',outside)
  },[])
  async function follow(n:Notice) {
    try {
      if(!n.seen) await post('/notifications/read',csrf,JSON.stringify({id:n.id}))
      setOpen(false)
      setTick(x=>x+1)
      window.dispatchEvent(new CustomEvent('member-view',{detail:n.destination}))
    } catch {setError('Could not open this notification. Refresh and try again.')}
  }
  const unread=data?.unread ?? 0
  return <div className="notification-bell" ref={root} onKeyDown={e=>{
    if(e.key==='Escape'){setOpen(false);root.current?.querySelector('button')?.focus()}
  }}>
    <button className="theme" aria-expanded={open} aria-label={'Notifications, '+unread+' unread'}
      onClick={()=>{setOpen(!open);setPage(0);setTick(x=>x+1)}}>
      <Bell size={20}/>{unread>0 && <b>{unread>99?'99+':unread}</b>}
    </button>
    {open && <section className="notices card" aria-label="Notifications">
      <div className="between"><h2>Notifications</h2><span className="badge">{unread} unread</span></div>
      {error && <p role="alert">{error}</p>}
      {!error && data?.items.length===0 && <p className="hint"><CheckCheck size={18}/>No updates on this page</p>}
      {data?.items.map(n=><button className={n.kind==="HIRED"?"notice hired-alert":"notice"} key={n.id} onClick={()=>follow(n)}>
        <i aria-label={n.seen?'Read':'Unread'} className={n.seen?'':'unread'}/>
        <span>{n.title}<small>{new Date(n.at).toLocaleString()} · {n.destination}</small>{!fictional && <small>{delivery[n.delivery]}</small>}</span>
        <ChevronRight size={15}/>
      </button>)}
      {(page>0 || (data?.more??data?.items.length===10)) && <div className="between">
        <button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
        <button disabled={!(data?.more??data?.items.length===10)} onClick={()=>setPage(page+1)}>Next</button>
      </div>}
    </section>}
  </div>
}
