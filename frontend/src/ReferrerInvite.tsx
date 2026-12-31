import {useState, type SubmitEvent} from 'react'
import {post} from './api'
import {SearchSelect} from './SearchSelect'

export type Draft={id:number;company:number;title:string;claimant?:string;name?:string;connected:number;expires:number}
type Props={csrf:string;companies:{id:number;name:string}[];drafts:Draft[];review:(draft:Draft)=>void;
  refresh:()=>void;connections:()=>void}

export function ReferrerInvite({csrf,companies,drafts,review,refresh,connections}:Props) {
  const [index,setIndex]=useState(0)
  const page=Math.min(index,Math.max(0,Math.ceil(drafts.length/10)-1))
  const [link,setLink]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function create(event:SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form=event.currentTarget
    const data=new FormData(form)
    setBusy(true)
    setError('')
    setLink('')
    try {
      const result=await post('/invitations',csrf,JSON.stringify({action:'create',company:Number(data.get('company')),title:data.get('title')}))
      setLink(location.origin+'/login#referrer='+await result.text())
      refresh()
    } catch {setError('Could not create the link. Check the role and your pending invitations.')}
    finally {setBusy(false)}
  }
  async function cancel(id:number) {
    setBusy(true)
    try {
      await post('/invitations',csrf,JSON.stringify({action:'cancel',id}))
      setLink('')
      refresh()
    } catch {setError('Could not cancel. Refresh to check this invitation.')}
    finally {setBusy(false)}
  }
  return <fieldset disabled={busy} className="mt-5 grid gap-3 min-w-0">
    <details open={!!link}><summary className="cursor-pointer font-semibold">Invite referrer</summary>
    <p className="hint">One use · 7 days. Share the link privately. Check the account before sending. No application details travel with the link.</p>
    <form onSubmit={create} className="grid gap-3">
      <label>Target company<SearchSelect name="company" required defaultValue="">
        <option value="" disabled>Choose company</option>
        {companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</SearchSelect></label>
      <label>Role to refer for<input name="title" required maxLength={100}/></label>
      <button className="secondary">Create invitation link</button>
    </form>
    {link && <label>Copy this link now<input aria-label="Referrer invitation" readOnly value={link} onFocus={e=>e.target.select()}/></label>}
    </details>
    {error && <p role="alert">{error}</p>}
    {drafts.slice(page*10,page*10+10).map(d=><article className="panel-note grid gap-2" key={d.id}>
      <b>{d.title} · {companies.find(c=>c.id===d.company)?.name}</b>
      <small>Expires {new Date(d.expires).toLocaleString()}</small>
      {d.claimant ? <><strong>{d.name} (@{d.claimant})</strong>
        {d.connected ? <button className="secondary" onClick={()=>review(d)}>Review and send</button>
          : <button className="secondary" onClick={connections}>Verify connection</button>}</> : 'Waiting for a referrer'}
      <button className="danger" onClick={()=>cancel(d.id)}>Cancel referral invite</button>
    </article>)}
    {drafts.length>10 && <div className="between">
      <button disabled={!page} onClick={()=>setIndex(page-1)}>Previous</button>
      <button disabled={page*10+10>=drafts.length} onClick={()=>setIndex(page+1)}>Next</button>
    </div>}
  </fieldset>
}

export function ClaimInvite({claim}:{claim:(token:string)=>Promise<boolean>}) {
  const [token,show]=useState(sessionStorage.getItem('referrerInvite'))
  if(!token)return null
  function clear(){sessionStorage.removeItem('referrerInvite');show(null)}
  return <article className="card block-panel mb-4">
    <h2>Invited to refer someone?</h2>
    <p className="hint my-3">Continue only if you recognize the sender. They’ll see your name and username, and a connection request if needed. Their referral will appear in Inbox after they confirm and send it.</p>
    <button className="primary" onClick={async()=>{if(await claim(token))clear()}}>Request connection</button>
    <button className="secondary" onClick={clear}>Dismiss</button>
  </article>
}
