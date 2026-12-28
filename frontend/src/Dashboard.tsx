import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronRight, Clock3, Filter,
  Layers, Leaf, Orbit, RadioTower, RotateCcw, Search, ShieldCheck, Sparkles, Triangle, Waves, X } from 'lucide-react'
import { act, canWithdraw, examples, inbox, labels, received, viewers, type Case, type Entry, type Group, type Viewer } from './inbox'
import { Reports, ViewTabs } from './Reports'
import { completed, sampleActivity, type SampleTask } from './reports'
import art from './network.svg'
import './dashboard.css'

const storageKey = 'walkthrough-v1'
const groups = ['Action', 'Waiting', 'Closed'] as const
const groupLabel = { Action: 'Needs you', Waiting: 'Waiting', Closed: 'Closed' }
const logos = [Leaf, Orbit, Triangle, Layers, Waves, RadioTower]
const date = (t: number) => new Date(t).toLocaleString('en', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
})

function deadline(t: number, now: number) {
  const minutes = Math.ceil((t - now) / 60000)
  if (minutes < 60) return minutes + 'm left'
  if (minutes <= 1440) return Math.ceil(minutes / 60) + 'h left'
  return Math.floor(minutes / 1440) + 'd ' + Math.floor(minutes % 1440 / 60) + 'h left'
}

function Logo({ item }: { item: Entry }) {
  const index = item.company === 'Maple Studio' ? 0 : item.id - 1
  const Icon = logos[index]
  return <span className={'company-logo logo-' + index}><Icon size={21}/></span>
}

function Details({ item, viewer, close, run }: {
  item: Entry; viewer: Viewer; close: () => void; run: (command: string) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  const limited = viewer === 'Intermediary' && item.stage === 'bridge'
  const hr = item.company === 'Maple Studio' ? viewers.HR : 'Rae Chen'
  const chain = [
    [limited ? 'Candidate' : item.candidate, 'Candidate'],
    [viewers.Referrer, 'Referrer'],
    ...(item.via ? [[viewers.Intermediary, 'Intermediary']] : []),
    [hr, 'HR'],
  ]
  const reached = received(item.stage)
  const notes: Partial<Record<Entry['stage'], string>> = {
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
            (i === 1 && item.stage !== 'vouch'))
          return <li key={role}>
            <span className={done ? 'complete' : ''}>{done ? <Check size={16}/> : i + 1}</span>
            <strong>{name}</strong>
            <small>{role}{role === 'HR' ? (reached ? ' · received' : ' · no access') : ''}</small>
          </li>
        })}
      </ol>
      {notes[item.stage] && <p className="case-note">{notes[item.stage]}</p>}
      {limited ? <p className="case-note">Limited preview. Ben requests a handoff for this role. Accept to pass the approved version to HR.</p>
        : item.group !== 'Closed' && (item.stage !== 'vouch' || viewer === 'Referrer') && <>
          <h3>{item.stage === 'vouch' ? 'Sample draft' : 'First-hand vouch · v1'}</h3>
          <p className="case-note">“We shipped a dashboard together. {item.candidate} tested the workflow with users and cut the steps from six to three.” — Ben</p>
        </>}
      {item.stage === 'consent' && viewer === 'Candidate' && <p className="case-note">
        Approving shares your sample name, role and vouch v1 with {hr} at {item.company}.
        {item.via && ' Noor sees only the role, company and referrer before acceptance, then the same approved version.'}
      </p>}
      <p className="hint my-4">Simulation only. No data leaves this tab.</p>
      <div className="flex gap-3 flex-wrap">
        {canWithdraw(item, viewer) && <button className="danger" onClick={() => setConfirm(true)}>Withdraw</button>}
        {item.command && ['consent','bridge'].includes(item.stage) &&
          <button className="secondary" onClick={() => run('Decline')}>Decline</button>}
        {item.command && <button className="primary flex-1" onClick={() => run(item.command!)}>
          {item.command}<ArrowRight size={17}/></button>}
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

  const rows = inbox(items, viewer, now)
  const counts = groups.map(group => rows.filter(row => row.group === group).length)
  const first = rows.find(row => row.command)
  const upcoming = rows.filter(row => row.due).sort((a,b) => a.due! - b.due!)
  const selected = rows.find(row => row.id === active)
  const results = rows.filter(row => (filter === 'All' || row.group === filter) &&
    [row.role, row.company, row.detail, ...(viewer === 'Intermediary' && row.stage === 'bridge' ? [] : [row.candidate])]
      .join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const filtered = filter !== 'All' || !!query.trim()
  function clear() {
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
    setNotice(updated.company + ' · ' + (command === 'Send reminder' && updated.reminded
      ? 'Reminder sent' : labels[updated.stage]))
  }

  return <section className="dashboard">
    <div className="between dash-title">
      <div>
        <p className="eyebrow">Interactive demo · This tab only</p>
        <h1>{viewers[viewer].split(' ')[0]}’s dashboard</h1>
      </div>
      <div className="flex items-center gap-2">
        <select aria-label="View sample as" value={viewer} onChange={e => {
          clear()
          setViewer(e.target.value as Viewer)
        }}>
          {Object.keys(viewers).map(role => <option key={role}>{role}</option>)}
        </select>
        <button className="secondary" onClick={() => {
          clear()
          const time = Date.now()
          setNow(time)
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
    {notice && <p role="status" className="success mb-3">{notice}</p>}
    {reports ? <Reports key={viewer} scope={viewer} matchingCases={filtered} sample={log.filter(task =>
      task.viewer === viewer && (!filtered || results.some(row => row.id === task.caseId)))}/>
      : <div className="dash-grid">
      <article className="focus-panel">
        <img src={art} alt=""/>
        <div className="relative">
          <p className="flex items-center gap-2"><Sparkles size={16}/>Up next
            {first?.due && <span>{deadline(first.due, now)}</span>}</p>
          <h2>{first?.detail ?? 'You’re all caught up'}</h2>
          <div>{first ? first.role + ' · ' + first.company : 'No pending decisions in this view.'}</div>
          {first && <button onClick={() => setActive(first.id)}>Open request <ArrowRight size={17}/></button>}
        </div>
      </article>
      <article className="dash-card overview">
        <h2>Referral overview</h2>
        <div className="between">
          <button className="ring-chart" aria-label="Show all referrals" onClick={clear}
            style={{background: rows.length ? 'conic-gradient(#108465 ' + counts[0]/rows.length*360 +
              'deg, #ecb253 0 ' + (counts[0]+counts[1])/rows.length*360 + 'deg, #bdc8c5 0)' : 'var(--stroke)'}}>
            <span><b>{rows.length}</b>Total</span>
          </button>
          <div className="grow">
            {groups.map((group, i) => <button key={group} aria-pressed={filter === group}
              onClick={() => { setQuery(''); setFilter(group) }}>
              <i/>{groupLabel[group]}<strong>{counts[i]}</strong>
            </button>)}
          </div>
        </div>
      </article>
      <article className="dash-card inbox">
        <div className="between">
          <h2>Referral inbox</h2>
          <label className="find"><Search size={16}/><input type="search" placeholder="Search cases"
            aria-label="Search cases" value={query} onChange={e => setQuery(e.target.value)}/></label>
        </div>
        <div className="tabs">
          {(['All', ...groups] as const).map(group => <button key={group} aria-pressed={filter === group}
            onClick={() => setFilter(group)}>{group === 'All' ? 'All' : groupLabel[group]}</button>)}
        </div>
        {results.map(row => <button className="case-row" key={row.id} onClick={() => setActive(row.id)}>
          <Logo item={row}/>
          <span className="identity"><strong>{row.role}</strong><small>{row.company}
            {viewer !== 'Candidate' && !(viewer === 'Intermediary' && row.stage === 'bridge') && ' · ' + row.candidate}</small></span>
          <span className={'pill ' + row.group}>{row.detail}</span>
          <ChevronRight size={16}/>
        </button>)}
        {!results.length && <div className="empty"><Filter/>{rows.length ? 'No matching cases.' : 'No requests here. Switch views or reset the sample.'}
          {rows.length > 0 && <button onClick={clear}>Clear filters</button>}</div>}
      </article>
      <aside>
        <article className="dash-card dates">
          <h2><CalendarDays size={19}/>Deadlines</h2>
          {upcoming.map(row => <button key={row.id} onClick={() => setActive(row.id)}>
            <span className="day">{new Date(row.due!).toLocaleString('en', {month:'short'})}
              <b>{new Date(row.due!).getDate()}</b></span>
            <span className="identity"><strong>{row.company}</strong>
              <small>{labels[row.stage]} · {new Date(row.due!).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'})}</small></span>
            <ArrowUpRight size={16}/>
          </button>)}
          {!upcoming.length && <p className="muted"><Clock3 size={18}/> No upcoming deadlines</p>}
        </article>
        <div className="privacy"><ShieldCheck size={22}/><p>Only synthetic data. Try a decision, switch views and see who can act next.</p></div>
      </aside>
    </div>}
    {selected && <Details key={selected.stage} item={selected} viewer={viewer} close={() => setActive(undefined)} run={run}/>}
  </section>
}
