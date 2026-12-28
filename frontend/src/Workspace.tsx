import { useEffect, useState, type SubmitEvent } from 'react'
import { BriefcaseBusiness, Building2, CircleCheck, Plus, UserRound } from 'lucide-react'
import { ApiError, listRoles, postRole, type Listing } from './api'

export function Professional() {
  return <section className="card profile">
    <UserRound className="symbol"/>
    <p className="eyebrow">Sample data</p>
    <h1>Professional account</h1>
    <p className="muted mt-4">Only a company’s HR team can post jobs. To try it, sign out
      and select the HR sample account for Maple Studio.</p>
  </section>
}

export function Hiring({ csrf }: { csrf: string }) {
  const [listing, setListing] = useState<Listing>()
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    listRoles().then(setListing).catch(() => setError('The role list could not be loaded.'))
  }, [])

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !title.trim()) return
    setError('')
    setMessage('')
    setBusy(true)
    try {
      setListing(await postRole(csrf, title.trim()))
      setTitle('')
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

  return <section className="workspace w-full">
    <div className="flex items-center gap-4 mb-8">
      <Building2 className="symbol"/>
      <div><p className="eyebrow">HR workspace</p><h1>{listing.company}</h1></div>
    </div>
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
        {!listing.titles.length ? <p className="muted mt-2">Your first role will appear here.</p>
          : <ol className="mt-4">{listing.titles.map((name, index) =>
            <li key={index} className="flex items-center gap-3 py-4">
              <BriefcaseBusiness size={19} className="shrink-0"/>
              <span className="wrap-anywhere">{name}</span>
            </li>)}</ol>}
      </div>
    </div>
  </section>
}
