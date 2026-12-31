import { useEffect, useState, type SubmitEvent } from 'react'
import { Bell, Building2, Check, History, KeyRound, RefreshCw, ShieldCheck, UserPlus, X } from 'lucide-react'
import { ApiError, logout, post, request } from './api'
import './admin.css'

type Grants = {review:boolean;manage:boolean;audit:boolean}
type Account = Grants & {username:string;enabled:boolean;rotate:boolean;version:number}
type Applicant = {username:string;name:string;company:string;companyId:number;version:number}
type Entry = {id:number;actor:string;operation:string;target:string;company:string|null;occurred:number}
type Overview = {pending:number;username:string;review:boolean;manage:boolean;viewAudit:boolean;rotate:boolean;
  requests:Applicant[]; accounts:Account[]; audit:Entry[]}
type Submit = (path:string,body:object,notice:string)=>Promise<boolean>

function Permissions({account}:{account?:Account}) {
  return <fieldset className="admin-grants">
    <legend>Permissions</legend>
    <label><input type="checkbox" name="review" defaultChecked={account?.review ?? true}/>Review HR requests</label>
    <label><input type="checkbox" name="manage" defaultChecked={account?.manage}/>Manage admins</label>
    <label><input type="checkbox" name="audit" defaultChecked={account?.audit}/>Read audit history</label>
  </fieldset>
}

function AccountForm({account,send}:{account?:Account;send:Submit}) {
  const [error,setError]=useState('')
  async function save(e:SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const form=e.currentTarget
    const data=new FormData(form)
    const grants={review:data.has('review'),manage:data.has('manage'),audit:data.has('audit')}
    if (!Object.values(grants).some(Boolean)) return setError('Select at least one permission.')
    setError('')
    const ok=await send('account',{...grants,username:account?.username ?? 'admin.'+data.get('handle'),
      version:account?.version,action:account?'edit':'create',password:data.get('password')},
      account?'Permissions saved. The admin must sign in again.':'Admin created. Share the temporary password privately.')
    if (ok && !account) form.reset()
  }
  return <form className="grid gap-4" onSubmit={save}>
    {!account && <>
      <label>Admin username<span className="admin-prefix"><b>admin.</b>
        <input name="handle" required pattern="[a-z][a-z0-9_]{1,25}" maxLength={26} autoComplete="off" placeholder="reviewer"/></span>
      </label>
      <label>Temporary password<input name="password" type="password" minLength={15} required autoComplete="new-password"/></label>
      <p className="hint">Use 15 or more characters, up to 72 UTF-8 bytes. The admin must replace this password at first sign-in.</p>
    </>}
    <Permissions account={account}/>
    {error && <p role="alert">{error}</p>}
    <button className="primary">{account ? 'Save permissions' : 'Create admin'}</button>
  </form>
}

function Accounts({data,send}:{data:Overview;send:Submit}) {
  return <div className="grid md:grid-cols-2 gap-5 items-start">
    <article className="card block-panel"><h2>Administrators</h2>
      <p className="hint mt-2">Only another manager can change your access. Disabled accounts retain their history.</p>
      <ul className="mt-4">{data.accounts.slice(0,10).map(a => <li key={a.username+a.version} className="py-4">
        <div className="between"><b>{a.username}</b><span className="badge">{!a.enabled?'Disabled':a.rotate?'First sign-in':'Active'}</span></div>
        <p className="hint mt-2">{[a.review && 'HR review',a.manage && 'Admin management',a.audit && 'Audit history'].filter(Boolean).join(' · ')}</p>
        {a.username!==data.username && <>
          <details className="mt-3"><summary>Edit permissions</summary><AccountForm account={a} send={send}/></details>
          <button className="secondary mt-3" onClick={()=>{
            const action=a.enabled?'disable':'enable'
            if(confirm('Confirm '+action+' for '+a.username+'?'))
              send('account',{action,username:a.username,version:a.version},'Admin access updated.')
          }}>{a.enabled?'Disable':'Enable'}</button>
        </>}
      </li>)}</ul>
    </article>
    <article className="card block-panel"><h2 className="mb-5">Add administrator</h2><AccountForm send={send}/></article>
  </div>
}

export default function Admin({csrf}:{csrf:string}) {
  const [data,setData]=useState<Overview>()
  const [reload,setReload]=useState(0)
  const [tab,setTab]=useState('')
  const [page,setPage]=useState(0)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const [busy,setBusy]=useState(false)
  const refresh=()=>setReload(x=>x+1)
  useEffect(()=>{
    let valid=true
    const timer=setInterval(()=>{if(!document.hidden)refresh()},30000)
    request('/admin/overview?page='+page).then(r=>r.json()).then((value:Overview)=>{
      if(valid)setData(value)
    }).catch(()=>{if(valid){setData(undefined);setError('Access changed or unavailable. Reload and sign in again.')}})
    return ()=>{valid=false;clearInterval(timer)}
  },[page,reload])
  const send:Submit=async(path,body,success)=>{
    if (busy) return false
    setBusy(true);setError('');setNotice('')
    try {
      await post('/admin/'+path,csrf,JSON.stringify(body))
      if(path==='password') {
        await logout(csrf).catch(()=>{})
        location.replace('/login')
      } else setNotice(success)
      refresh()
      return true
    } catch(e) {
      setError(e instanceof ApiError && e.status===409?'This request changed, the username is taken or the action would remove required admin access.':
        'Check your permissions and entries. Passwords must contain at least 15 characters and fit 72 UTF-8 bytes.')
      refresh()
      return false
    } finally {setBusy(false)}
  }
  if(!data)return error?<p role="alert">{error}</p>:<p role="status">Loading administration…</p>
  const options=[
    {id:'requests',label:'HR requests',icon:Building2,show:data.review},
    {id:'accounts',label:'Administrators',icon:UserPlus,show:data.manage},
    {id:'audit',label:'Audit history',icon:History,show:data.viewAudit},
    {id:'password',label:'Password',icon:KeyRound,show:true}
  ].filter(x=>x.show)
  const current=tab||options[0].id
  function select(id:string){if(page!==0)setData(undefined);setTab(id);setPage(0);setNotice('');setError('');refresh()}
  const count=current==='audit'?data.audit.length:current==='requests'?data.requests.length:data.accounts.length
  return <section className="workspace w-full admin">
    <div className="between mb-6">
      <div><p className="eyebrow">Administration · {data.username}</p><h1>Access management</h1></div>
      <div className="flex gap-2">
        {data.review && <button className="secondary" onClick={()=>select('requests')}><Bell size={17}/>{data.pending} pending</button>}
        <button className="theme" aria-label="Refresh admin area" onClick={refresh}><RefreshCw size={17}/></button>
      </div>
    </div>
    <div className="report-nav">{options.map(x=><button key={x.id} aria-pressed={current===x.id} onClick={()=>select(x.id)}>
      <x.icon size={17}/>{x.label}</button>)}</div>
    {error && <p role="alert" className="mb-4">{error}</p>}
    {notice && <p role="status" className="success mb-4">{notice}</p>}
    <fieldset disabled={busy} className="min-w-0">
      {current==='requests' && <article className="card block-panel">
        <h2>HR access requests</h2>
        <p className="muted mt-2">This grants pilot HR access at the next sign-in. Review the applicant and company. This action does not verify company registration, mailbox control or employer authorization.</p>
        {!data.requests.length && <p className="admin-empty"><ShieldCheck/>No pending requests here.</p>}
        <ul className="mt-5">{data.requests.slice(0,10).map(r=><li className="between py-5" key={r.username}>
          <div><strong>{r.name}</strong> <span className="hint">@{r.username}</span><p>{r.company}</p></div>
          <div className="flex gap-2">
            {['approve','decline'].map(action=><button className={'secondary '+(action==='approve'?'approve':'')} key={action}
              onClick={()=>{
                if (confirm((action==='approve'?'Approve':'Decline')+' HR access for @'+r.username+' at '+r.company+'?'))
                  send('request',{username:r.username,company:r.companyId,version:r.version,action},
                    action==='approve'?'Approved. The member can now sign in as HR.':'Request declined. The account stays Professional.')
              }}>{action==='approve'?<><Check size={16}/>Approve</>:<><X size={16}/>Decline</>}</button>)}
          </div>
        </li>)}</ul>
      </article>}
      {current==='accounts' && <Accounts data={data} send={send}/>}
      {current==='audit' && <article className="card block-panel">
        <h2 className="mb-4">Audit history</h2>
        <ol>{data.audit.slice(0,10).map(a=><li key={a.id} className="py-4 between"><div><strong>{a.operation}</strong>
          <p className="hint">{a.actor} → {a.target} {a.company && ' · '+a.company}</p></div>
          <small>{new Date(a.occurred).toLocaleString()}</small></li>)}</ol>
      </article>}
      {current==='password' && <article className="card block-panel max-w-lg">
        <h2>{data.rotate?'Replace your temporary password':'Change password'}</h2>
        <p className="hint my-4">Use 15 or more characters, up to 72 UTF-8 bytes. Sign in again after saving.</p>
        <form className="grid gap-4" onSubmit={e=>{
          e.preventDefault()
          send('password',Object.fromEntries(new FormData(e.currentTarget)),'')
        }}>
          <label>Current password<input name="current" required type="password" autoComplete="current-password"/></label>
          <label>New password<input name="password" minLength={15} required type="password" autoComplete="new-password"/></label>
          <button className="primary">Save and sign out</button>
        </form>
      </article>}
      {current!=='password' && (page>0||count>10) && <div className="flex items-center gap-2 mt-4">
        <button className="secondary" onClick={()=>setPage(page-1)} disabled={!page}>Previous</button>
        Page {page+1}<button className="secondary" onClick={()=>setPage(page+1)} disabled={count<=10}>Next</button>
      </div>}
    </fieldset>
  </section>
}
