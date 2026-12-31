import { useEffect, useState } from 'react'
import { UserRoundPlus } from 'lucide-react'
import { request } from './api'

type Member = {peer:string;name:string}

export function Discovery({invite}:{invite:(peer:string)=>Promise<boolean>}) {
  const [query,setQuery]=useState('')
  const [pages,setPages]=useState([''])
  const cursor=pages[pages.length-1]
  const [items,setItems]=useState<Member[]>([])
  const [more,setMore]=useState(false)
  const [error,setError]=useState(false)
  const [busy,setBusy]=useState(false)
  const [refresh,setRefresh]=useState(0)
  useEffect(()=>{
    const controller=new AbortController()
    setBusy(true)
    setError(false)
    const timer=setTimeout(async()=>{
      try {
        const prefix=query.trim()
        const params=new URLSearchParams({prefix,after:cursor})
        const batch:Member[]=await (await request('/connections?'+params,{signal:controller.signal})).json()
        if(controller.signal.aborted)return
        if(cursor && !batch.length){setPages(p=>p.slice(0,-1));return}
        setItems(batch.slice(0,10))
        setMore(batch.length>10)
      } catch { if(!controller.signal.aborted)setError(true) }
      finally {if(!controller.signal.aborted)setBusy(false)}
    },cursor ? 0 : 220)
    return ()=>{clearTimeout(timer);controller.abort()}
  },[query,cursor,refresh])
  return <article className="card block-panel">
    <div className="between"><h2>Find people</h2><UserRoundPlus className="success"/></div>
    <label className="mt-4">Search by name or username
      <input type="search" value={query} maxLength={60} autoComplete="off" placeholder="Name or @username"
        onChange={e=>{setItems([]);setPages(['']);setQuery(e.target.value)}}/>
    </label>
    <p className="hint mt-3">Members can find your display name and username. Invites also share your headline.</p>
    <ul className="suggestions">{items.map(m=><li key={m.peer} className="flex items-center gap-3 py-3">
      <span aria-hidden className="initial">{m.name.slice(0,1).toUpperCase()}</span>
      <div className="grow min-w-0"><b>{m.name}</b><div className="hint">@{m.peer}</div></div>
      <button className="secondary" aria-label={'Connect with @'+m.peer} onClick={async()=>{
        if(await invite(m.peer))setRefresh(n=>n+1)
      }}>Connect</button>
    </li>)}</ul>
    {busy ? <p role="status">Finding members…</p> : error ?
      <button className="secondary" onClick={()=>setRefresh(x=>x+1)}>Retry search</button>
      : (more||cursor) ? <div className="between">
        <button disabled={!cursor} onClick={()=>setPages(pages.slice(0,-1))}>Previous</button>
        Page {pages.length}
        <button disabled={!more} onClick={()=>setPages([...pages,items[items.length-1].peer])}>Next</button>
      </div>
      : !items.length && <p className="hint mt-4">No new matches. Check your connections and pending invites.</p>}
  </article>
}
