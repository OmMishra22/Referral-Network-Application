import {ConnectionMenu} from './ConnectionMenu'
import {Outcomes} from './Outcomes'
import {Priority} from './Priority'
import {ReferrerInvite,ClaimInvite,type Draft} from './ReferrerInvite'
import { CheckDetails, VerificationGuide } from './CheckDetails'
import { Sources } from './Sources'
import { Recruitment } from './Recruitment'
import { CaseHistory } from './CaseHistory'
import { SearchSelect } from './SearchSelect'
import { Documents, download } from './Documents'
import { InboxBoard } from './InboxBoard'
import type { Group } from './inbox'
import { memberRows, stageLabels, type Referral } from './memberInbox'
import { ProfilePanel } from './ProfilePanel'
import { InviteCard, TestEmail } from './Members'
import { Discovery } from './Discovery'
import Career from './Career'
import { useRef, useEffect, useState, type ReactNode, type SubmitEvent } from 'react'
import { UserRound, Inbox, LayoutGrid, ChartNoAxesColumn, UserRoundPlus, Send, RefreshCw, X, Check } from 'lucide-react'
import { takeGuidedCase, fictional, ApiError, request, post } from './api'
import { Reports } from './ReportPanel'
import './network.css'

type Contact = {
  priority?:number; peer: string; name: string; headline: string; company: number | null
  status: 'accepted' | 'incoming' | 'sent'
}
type Network = {
  more?:Record<string,boolean>;outcomes:{hired:number;rejected:number;closed:number}
  invitations:Draft[]; username: string; email:string; resume: string; connections: Contact[]; companies: {id: number; name: string}[]
  roles: {id: number; company: number; title: string}[]; cases: Referral[]
}
function conflictMessage(path:string,data:object,code?:string) {
  if(path==='/invitations')return 'Link unavailable. It may be expired, cancelled or already claimed. Check pending connections.'
  if (path==='/connections') return 'action' in data && data.action==='invite'
    ? 'You already have a connection or pending invite with this member.'
    : 'This connection or invitation has changed. Check your network.'
  switch (code) {
    case 'reserved': return 'Already in process'
    case 'duplicate_request': return 'You already have an open request for this role, company and referrer.'
    case 'reverse': return 'A referral in the opposite direction is blocked for six months after HR delivery.'
    case 'inactive': return 'Only active applications can be withdrawn.'
    default: return 'This action is no longer available. Check the case status and hold details.'
  }
}

type Command = (path: string, data: object, success: string) => Promise<boolean>
function People({ data, command }: {data: Network; command: Command}) {
  const [ratings,setRatings]=useState<Record<string,number>>({})
  return <article className="card block-panel">
    <div className="between gap-2"><h2>My network</h2><UserRoundPlus className="success"/></div>
    <p className="hint my-3">Your username is <b>@{data.username}</b>. Manage invitations and accepted connections here.</p>
    {!data.connections.length && <p className="panel-note">No invitations or other connections on this page.</p>}
    <ul className="mt-4">{data.connections.map(c => <li key={c.peer} className="py-3 flex flex-wrap items-center gap-2">
      <div className="grow"><b>{c.name}</b> <small>@{c.peer}</small>
        <div className="hint">{c.headline}</div>
        {c.company && <div className="success text-sm">HR · {data.companies.find(x => x.id === c.company)?.name}</div>}
      </div>
      {c.priority!=null && c.status==='incoming' &&
        <Priority peer={c.peer} value={ratings[c.peer]??c.priority} choose={n=>setRatings({...ratings,[c.peer]:n})}/>}
      {c.status === 'incoming' ? <div className="flex gap-2">{['accept','decline'].map(action =>
        <button className="secondary capitalize" disabled={action==='accept' && ratings[c.peer]===0} key={action} onClick={() => command('/connections',
          {peer:c.peer,action,priority:action==='accept'?ratings[c.peer]:undefined}, action === 'accept' ? 'Connected.' : 'Request declined.')}>{action === 'accept' ? 'Accept' : 'Decline'}</button>)}</div>
        : c.status === 'sent' ? <button className="secondary" onClick={() =>
          command('/connections',{peer:c.peer,action:'cancel'},'Invitation cancelled.')}>Cancel invite</button>
        : <ConnectionMenu peer={c.peer} remove={()=>command('/connections',{peer:c.peer,action:'remove'},'Connection removed.')}/>}
    </li>)}</ul>
  </article>
}

function Ask({data,command,draft,reset}: {data:Network;command:Command;draft?:Draft;reset:()=>void}) {
  const [company,setCompany] = useState(draft?.company??data.companies[0]?.id)
  const [job,setJob] = useState('')
  const people = data.connections.filter(c => !c.company && c.status === 'accepted')
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    if (await command('/referrals', { invitation:draft?.id,referrer:draft?.claimant??fields.get('referrer'),title:draft?.title??fields.get('title'),
      link:fields.get('link'),note:fields.get('note'),company, job:job ? Number(job) : null,
      share:true, allowHidden:true, advance:fields.get('consent')==='advance',email:fields.get('consent')==='advance'?data.email:null,
      revision:fields.has('attached') ? data.resume : null },'Request sent to your referrer.')) {
      reset()
      form.reset()
      setJob('')
    }
  }
  return <article className="card block-panel">
    <div className="between"><h2>Ask for a referral</h2><Send size={21} className="success"/></div>
    {!draft && !people.length ? <p className="panel-note mt-4">No accepted professional on this page. Check another connections page or connect with someone who knows your work.</p> :
      <form className="grid gap-4 mt-4" onSubmit={submit}>
        {draft ? <div className="panel-note">
          <strong>Confirm {draft.name} (@{draft.claimant})</strong>
          <p>{draft.title} · {data.companies.find(x=>x.id===company)?.name}</p>
          <button type="button" className="secondary" onClick={reset}>Back to regular request</button>
        </div> : <>
        <label>Referrer<SearchSelect name="referrer" required defaultValue="">
          <option value="" disabled>Choose a connection</option>
          {people.map(c => <option key={c.peer} value={c.peer}>{c.name} (@{c.peer})</option>)}</SearchSelect></label>
        <label>Company<SearchSelect value={company} onPick={value => {setCompany(Number(value));setJob('')}}>
          {data.companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</SearchSelect></label>
        <label>Vacancy<SearchSelect value={job} onPick={value => setJob(value)}>
          <option value="">No listing or external vacancy</option>
          {data.roles.filter(r => r.company === company).map(r =>
            <option key={r.id} value={r.id}>RN-{r.id} · {r.title}</option>)}</SearchSelect></label>
        {!job && <>
          <label>Target role<input name="title" required maxLength={100} placeholder="e.g. Backend engineer"/></label>
          <label>External job link (optional)<input name="link" type="url" pattern="https://.+" placeholder="https://" maxLength={500}/></label>
        </>}
        </>}
        <label>Application note · shared with reviewers<textarea name="note" maxLength={600} rows={3} placeholder="Why this role? Include relevant skills and experience."/></label>
        {data.resume && <label><span className="flex items-center gap-2">
          <input type="checkbox" name="attached" value={data.resume} key={data.resume}/>Attach my current résumé
        </span><span className="hint">Everyone authorized on this application can download the attached PDF. Later uploads won’t change this copy.</span></label>}
        <fieldset className="panel-note">
          <legend className="font-semibold">Sharing for this application</legend>
          <p className="hint">Sending shares your name, username, role, note, job details, career profile and selected PDF with Referrer 1. Review your Profile before sending. After a hiring decision, both participating referrers can still see your name, role, company, result and date. Only HR receives your contact email. Your profile mobile stays private.</p>
          <label className="choice-row"><input type="radio" name="consent" value="review" defaultChecked/>
            <span>Review each handoff<small className="block hint">Approve each recipient separately. A referrer may keep the next person’s identity private. You can decline the handoff.</small></span></label>
          <label className="choice-row"><input type="radio" name="consent" value="advance" disabled={!data.email}/>
            <span>Approve this route in advance<small className="block hint">Allow one optional connected second referrer and one approved HR member at {data.companies.find(x=>x.id===company)?.name} to receive the same application without another prompt, even if the forwarding member hides their identities.
              {data.email ? ' HR gets '+data.email+'.' : ' Add an email in Profile to enable.'}</small></span></label>
        </fieldset>
        <button className="primary">Send referral request</button>
      </form>}
  </article>
}

function CaseCard({item:c, data,command,close,error,message,tools,peoplePager}: {
  item:Referral;peoplePager?:ReactNode;tools?:ReactNode;data:Network;command:Command;close:()=>void;error:string;message:string
}) {
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el=dialog.current!
    el.showModal()
    return () => el.close()
  },[])
  const candidate = c.candidate === data.username
  const referrer = c.referrer === data.username
  const second = c.second === data.username
  const [via,setVia]=useState(false)
  const reviewing = ['delivered','screening','shortlisted','interview','offer'].includes(c.stage)
  const active = ['requested','accepted','handoff','invited','routing','proposed'].includes(c.stage) || reviewing
  const assigned = (referrer && ['requested','accepted'].includes(c.stage)) ||
    (second && ['invited','routing'].includes(c.stage)) || (c.recipient === data.username && reviewing)
  const delegating=referrer && via
  const contacts = data.connections.filter(p => p.status==='accepted' && p.peer!==c.candidate &&
    p.peer!==c.referrer && (delegating ? !p.company : p.company===c.company))
  function act(action:string, extra:object = {}) {
    return command('/referrals/act',{id:c.id,action,...extra},'Referral updated.')
  }
  const button = (action:string,label:string,danger=false) =>
    <button className={danger ? 'secondary danger' : 'secondary'} onClick={() => act(action)}>{label}</button>
  function propose(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields=new FormData(event.currentTarget)
    act(delegating?'delegate':'propose',{...Object.fromEntries(fields),hide:fields.has('hide')})
  }
  const held = c.holdUntil && c.holdUntil > Date.now()
  const path = [
    [c.candidateName || '@'+c.candidate,'Candidate'],
    ['@'+c.referrer,'Referrer 1'],
    ...(c.second ? [[c.secondName || '@'+c.second,'Referrer 2']] : []),
    ...(c.recipient ? [[c.recipientName || '@'+c.recipient, reviewing || ['rejected','closed','hired'].includes(c.stage) ? 'HR · received' : 'HR · no access']] : [])
  ]
  return <dialog className="case-dialog member-case" ref={dialog} aria-labelledby="case-heading" onCancel={close}>
    <div className={'grid gap-4 '+(candidate && ['proposed','handoff'].includes(c.stage)?'decision-scroll':'')}>
    <div className="between flex-wrap gap-2">
      <p className="eyebrow">#{c.id} · {candidate ? 'My application' : referrer ? 'Referrer 1' : second ? 'Referrer 2' : 'Hiring'}</p>
      <button aria-label="Close case" onClick={close}><X size={20}/></button>
    </div>
    <h2 id="case-heading">{!candidate && c.candidateName + ' · '}{c.title}</h2>
    <div className="between">
      <span>{data.companies.find(x => x.id === c.company)?.name}</span>
      <span className="badge">{stageLabels[c.stage]}</span>
    </div>
    {active && <div className="steps" aria-label="Application progress">
      {['Request','Vouch','Handoff','HR review'].map((label,index) => {
        const step = reviewing ? 3 : c.stage==='requested'?0:c.stage==='accepted'?1:2
        return <span key={label} data-complete={step >= index} aria-current={step===index ? 'step' : undefined}>{label}</span>
      })}
    </div>}
    {error && <p role="alert">{error}</p>}
    {message && <p role="status" className="success">{message}</p>}
    <div>
      <h3>Referral path</h3>
      <ol className="path">{path.map(([name,role],index) => {
        const done = index===0 || (index===1 && !!c.vouch) || role==='HR · received'
          || (role==='Referrer 2' && (c.stage==='routing' || !!c.recipient))
        return <li key={role}><span className={done ? 'complete' : ''}>{done ? <Check size={16}/> : index+1}</span>
          <strong>{name}</strong><small>{role}</small></li>
      })}</ol>
    </div>
    <div>
      <b>{c.candidateName} (@{c.candidate})</b> via @{c.referrer}
      {c.job && <span> · Vacancy RN-{c.job}</span>}
      {c.link && <p><a rel="noreferrer" target="_blank" href={c.link}>{c.link}</a></p>}
      <p className="whitespace-pre-wrap mt-2">{c.note}</p>
    </div>
    {c.career && <details className="panel-note"><summary className="cursor-pointer font-semibold">Submitted career profile</summary>
      <p className="mt-3 whitespace-pre-wrap">{c.career}</p></details>}
    {c.advance && <p className="hint">Advance consent for this application{candidate && c.approvedEmail ? ' · HR email '+c.approvedEmail : ''}</p>}
    {c.second && <div className="panel-note">
      <p className="eyebrow">Referrer 2</p><b>{c.second==='[referrer]'?'Another referrer · identity private':c.secondName+' (@'+c.second+')'}</b>
      <p className="hint">{c.secondHeadline}</p>
      {!c.recipient && c.vouch && <p className="mt-2 whitespace-pre-wrap">Vouch from @{c.referrer} · {c.vouch}</p>}
      {candidate && c.stage==='handoff' && <p className="mt-3">Approval shares this application, career details, vouch and any selected PDF with {c.second==='[referrer]'?'a connected second referrer whose identity is private':'@'+c.second}. You will review HR separately.</p>}
    </div>}
    {Boolean(c.attached) && <button className="secondary" onClick={() => download(c.id)}>Download attached résumé</button>}
    {c.recipient && <div className="panel-note">
      <p className="eyebrow">{reviewing||['hired','closed','rejected'].includes(c.stage)?'Sent to HR':'HR recipient'} · {data.companies.find(x => x.id === c.company)?.name}</p>
      <strong>{c.recipient==='[hr]'?'HR · identity private':c.recipientName+' (@'+c.recipient+')'}</strong>
      <p className="hint">{c.recipientHeadline}</p>
      {c.vouch?<p className="mt-3 whitespace-pre-wrap"><b>Vouch from @{c.referrer}</b> · {c.vouch}</p>:<p className="hint">Vouch withheld to protect the private handoff.</p>}
      {candidate && <><p className="hint mt-2"><b>Labels only.</b> {fictional?'Fictional example · Company and workplace checks are simulated.':'Pilot role only · Company identity and hiring authority have not been independently verified.'}</p><VerificationGuide/></>}
      {c.contactEmail && <p className="mt-3">Candidate email · <a className="success underline"
        href={'mailto:'+encodeURIComponent(c.contactEmail).replace('%40','@')}>{c.contactEmail}</a></p>}
      {candidate && c.stage === 'proposed' && <p className="mt-3">{data.email ?
        <>Approval sends your application, vouch, any selected PDF and <strong>{data.email}</strong> to {c.recipient==='[hr]'?'the approved HR member shown above, whose identity is private':'@'+c.recipient}.
          Your profile mobile stays private. Review the note and PDF for contact details before sharing.</> :
        'Add an email to your career details in Profile before approving.'}</p>}
    </div>}
    {c.stage==='interview' && c.interviewAt && <p className="panel-note">
      {c.attendedAt?'Interview completed':c.noShow?'No-show':'Interview'} · {new Date(c.interviewAt).toLocaleString()} ({Intl.DateTimeFormat().resolvedOptions().timeZone})
    </p>}
    {active && c.deadline && <div className="panel-note"><strong>Due {new Date(c.deadline).toLocaleString()}</strong><p>Reminders and holds don’t extend this deadline.</p></div>}
    {candidate && c.stage==='expired' && <p className="panel-note">The deadline passed before delivery to HR. Referrers can no longer open this case.</p>}
    {active && c.holdUntil && <p>{held ? 'On hold until ' + new Date(c.holdUntil).toLocaleString() : 'Hold expired · manual decision required'}</p>}
    {c.reminded && c.stage === 'accepted' && <span className="success">Reminder sent</span>}
    {((referrer && c.stage==='accepted') || (second && c.stage==='routing')) && !held && <>
      {referrer && c.career!=null && <div className="lanes">
        <button aria-pressed={!via} onClick={()=>setVia(false)}>Direct to HR</button>
        <button aria-pressed={via} onClick={()=>setVia(true)}>Via Referrer 2</button>
      </div>}
      {peoplePager}
      {contacts.length ?
      <form onSubmit={propose} className="grid gap-3">
        <label>{delegating?'Choose Referrer 2':'Choose HR'}<SearchSelect key={String(delegating)} name="recipient" required defaultValue="">
          <option value="" disabled>Select a connection</option>
          {contacts.map(p => <option value={p.peer} key={p.peer}>{p.name} (@{p.peer})</option>)}</SearchSelect></label>
        {referrer && <label>First-hand vouch<textarea name="vouch" required maxLength={600} placeholder="How do you know their work? Give a specific example."/></label>}
        {data.outcomes && (!c.advance||c.allowHidden) && <label className="choice-row" key={String(delegating)}>
          <input type="checkbox" name="hide"/>
          <span>Hide {delegating?'Referrer 2’s':'HR’s'} identity from the candidate
            <small className="block hint">They’ll see the handoff, company and role. Leave names out of your vouch.</small></span>
        </label>}
        <button className="primary">{c.advance ? (delegating?'Send to Referrer 2':'Send to HR') : 'Ask candidate for approval'}</button>
      </form> : <p className="panel-note">No matching connection on this page. Open Connections to connect with {delegating?'a professional':'an approved HR member at this company'}.</p>}
    </>}
    {assigned && !held && reviewing && ['screening','shortlisted','interview'].includes(c.stage) &&
      <form className="grid gap-2" onSubmit={e=>{
        e.preventDefault()
        const at=new Date(String(new FormData(e.currentTarget).get('at'))).getTime()
        act('interview',{at})
      }}>
        <label>Interview time · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          <input type="datetime-local" name="at" required/></label>
        <p className="hint">Visible to the candidate and current participants. No calendar invitation is sent.</p>
        <button className="secondary">{c.stage==='interview'?'Reschedule interview':'Schedule interview'}</button>
      </form>}
    <div className="flex gap-2 flex-wrap">
      {candidate && c.stage === 'accepted' && !c.reminded && button('remind','Remind once')}
      {assigned && (held ? button('resume','Resume') : <>
        {['requested','invited'].includes(c.stage) && button('accept','Accept referral')}
        {c.stage==='delivered' && button('screen','Start screening')}
        {['delivered','screening'].includes(c.stage) && button('shortlist','Shortlist')}
        {c.stage==='interview' && (c.attendedAt || c.noShow ? <>
          {button('offer','Record offer')}
          {!!c.noShow && <p className="hint">An offer grants interview credit to the referrer. Attendance stays recorded as a no-show.</p>}
        </> : c.interviewAt && c.interviewAt<=Date.now() ? <>
          {button('attended','Attended')}{button('noShow','No-show')}
        </> : <p className="hint">Record attendance after the interview starts to enable an offer.</p>)}
        {c.stage==='offer' && <button className="primary" onClick={()=>{
          if(confirm('Confirm hire and finish this case?'))act('hire')
        }}>Mark hired</button>}
        {['shortlisted','interview','offer'].includes(c.stage) && button('close','Close case')}
        {button('hold','Hold for 24 hours')}
        {reviewing ? button('reject','Reject',true) : button('decline','Decline',true)}
      </>)}
      {candidate && active && (c.deadline===null || c.deadline>Date.now()) && <button className="secondary danger" onClick={() => {
        if (confirm('Revoke future access and release this reservation? Files already downloaded cannot be recalled.')) act('withdraw')
      }}>Withdraw</button>}
    </div>
    {tools}
    <CaseHistory key={[c.id,c.stage,c.holdUntil,c.interviewAt,c.attendedAt,c.noShow,c.reminded].join('-')} id={c.id}/>
    </div>
    {candidate && ['handoff','proposed'].includes(c.stage) && <div className="consent-bar">
      <small className="hint w-full">{c.stage==='proposed'
        ? 'Share application, vouch, selected PDF and email with '+(c.recipient==='[hr]'?'private HR':c.recipientName)
        : 'Share application, vouch and selected PDF with '+(c.second==='[referrer]'?'private Referrer 2':c.secondName)}</small>
      <button className="primary" disabled={c.stage==='proposed' && !data.email}
        onClick={async()=>{if(await (c.stage==='handoff'?act('approveSecond'):act('approve',{email:data.email})))close()}}>
        {c.stage==='handoff'?'Approve Referrer 2':'Approve and send to HR'}</button>
      {button('decline','Decline sharing',true)}
    </div>}
  </dialog>
}

function LiveInbox({data,command,refresh,error,message,clearNotice,peoplePager}:{
  peoplePager:ReactNode;
  data:Network; command:Command; refresh:()=>void; error:string; message:string; clearNotice:()=>void
}) {
  const [active,setActive] = useState<number|undefined>(takeGuidedCase)
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState<Group|'All'>('All')
  const now=Date.now()
  const rows=memberRows(data.cases,data.companies,data.username,now)
  const selected=data.cases.find(c => c.id===active)
  const pending=data.connections.filter(c => c.status!=='accepted')
  return <div className="dashboard">
    {pending.length>0 && <details className="new-case" open={pending.some(c=>c.status==='incoming')}>
      <summary className="cursor-pointer font-semibold">Connection requests · {pending.length}</summary>
      <People data={{...data,connections:pending}} command={command}/>
    </details>}
    <InboxBoard rows={rows} now={now} query={query} setQuery={setQuery} filter={filter}
      setFilter={setFilter} clear={() => {setQuery('');setFilter('All')}}
      setActive={id => {clearNotice();setActive(id)}}
      empty="No referrals on this page. Start a request in Workspace."
      privacy="Sharing follows the candidate’s choice for each application. A second referrer needs a connected HR recipient at the selected company."
      invite={<button className="secondary mt-4" onClick={refresh}><RefreshCw size={15}/>Refresh inbox</button>}/>
    {selected && <CaseCard peoplePager={peoplePager} item={selected} data={data} close={() => setActive(undefined)}
      command={command} error={error} message={message}/>}
  </div>
}

export default function MemberTabs({scope,csrf,children}:{scope:string;csrf:string;children:ReactNode}) {
  const [reviewId,review]=useState<number>()
  const [tab,setTab] = useState(fictional && scope!=='HR'?'Inbox':'Workspace')
  const [data,setData] = useState<Network>()
  const [lane,setLane] = useState('all')
  const [candidate,setCandidate] = useState('')
  const [pages,setPages] = useState({page:0,people:0,jobs:0})
  const [refresh,setRefresh] = useState(0)
  const [message,setMessage] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(() => {
    let current = true
    const poll = () => {if(!document.hidden)setRefresh(x => x+1)}
    const timer = setInterval(poll,30000)
    window.addEventListener('focus',poll)
    const path=`/network?page=${pages.page}&people=${pages.people}&jobs=${pages.jobs}`
    const name=tab==='Inbox' ? candidate.trim() : ''
    const load=setTimeout(() => {
      const response=tab==='Inbox' && (name || lane!=='all') ? post(path,csrf,JSON.stringify({candidate:name,lane})) : request(path)
      response.then(r => r.json()).then(result => {
        if (current) setData(result)
      }).catch(() => {
        if (current) {setData(undefined);setError('Could not refresh. Reload to check your session.')}
      })
    },name ? 200 : 0)
    return () => {current=false;clearTimeout(load);clearInterval(timer);window.removeEventListener('focus',poll)}
  },[refresh,pages,tab,candidate,csrf,lane])

  useEffect(()=>{
    function navigate(event:Event) {
      const destination=(event as CustomEvent).detail
      if(!['Inbox','Workspace','Profile','Connections'].includes(destination))return
      setCandidate('')
      setLane('all')
      setTab(destination)
      setPages({page:0,people:0,jobs:0})
      setMessage('')
      setError('')
      setRefresh(x=>x+1)
    }
    window.addEventListener('member-view',navigate)
    return ()=>window.removeEventListener('member-view',navigate)
  },[])
  const command: Command = async (path,data,success) => {
    if (busy) return false
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await post(path,csrf,JSON.stringify(data))
      setMessage(success)
      if (path === '/referrals') {setCandidate('');setLane('candidate');setTab('Inbox'); setPages(p => ({...p,page:0}))}
      return true
    } catch (e) {
      setError(e instanceof ApiError && e.status === 412 ? (path === '/referrals'
          ? 'Your email or résumé changed. Review your selections and try again.'
          : 'Review your current career email before approving again.')
        : e instanceof ApiError && e.status === 400 && 'action' in data && data.action==='interview'
          ? 'Choose an interview time in the future.'
        : e instanceof ApiError && e.status === 422 ? 'Finish or withdraw active referrals before removing this connection.'
        : e instanceof ApiError && e.status === 410 ? 'This request has expired.'
        : e instanceof ApiError && e.status === 409 ? conflictMessage(path,data,e.code)
        : e instanceof ApiError && e.status === 429 ? 'This referrer has five open cases.'
        : 'Check the member, connection and request details. Your session or the case may have changed.')
      return false
    } finally {
      setRefresh(x => x+1)
      setBusy(false)
    }
  }
  function pager(key:keyof typeof pages,label:string,count:number) {
    const page = pages[key]
    const more=data?.more?.[key]??(count>=50)
    if (!page && !more) return null
    return <div className="flex flex-wrap gap-2 items-center mb-3 text-sm">
      <span>{label} · page {page+1}</span>
      <button className="secondary" disabled={!page} onClick={() => setPages({...pages,[key]:page-1})}>Previous</button>
      <button className="secondary" disabled={!more} onClick={() => setPages({...pages,[key]:page+1})}>Next</button>
    </div>
  }
  const draft=data?.invitations.find(i=>i.id===reviewId && i.connected)
  const networkContacts=data?.connections.filter(c=>scope!=='HR'||c.status!=='accepted'||c.company)??[]
  const showInbox = pages.page>0 || pages.people>0 || tab === 'Inbox' || !!data?.outcomes && Object.values(data.outcomes).some(Boolean) || !!data?.cases.length || !!data?.connections.length
  return <>
    <div className="report-nav member-nav">
      {['Workspace',...(showInbox ? ['Inbox'] : []),'Connections','Reports','Profile'].map(name =>
        <button key={name} aria-pressed={tab===name} onClick={() => {
          if (name!=='Inbox') { setCandidate(''); setPages(p=>({...p,page:0})) }
          setTab(name);setMessage('');setError('');setRefresh(x => x+1)
        }}>{name==='Connections'?<UserRoundPlus size={17}/>:name === 'Profile' ? <UserRound size={17}/> : name === 'Reports' ? <ChartNoAxesColumn size={18}/> : name === 'Inbox' ?
          <Inbox size={17}/> : <LayoutGrid size={17}/>}{name}</button>)}
    </div>
    {tab === 'Reports' && <Reports scope={scope} hrToken={scope==="HR" && data?.outcomes?csrf:undefined}/>}
    {tab !== 'Reports' && <fieldset className="member-tools min-w-0 mb-5" disabled={busy}>
      {message && <p className="success mb-3" role="status">{message}</p>}
      {error && <p role="alert" className="mb-3">{error}</p>}
      {data && (tab==='Inbox'||tab==='Workspace' && scope!=='HR') && pager('people','Connections',data.connections.length)}
      {tab==='Inbox' && scope!=='HR' && <div className="lanes mb-4" role="group" aria-label="My participation">
        {Object.entries({all:'All activity',candidate:'My applications',first:'Referrer 1',second:'Referrer 2'}).map(([key,label]) =>
          <button key={key} aria-pressed={lane===key} onClick={()=>{
            setLane(key);setPages(p=>({...p,page:0}));setCandidate('')
          }}>{label}</button>)}
      </div>}
      {tab === 'Inbox' && (scope==='HR'||lane==='first'||lane==='second') && <label className="mb-4 max-w-sm text-sm">Filter by candidate name
        <input type="search" placeholder="Search across all referral pages" maxLength={60} value={candidate}
          onChange={e => { setCandidate(e.target.value);setPages(p => ({...p,page:0})) }}/>
      </label>}
      {data && tab==='Inbox' && scope!=='HR' && <>
        {data.cases.filter(c=>c.candidate===data.username && c.stage==='hired').map(c=>
          <p key={c.id} className="hired-alert mb-3" role="status"><strong>You’re hired!</strong> · {c.title} at {data.companies.find(x=>x.id===c.company)?.name}</p>)}
        {['all','first','second'].includes(lane) && data.outcomes && Object.values(data.outcomes).some(Boolean) &&
          <Outcomes counts={data.outcomes} csrf={csrf}/>}
      </>}
      {data && tab === 'Inbox' && pager('page','Referrals',data.cases.length)}
      {data && tab === 'Workspace' && scope !== 'HR' && pager('jobs','Vacancies',data.roles.length)}
      {data && tab==='Workspace' && scope==='HR' &&
        <Recruitment csrf={csrf} refresh={refresh} save={command} clear={()=>{setMessage('');setError('')}}
          details={(item,close,tools)=><CaseCard key={item.id} item={item} data={data} command={command}
            close={close} tools={tools} error={error} message={message}/>}/>}
      {!fictional && data && scope!=='HR' && <ClaimInvite csrf={csrf} claim={token=>command('/invitations',{action:'claim',token},'Invitation claimed. Watch Inbox for the referral.')}/>}
      {data && tab==='Workspace' && scope!=='HR' && <div className="grid md:grid-cols-2 items-start gap-5">
        <Ask key={draft?.id??0} data={data} command={command} draft={draft} reset={()=>review(undefined)}/>
        <article className="card block-panel">
          <p className="eyebrow">Your network</p>
          <h2 className="mt-3">Find a referrer</h2>
          <p className="hint my-3">Connect with someone who knows your work. After they accept, choose them in your request.</p>
          <button className="secondary" onClick={()=>setTab('Connections')}><UserRoundPlus size={17}/>Find connections</button>
          {!fictional && <ReferrerInvite csrf={csrf} companies={data.companies} drafts={data.invitations}
            refresh={()=>setRefresh(x=>x+1)} connections={()=>setTab('Connections')}
            review={d=>{review(d.id);window.scrollTo(0,0)}}/>}
        </article>
      </div>}
      {data && tab==='Profile' && <div className="grid md:grid-cols-2 items-start gap-5">
        <div className="grid gap-5">
          {fictional?<h2>Sample profile · @{data.username}</h2>:<ProfilePanel csrf={csrf}/>}
          <button className="card block-panel between" onClick={()=>setTab('Connections')}>
            <UserRoundPlus className="success"/>Connections <span className="success">View &amp; add →</span>
          </button>
          {scope!=='HR' && <p className="hint">HR can find your name and username. HR sees your credibility after 5 hiring decisions across 3 candidates. Until then you appear as New.</p>}
          {!fictional && <Documents csrf={csrf} data={data} refresh={() => setRefresh(x => x+1)}/>}
        </div>
        <div className="grid gap-5">
          <CheckDetails hr={scope==='HR'}/>
          {fictional?<p className="hint">Profile edits, private documents, recovery and external invitations require a member account.</p>:<><Career csrf={csrf} hr={scope === "HR"}/>
          <details><summary className="cursor-pointer font-semibold">Test mailbox</summary><TestEmail csrf={csrf}/></details></>}
        </div>
      </div>}
      {data && tab==='Connections' && <>
        <div className={scope==='HR'?'grid gap-4':'grid md:grid-cols-2 items-start gap-5'}>
          <div className="grid gap-3">
            {pager('people',scope==='HR'?'Invites and HR contacts':'Connections',data.connections.length)}
            {(scope!=='HR'||networkContacts.length>0) && <People data={{...data,connections:networkContacts}} command={command}/>}
            {!fictional && <details><summary className="cursor-pointer font-semibold">Invite someone to the platform</summary><InviteCard/></details>}
          </div>
          {scope==='HR' && <Sources csrf={csrf} command={command} refresh={refresh}/>}
          {scope!=='HR' && <Discovery invite={peer=>command('/connections',{peer,action:'invite'},'Connection request sent.')}/>}
        </div>
      </>}
      {data && tab==='Inbox' &&
        <LiveInbox peoplePager={pager('people','Connections',data.connections.length)} key={lane} data={data} command={command} refresh={() => setRefresh(x=>x+1)}
          error={error} message={message} clearNotice={() => {setError('');setMessage('')}}/>}
    </fieldset>}
    {scope==='HR' && <details hidden={tab!=='Workspace'}>
      <summary className="cursor-pointer font-semibold mb-4">Post a job and manage openings</summary>
      {children}
    </details>}
  </>
}
