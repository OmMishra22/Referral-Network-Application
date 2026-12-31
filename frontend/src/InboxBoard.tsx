import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronRight, Clock3, Filter,
  Layers, Leaf, Orbit, RadioTower, Search, ShieldCheck, Sparkles, Triangle, Waves } from 'lucide-react'
import type { Group } from './inbox'
import { matches, type InboxRow } from './memberInbox'
import art from './network.svg'
import './dashboard.css'

const groups = ['Action', 'Waiting', 'Closed'] as const
const groupLabel = { Action: 'Needs you', Waiting: 'Waiting', Closed: 'Closed' }
const logos = [Leaf, Orbit, Triangle, Layers, Waves, RadioTower]
function deadline(t: number, now: number) {
  const minutes = Math.ceil((t - now) / 60000)
  if (minutes <= 0) return 'Due now'
  if (minutes < 60) return minutes + 'm left'
  if (minutes <= 1440) return Math.ceil(minutes / 60) + 'h left'
  return Math.floor(minutes / 1440) + 'd ' + Math.floor(minutes % 1440 / 60) + 'h left'
}

function Logo({ item }: { item: InboxRow }) {
  const index = item.company === 'Maple Studio' ? 0 : item.company === 'Cedar Works' ? 5 : (item.id - 1) % logos.length
  const Icon = logos[index]
  return <span className={'company-logo logo-' + index}><Icon size={21}/></span>
}

export function InboxBoard({rows,now,query,setQuery,filter,setFilter,clear,setActive,invite,privacy,empty}: {
  rows:InboxRow[]; now:number; query:string; setQuery:(s:string)=>void
  filter:Group|'All'; setFilter:(g:Group|'All')=>void; clear:()=>void; setActive:(id:number)=>void
  invite?:ReactNode; privacy:string; empty:string
}) {
  const results=matches(rows,filter,query)
  const counts = groups.map(group => rows.filter(row => row.group === group).length)
  const first = rows.find(row => row.group === 'Action')
  const upcoming = rows.filter(row => row.attentionAt).sort((a,b) => a.attentionAt! - b.attentionAt!)
  return <div className="dash-grid">
      <article className="focus-panel">
        <img src={art} alt=""/>
        <div className="relative">
          <p className="flex items-center gap-2"><Sparkles size={16}/>Up next
            {first?.attentionAt && <span>{deadline(first.attentionAt, now)}</span>}</p>
          <h2>{first?.detail ?? 'You’re all caught up'}</h2>
          <div>{first ? [first.own?null:first.candidate,first.role,first.company].filter(Boolean).join(' · ') : 'No pending decisions in this view.'}</div>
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
        {results.map(row => <button className={row.own && row.status==='Hired'?'case-row hired-alert':'case-row'} key={row.id} onClick={() => setActive(row.id)}>
          <Logo item={row}/>
          <span className="identity"><strong>{row.own?row.role:row.candidate || row.role}</strong>
            <small>{!row.own && row.candidate && row.role + ' · '}{row.company}</small></span>
          <span className={'pill ' + row.group}>{row.detail}</span>
          <ChevronRight size={16}/>
        </button>)}
        {!results.length && <div className="empty"><Filter/>{rows.length ? 'No matching cases.' : empty}
          {rows.length > 0 && <button onClick={clear}>Clear filters</button>}</div>}
      </article>
      <aside>
        <article className="dash-card dates">
          <h2><CalendarDays size={19}/>Upcoming</h2>
          {upcoming.map(row => <button key={row.id} onClick={() => setActive(row.id)}>
            <span className="day">{new Date(row.attentionAt!).toLocaleString('en', {month:'short'})}
              <b>{new Date(row.attentionAt!).getDate()}</b></span>
            <span className="identity"><strong>{row.role}</strong><small>{row.company}</small>
              <small>{row.held ? 'Hold ends' : row.status} · {new Date(row.attentionAt!).toLocaleTimeString('en',{hour:'numeric',minute:'2-digit'})}</small></span>
            <ArrowUpRight size={16}/>
          </button>)}
          {!upcoming.length && <p className="muted"><Clock3 size={18}/> No upcoming dates</p>}
        </article>
        {invite}
        <div className="privacy"><ShieldCheck size={22}/><p>{privacy}</p></div>
      </aside>
    </div>
}
