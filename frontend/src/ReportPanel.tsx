import { HiringReport } from './HiringReport'
import { SearchSelect } from './SearchSelect'
import { useEffect, useState } from 'react'
import { ArrowDownToLine, CalendarDays, ChartNoAxesColumn, ChevronLeft, ChevronRight,
  CircleCheck, History, LayoutGrid, Printer, RotateCcw } from 'lucide-react'
import { completions, fictional } from './api'
import { period, periods, summarize, type Period, type Task } from './reports'
import './reports.css'

const colors = ['#0a8668','#f3ad50','#8d7bd6','#409bb8','#e77e77','#81965c','#bb569a','#1664a5','#c86e22','#64883c']
const color=(i:number)=>colors[i]??'hsl('+((i*137.508)%360)+' 58% 45%)'
const labels:Record<string,string>={
  screen:'Screening started',attended:'Interview completed',noShow:'Interview no-show',interview:'Interview scheduled',
  approve:'HR handoff approved',approveSecond:'Second referrer approved',propose:'HR proposed',delegate:'Second referrer proposed',
  request:'Referral requested',accept:'Referral accepted',shortlist:'Candidate shortlisted',offer:'Offer made',
  hire:'Hired',reject:'Rejected',close:'Closed',decline:'Declined',withdraw:'Withdrawn',hold:'On hold',resume:'Resumed',remind:'Reminder sent'
}
const dateText = (n: number) => new Date(n).toLocaleDateString('en', {
  day: 'numeric', month: 'short', year: 'numeric',
})

function title(mode: Period, start: number, end: number) {
  if (mode === 'Monthly') return new Date(start).toLocaleDateString('en', {month: 'long', year: 'numeric'})
  if (mode === 'Daily') return dateText(start)
  return dateText(start).split(',')[0] + ' – ' + dateText(end - 1)
}

export function ViewTabs({ reports, change, home }: {
  reports: boolean; change: (active: boolean) => void; home: string
}) {
  return <div className="report-nav">
    <button aria-pressed={!reports} onClick={() => change(false)}><LayoutGrid size={17}/>{home}</button>
    <button aria-pressed={reports} onClick={() => change(true)}><ChartNoAxesColumn size={18}/>Reports</button>
  </div>
}

export function Reports({ sample, scope, matchingCases, hrToken }: {
  hrToken?:string;
  sample?: Task[]; scope: string; matchingCases?: boolean
}) {
  const [mode, setMode] = useState<Period>(sample ? 'Monthly' : 'Weekly')
  const [anchor, setAnchor] = useState<number>()
  const [now, setNow] = useState(Date.now)
  const [type, setType] = useState('')
  const [selected, setSelected] = useState<number>()
  const [reload, setReload] = useState(0)
  const [response, setResponse] = useState<{ key: string; tasks?: Task[] }>()
  const range = period(mode, anchor ?? now)
  const { start, end, previousStart, buckets } = range
  const key = [start, end, reload].join('/')
  const current = end > now
  const simulated = sample !== undefined

  useEffect(() => {
    const refresh = () => {
      setNow(Date.now())
      if (!simulated && !document.hidden) setReload(n => n + 1)
    }
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [simulated])
  useEffect(() => {
    if (simulated) return
    let cancelled = false
    completions(previousStart, end)
      .then(tasks => { if (!cancelled) setResponse({ key, tasks }) })
      .catch(() => { if (!cancelled) setResponse({ key }) })
    return () => { cancelled = true }
  }, [simulated, key, previousStart, end])

  const data = (sample ?? (response?.key === key ? response.tasks : undefined))
    ?.map(task=>({...task,type:labels[task.type]??task.type}))
  const options = Array.from(new Set([...(data ?? []).map(row => row.type), type].filter(Boolean))).sort()
  const { total, previous, counts, types, peak } = summarize(data ?? [], range, type)
  const maximum = Math.max(1, ...counts)
  const slice = selected === undefined ? null : buckets[selected]
  const filtered = (data ?? []).filter(task => task.at >= start && task.at < end && (!type || task.type === type))
  const chartTypes = slice
    ? summarize(filtered.filter(row => row.at >= slice.at && row.at < slice.until), range).types
    : types
  const sliceTotal = chartTypes.reduce((sum, [, count]) => sum + count, 0)
  let offset = 0
  const segments = chartTypes.map(([, count], i) => {
    const from = offset
    offset += count / sliceTotal * 100
    return color(i) + ' ' + from + '% ' + offset + '%'
  })

  function navigate(time?: number) {
    setSelected(undefined)
    setAnchor(time)
  }
  function choose(value: string) {
    setType(value)
    setSelected(undefined)
  }
  function download() {
    const csv = ['Period start (UTC),Period end exclusive (UTC),Task,Completed']
    for (const bucket of slice ? [slice] : buckets) {
      const rows = filtered.filter(row => row.at >= bucket.at && row.at < bucket.until)
      for (const [name, count] of summarize(rows, range).types) {
        csv.push([new Date(bucket.at).toISOString(), new Date(bucket.until).toISOString(), name, count].join(','))
      }
    }
    const link = document.createElement('a')
    link.download = (simulated ? 'sample-' : '') + 'tasks-' + mode + '-' + start + '.csv'
    link.href = URL.createObjectURL(new Blob([csv.join('\r\n')], { type: 'text/csv' }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return <section className="reports" aria-label="Task reports">
    <div className="report-tools">
      <div className="frequency">{periods.map(p =>
        <button key={p} aria-pressed={p === mode} onClick={() => {
          setMode(p)
          navigate(anchor)
        }}>{p}</button>)}</div>
      <div className="range">
        <button aria-label="Previous period" onClick={() => navigate(previousStart)}><ChevronLeft size={17}/></button>
        <span><CalendarDays size={16}/>{title(mode, start, end)}</span>
        <button aria-label="Next period" disabled={current} onClick={() => navigate(end)}><ChevronRight size={17}/></button>
      </div>
      <SearchSelect aria-label="Filter by task" value={type} onPick={value => choose(value)}>
        <option value="">All task types</option>
        {options.map(name => <option key={name}>{name}</option>)}
      </SearchSelect>
      <button className="secondary" disabled={!data} onClick={() => window.print()}>
        <Printer size={16}/>Print / PDF
      </button>
      <button className="secondary" disabled={!sliceTotal} onClick={download}>
        <ArrowDownToLine size={16}/>Export CSV
      </button>
    </div>
    <h2 className="print-title">{mode} · {title(mode, start, end)} · {type || 'All task types'}</h2>
    <div className="report-caption">
      <span>{scope} · {matchingCases ? 'Actions on matching cases' : simulated || fictional ? 'Fictional history and actions in this tab' : 'Private account activity'} · {Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
      {(anchor !== undefined || type || slice) &&
        <button onClick={() => { choose(''); navigate() }}><RotateCcw size={14}/>Reset filters</button>}
    </div>
    {hrToken && <HiringReport key={key} csrf={hrToken} start={start} end={end}/>}
    {!data ? response?.key === key ?
      <p role="alert">Could not load activity. <button onClick={() => setReload(n => n+1)}>Retry</button> or <a href="/">reload the app</a>.</p>
      : <p role="status">Loading activity…</p>
      : <>
        <div className="report-grid">
          <article className="trend report-card">
            <div className="report-kicker"><CircleCheck size={17}/>Tasks completed</div>
            <div className="metric-line" aria-live="polite">
              <b>{total}</b>
              <span>{current ? 'So far' : 'Full period'} · {previous} in the previous {mode === 'Daily' ? 'day' : mode === 'Weekly' ? 'week' : 'month'}</span>
            </div>
            <div className="plot" aria-label="Completed tasks by interval">
              {buckets.map((bucket,i) => {
                const value = counts[i]
                const label = mode === 'Daily' ? bucket.label : dateText(bucket.at)
                const active = selected === i
                return <button key={i} disabled={!value} aria-pressed={active}
                  aria-label={label + ' · ' + value + ' completed'} title={label + ' · ' + value + ' completed'}
                  onClick={() => setSelected(active ? undefined : i)}>
                  <span className="stick" style={{height: value / maximum * 84 + '%'}}>
                    {!!value && <strong>{value}</strong>}
                  </span>
                  <small>{bucket.label}</small>
                </button>
              })}
            </div>
            <div className="report-foot">
              {peak === null ? 'No completed tasks for these filters.' :
                <><History size={16}/>Peak {mode === 'Daily' ? 'interval' : 'day'} · {mode === 'Daily'
                  ? buckets[peak].label : dateText(buckets[peak].at)} · {maximum} completed</>}
            </div>
          </article>
          <article className="report-card mix">
            <h2>Task breakdown</h2>
            {slice && <button className="slice" onClick={() => setSelected(undefined)}>
              {mode === 'Daily' ? slice.label : dateText(slice.at)}<span> · Show all intervals</span>
            </button>}
            {sliceTotal ? <>
              <div className="type-ring" style={{background: 'conic-gradient(' + segments.join(',') + ')'}}>
                <div><strong>{sliceTotal}</strong>Completed</div>
              </div>
              {chartTypes.map(([name, count], i) => <button key={name} className="type-row"
                onClick={() => choose(type === name ? '' : name)} aria-pressed={type === name}>
                <i style={{background: color(i)}}/>{name}
                <small>{Math.round(count / sliceTotal * 100)}%</small><strong>{count}</strong>
              </button>)}
            </> : <p className="muted mt-6">{simulated ? 'Try another period or task type.' :
              (scope === 'HR' ? 'New role posts and saved profile changes' : 'Saved profile changes') +
              ' appear here. Earlier activity was not backfilled.'}</p>}
          </article>
        </div>
        <p className="report-help">Select a bar to narrow the breakdown and export. Select a task type to filter the period.</p>
      </>}
  </section>
}
