import { SearchSelect } from './SearchSelect'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { InboxBoard } from './InboxBoard'
import { matches } from './memberInbox'
import { act, canWithdraw, examples, inbox, labels, received, startRequest, viewers, type Case, type Entry, type Group, type Viewer } from './inbox'
import { Reports, ViewTabs } from './ReportPanel'
import { completed, sampleActivity, type SampleTask } from './reports'

const perspective=(role:string)=>role==='Referrer'?'Referrer 1':role==='Intermediary'?'Referrer 2':role
const storageKey = 'walkthrough-v1'
const date = (t: number) => new Date(t).toLocaleString('en', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
})

type Invitations = Partial<Record<Viewer, string[]>>

function Invite({ pending, send }: { pending: string[]; send: (kind: string) => void }) {
  return <details className="invite">
    <summary>Invite someone to the platform{pending.length ? ' (' + pending.length + ')' : ''}</summary>
    <p>Create a sample invite without sharing this application. No message leaves this tab.</p>
    {['Professional', 'HR'].map(kind => <button key={kind} className="secondary"
      disabled={pending.includes(kind)} onClick={() => send(kind)}>Invite {kind}</button>)}
    <div role="status">
      {pending.map(kind => <p key={kind}><strong>{kind === 'HR' ? 'Riya · HR' : 'Dev · Professional'}</strong> · Pending acceptance.
        {kind === 'HR' ? ' Company verification and terms are required.' : ' Professionals can apply, refer or connect others.'}
      </p>)}
    </div>
  </details>
}

function Details({ item, viewer, close, run, invite }: {
  item: Entry; viewer: Viewer; close: () => void; run: (command: string) => void; invite: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  const limited = item.limited
  const drafting = item.stage === 'request' || item.stage === 'vouch'
  const choosing = item.stage === 'vouch' && viewer === 'Referrer' && !item.held
  const hr = item.company === 'Maple Studio' ? viewers.HR : 'Rae Chen'
  const chain = [
    [limited ? 'Candidate' : item.candidate, 'Candidate'],
    [viewers.Referrer, 'Referrer'],
    ...(item.via ? [[viewers.Intermediary, 'Intermediary']] : []),
    ...(!drafting && item.stage !== 'routing' && item.group !== 'Closed' ? [[hr, 'HR']] : []),
  ]
  const reached = received(item.stage)
  const notes: Partial<Record<Entry['stage'], string>> = {
    request: 'Only Ben has the request. After accepting, he can write a vouch and choose a route.',
    routing: limited ? 'Choose an accepted HR connection for this role. The candidate will review the proposed route before anyone can forward it.' : 'Noor can suggest an HR contact using the role and company only.',
    rejected: 'This application is closed. No further action is required.',
    withdrawn: 'Future access has stopped and the reservation was released. Previously viewed details cannot be recalled.',
    expired: 'The deadline passed. This request cannot reopen. Start a fresh request with an eligible connection.',
    declined: 'The route was declined. A new request can use another accepted connection.',
    vouch: viewer === 'Referrer' ? 'Complete the first-hand vouch so the candidate can review it.' : item.reminded ? 'One reminder already used. The deadline is unchanged.' : 'One reminder is available. It does not extend the deadline.',
    shortlisted: 'The hiring team owns the next step. No action is currently required.',
  }
  return <dialog ref={ref} className="case-dialog" onCancel={close} aria-labelledby="case-name">
    <div className="between"><span className="eyebrow">Sample case · {labels[item.stage]}</span>
      <button aria-label="Close case" onClick={close}><X size={20}/></button></div>
    <h2 id="case-name">{item.role}</h2>
    <p className="muted">{item.company}{item.due && ' · Due ' + date(item.due)}</p>
    {confirm ? <>
      <p className="case-note">Withdraw this sample application? This ends access and releases its reservation. Previously viewed information cannot be recalled.</p>
      <div className="between"><button className="secondary" onClick={() => setConfirm(false)}>Cancel</button>
        <button className="danger" onClick={() => run('Withdraw')}>Confirm withdrawal</button></div>
    </> : <>
      <h3>Referral path</h3>
      <ol className="path">
        {chain.map(([name, role], i) => {
          const done = item.group !== 'Closed' && (reached || i === 0 ||
            (i === 1 && !drafting))
          return <li key={role}>
            <span className={done ? 'complete' : ''}>{done ? <Check size={16}/> : i + 1}</span>
            <strong>{name}</strong>
            <small>{perspective(role)}{role === 'HR' ? (reached ? ' · received' : ' · no access') : ''}</small>
          </li>
        })}
      </ol>
      {notes[item.stage] && <p className="case-note">{notes[item.stage]}</p>}
      {item.stage === 'routing' && limited && <p className="case-note">Verified sample contact · {hr} at {item.company}</p>}
      {limited && item.stage === 'bridge' ? <p className="case-note">Limited preview. Ben requests a handoff for this role. Accept to pass the approved version to HR.</p>
        : !limited && item.group !== 'Closed' && (!drafting || choosing) && <>
          <h3>{item.stage === 'vouch' ? 'Sample draft' : 'First-hand vouch · v1'}</h3>
          <p className="case-note">“We shipped a dashboard together. {item.candidate} tested the workflow with users and cut the steps from six to three.” — Ben</p>
        </>}
      {item.stage === 'consent' && viewer === 'Candidate' && <p className="case-note">
        Approving shares your sample name, role and vouch v1 with {hr} at {item.company}.
        {item.via && ' Noor sees only the role, company and referrer before acceptance, then the same approved version.'}
      </p>}
      {choosing && <div className="route-options">
        <h3>Who can help with this role?</h3>
        <p className="hint">Finish the vouch and propose a route. Both are accepted connections. The candidate decides what to share.</p>
        <button className="secondary" onClick={() => run('Finish sample vouch')}>Direct to {hr} · HR</button>
        <button className="secondary" onClick={() => run('Ask intermediary')}>Ask Noor Ali · Referrer 2</button>
      </div>}
      {item.holdUntil && <p className="case-note">
        {item.held ? 'On hold until ' + date(item.holdUntil) : 'Hold expired. A manual decision is required.'}
      </p>}
      {item.holds.length > 0 && <details className="invite">
        <summary>Put on hold</summary>
        <p>When the hold ends, this returns for a decision. The original deadline stays in place.</p>
        {item.holds.map(hours => <button key={hours} className="secondary"
          onClick={() => run('Hold ' + hours + 'h')}>Hold {hours}h</button>)}
      </details>}
      {invite}
      <p className="hint my-4">Simulation only. No real application or invitation is sent.</p>
      <div className="flex gap-3 flex-wrap">
        {canWithdraw(item, viewer) && <button className="danger" onClick={() => setConfirm(true)}>Withdraw</button>}
        {item.owner === viewer && item.held && <button className="primary" onClick={() => run('Resume')}>Resume</button>}
        {item.owner === viewer && !item.held && viewer !== 'HR' &&
          <button className="secondary" onClick={() => run('Decline')}>Decline</button>}
        {item.owner === viewer && !item.held && viewer === 'HR' &&
          <button className="danger" onClick={() => run('Reject')}>Reject</button>}
        {item.command && !choosing && <button className="primary flex-1" onClick={() => run(item.command!)}>
          {item.stage === 'routing' ? 'Propose ' + hr : item.command}<ArrowRight size={17}/></button>}
      </div>
    </>}
  </dialog>
}

function loadCases(): Case[] {
  try {
    const saved = sessionStorage.getItem(storageKey)
    if (saved) return JSON.parse(saved)
  } catch { /* Storage may be disabled for local files. */ }
  return examples(Date.now())
}

export default function Dashboard() {
  const [items, setItems] = useState(loadCases)
  const [reports, setReports] = useState(import.meta.env.MODE === 'walkthrough')
  const [log, setLog] = useState<SampleTask[]>(() => {
    try {
      const saved = sessionStorage.getItem('walkthrough-tasks')
      if (saved) return JSON.parse(saved)
    } catch { /* Storage may be disabled for local files. */ }
    return sampleActivity(Date.now())
  })
  const [viewer, setViewer] = useState<Viewer>('Candidate')
  const [now, setNow] = useState(Date.now)
  const [filter, setFilter] = useState<Group | 'All'>('All')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<number>()
  const [invites, setInvites] = useState<Invitations>({})
  const [last, setLast] = useState<number>()
  const [notice, setNotice] = useState('')
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(items))
      sessionStorage.setItem('walkthrough-tasks', JSON.stringify(log))
    }
    catch { /* Keep the walkthrough in memory. */ }
  }, [items, log])
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000)
    return () => clearInterval(timer)
  }, [])

  const pending = invites[viewer] ?? []
  const invite = <Invite key={viewer} pending={pending}
    send={kind => setInvites({ ...invites, [viewer]: [...pending, kind] })}/>
  const rows = inbox(items, viewer, now)
  const recent = inbox(items, 'Referrer', now).find(row => row.id === last)
  const nextViewer = recent?.owner
  const canContinue = nextViewer && inbox(items, nextViewer, now).some(row => row.id === last)
  const started = items.some(row => row.id === 10)
  const selected = rows.find(row => row.id === active)
  const results = matches(rows,filter,query)
  const filtered = filter !== 'All' || !!query.trim()
  function clear() {
    setLast(undefined)
    setNotice('')
    setQuery('')
    setFilter('All')
    setActive(undefined)
  }
  function run(command: string) {
    const time = Date.now()
    const next = items.map(row => row.id === active ? act(row, viewer, command, time) : row)
    setItems(next)
    setNow(time)
    const updated = next.find(row => row.id === active)!
    const task = completed(items.find(row => row.id === active)!, updated, viewer, command, time)
    if (task) setLog(prev => [...prev, task])
    clear()
    setLast(updated.id)
    const outcome = command.startsWith('Hold ') && updated.holdUntil ? 'Hold set'
      : command === 'Send reminder' && updated.reminded ? 'Reminder sent' : labels[updated.stage]
    setNotice(updated.company + ' · ' + outcome)
  }

  return <section className="dashboard">
    <div className="between dash-title">
      <div>
        <p className="eyebrow">{viewer === 'HR' ? 'HR' : 'Professional'} account · Sample data</p>
        <h1>{viewers[viewer].split(' ')[0]}’s dashboard</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <SearchSelect aria-label="Account type" value={viewer === 'HR' ? 'HR' : 'Professional'}
          onPick={value => { clear(); setViewer(value === 'HR' ? 'HR' : 'Candidate') }}>
          <option>Professional</option><option>HR</option>
        </SearchSelect>
        {viewer !== 'HR' && <SearchSelect aria-label="Professional perspective" value={viewer} onPick={value => {
          clear()
          setViewer(value as Viewer)
        }}>
          {Object.keys(viewers).filter(role => role !== 'HR').map(role => <option key={role} value={role}>{perspective(role)}</option>)}
        </SearchSelect>}
        <button className="secondary" onClick={() => {
          clear()
          const time = Date.now()
          setNow(time)
          setInvites({})
          setItems(examples(time))
          setLog(sampleActivity(time))
          setNotice('Sample cases reset.')
        }}><RotateCcw size={15}/>Reset</button>
      </div>
    </div>
    <ViewTabs home="Inbox" reports={reports} change={setReports}/>
    {reports && filtered && <div className="report-caption">
      Showing actions on matching inbox cases only. Fictional history excluded.
      <button onClick={clear}>Clear inbox filters</button>
    </div>}
    {!reports && viewer === 'Candidate' && !started && <div className="new-case between">
      <div><strong>Start a referral</strong>
        <p>Frontend engineer · Maple Studio. Only your connection Ben receives the request.</p></div>
      <button className="primary" onClick={() => {
        clear()
        const request = startRequest(Date.now())
        setItems(prev => [...prev, request])
        setLog(prev => [...prev, { viewer, type: 'Invitation sent', at: Date.now(), caseId: request.id }])
        setLast(request.id)
        setNotice('Sample request sent to Ben Taylor.')
      }}>Request from Ben <ArrowRight size={16}/></button>
    </div>}
    {notice && !reports && <div role="status" className="new-case between">
      <strong>{recent?.holdUntil
        ? recent.company + ' · ' + (recent.held ? 'On hold until ' + date(recent.holdUntil) : 'Hold expired · decision needed')
        : notice}</strong>
      {canContinue && <button className="secondary" onClick={() => {
        clear()
        setViewer(nextViewer)
        setActive(last)
      }}>Continue as {perspective(nextViewer)}<ArrowRight size={16}/></button>}
    </div>}
    {reports ? <Reports key={viewer} scope={perspective(viewer)} matchingCases={filtered} sample={log.filter(task =>
      task.viewer === viewer && (!filtered || results.some(row => row.id === task.caseId)))}/>
      : <InboxBoard rows={rows.map(row => ({ ...row, status:labels[row.stage], attentionAt:row.attentionAt ?? null,
          candidate: viewer === 'Candidate' || row.limited ? '' : row.candidate }))}
          now={now} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery}
          clear={clear} setActive={setActive} invite={invite}
          empty="No requests here. Switch views or reset the sample."
          privacy="Only synthetic data. Try a decision, switch views and see who can act next."/>}
    {selected && <Details key={selected.stage} item={selected} viewer={viewer} invite={invite} close={() => setActive(undefined)} run={run}/>}
  </section>
}
