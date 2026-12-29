import { InviteCard, TestEmail } from './Members'
import { lazy, Suspense, useEffect, useState, type ReactNode, type SubmitEvent } from 'react'
import { BriefcaseBusiness, Building2, CircleCheck, Plus } from 'lucide-react'
import { ProfilePanel, TourCard } from './ProfilePanel'
import { ApiError, listRoles, postRole, type Listing } from './api'
import { Reports, ViewTabs } from './ReportPanel'

const MemberTabs = lazy(() => import('./Network'))

function WorkspaceTabs({ scope, children, members, csrf }: { scope: string; children: ReactNode; members: boolean; csrf: string }) {
  const [reports, setReports] = useState(false)
  if (members) return <Suspense fallback={<p>Loading workspace…</p>}>
    <MemberTabs scope={scope} csrf={csrf}>{children}</MemberTabs>
  </Suspense>
  return <>
    <ViewTabs home="Workspace" reports={reports} change={setReports}/>
    {reports && <Reports scope={scope}/>}
    <div hidden={reports}>{children}</div>
  </>
}

export function Professional({ csrf, members }: { csrf: string; members: boolean }) {
  return <section className="workspace w-full">
    <p className="eyebrow">My workspace</p>
    <h1 className="mb-6">Professional account</h1>
    <WorkspaceTabs members={members} csrf={csrf} scope="Professional">
      <div className="grid md:grid-cols-2 gap-5">
        <ProfilePanel csrf={csrf}/>
        {members ? <div className="grid gap-5"><TestEmail csrf={csrf}/><InviteCard/></div> : <TourCard/>}
      </div>
    </WorkspaceTabs>
  </section>
}

export function Hiring({ csrf, members, company }: { csrf: string; members: boolean; company: number }) {
  const [listing, setListing] = useState<Listing>()
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    listRoles(company).then(setListing).catch(() => setError('The role list could not be loaded.'))
  }, [company])

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !title.trim()) return
    setError('')
    setMessage('')
    setBusy(true)
    try {
      setListing(await postRole(csrf, title.trim(), company))
      setTitle('')
      setSearch('')
      setMessage('Role posted.')
    } catch (cause) {
      if (cause instanceof ApiError && [401, 403].includes(cause.status)) {
        setListing(undefined)
        setError('Your session or permissions changed. Reload to check your access.')
      } else {
        setError('Could not confirm the post. Check the latest roles before retrying.')
      }
    } finally {
      setBusy(false)
    }
  }

  if (!listing) return error ? <p role="alert">{error} <a href="/">Reload</a></p>
    : <p role="status">Loading roles…</p>

  const visible = listing.titles.filter(role => role.toLowerCase().includes(search.trim().toLowerCase()))
  return <section className="workspace w-full">
    <div className="flex items-center gap-4 mb-8">
      <Building2 className="symbol"/>
      <div><p className="eyebrow">HR workspace</p><h1>{listing.company}</h1></div>
    </div>
    <WorkspaceTabs members={members} csrf={csrf} scope="HR">
      <div className="grid md:grid-cols-2 items-start gap-5">
        <form className="card block-panel" onSubmit={submit}>
          <h2>Post a job role</h2>
          <p className="muted mt-1">Use a sample title for this demo.</p>
          <label className="block mt-6" htmlFor="title">Job title</label>
          <input className="mt-2" id="title" value={title} required maxLength={100} disabled={busy}
            placeholder="e.g. Java developer" onChange={e => {
              setTitle(e.target.value)
              setMessage('')
            }}/>
          {title.trim() && listing.titles.some(role => role.toLowerCase() === title.trim().toLowerCase()) &&
            <p role="status" className="hint mt-2">This title appears in the latest roles. Check before posting again.</p>}
          <button className="primary mt-5 w-full" disabled={busy || !title.trim()}>
            <Plus size={18}/>{busy ? 'Posting…' : 'Post role'}
          </button>
          {message && <p role="status" className="success flex gap-2 items-center mt-4">
            <CircleCheck size={18}/> {message}
          </p>}
          {error && <p role="alert">{error} <a href="/">Reload</a></p>}
        </form>
        <div className="card block-panel min-w-0">
          <h2>Latest roles</h2>
          <input type="search" aria-label="Find a recent role" className="mt-3"
            placeholder="Search the latest 10 roles" value={search} onChange={e => setSearch(e.target.value)}/>
          {listing.titles.length > 0 && !visible.length && <p className="hint mt-3">No recent roles match.</p>}
          {!listing.titles.length ? <p className="muted mt-2">Your first role will appear here.</p>
            : <ol className="mt-4">{visible.map((name, index) =>
              <li key={index} className="flex items-center gap-3 py-4">
                <BriefcaseBusiness size={19} className="shrink-0"/>
                <span className="wrap-anywhere">{name}</span>
              </li>)}</ol>}
        </div>
        <ProfilePanel csrf={csrf}/>
        {members ? <div className="grid gap-5"><TestEmail csrf={csrf}/><InviteCard/></div> : <TourCard/>}
      </div>
    </WorkspaceTabs>
  </section>
}
