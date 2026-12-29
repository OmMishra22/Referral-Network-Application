import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { ArrowRight, Check, Circle, LockKeyhole, Pencil, X } from 'lucide-react'
import { ApiError, loadProfile, saveProfile, type Profile } from './api'

const fields = [
  ['name', 'Display name', 60, 'Sample name'],
  ['headline', 'Headline', 100, 'Product engineer'],
  ['skills', 'Skills', 160, 'Java, React, SQL'],
  ['summary', 'Introduction', 400, 'Describe a sample project and your contribution.'],
] as const

function Editor({ initial, csrf, done, close }: {
  initial: Profile; csrf: string; done: (updated: Profile) => void; close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const data = { ...initial }
    for (const [key] of fields) data[key] = String(form.get(key)).trim()
    if (!data.name) return setError('A sample display name is required.')
    setBusy(true)
    try {
      done(await saveProfile(csrf, data))
    } catch (cause) {
      setError(cause instanceof ApiError && [401, 403].includes(cause.status)
        ? 'Session changed. Reload and sign in again.' : 'Could not save your changes. Please try again.')
      setBusy(false)
    }
  }
  return <dialog className="case-dialog" ref={dialog} aria-labelledby="edit-title"
    onCancel={event => busy ? event.preventDefault() : close()}>
    <div className="between">
      <h2 id="edit-title">Edit private profile</h2>
      <button aria-label="Close profile" onClick={close} disabled={busy}><X size={19}/></button>
    </div>
    <p className="hint my-3">Use fictional details. Members can find your name and username. Shared applications include your headline, skills and introduction.</p>
    <form onSubmit={submit}>
      {fields.map(([key, label, max, placeholder]) => {
        const props = { name: key, defaultValue: initial[key], placeholder, maxLength: max, required: key === 'name' }
        return <label className="block mb-4" key={key}>{label}
          {key === 'summary' ? <textarea {...props} rows={3}/> : <input {...props}/>}
        </label>
      })}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  </dialog>
}

export function ProfilePanel({ csrf }: { csrf: string }) {
  const [profile, setProfile] = useState<Profile>()
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    loadProfile().then(setProfile).catch(() => setMessage('Unable to load your sample profile.'))
  }, [])

  if (!profile) return message ? <p role="alert">{message} <a href="/">Reload</a></p>
    : <p role="status">Loading profile…</p>

  const incomplete = fields.filter(([key]) => !profile[key])
  const percent = (fields.length - incomplete.length) / fields.length * 100
  return <article className="card block-panel profile-box">
    <div className="between">
      <span className="badge"><LockKeyhole size={13}/>Profile</span>
      <button className="secondary" onClick={() => { setMessage(''); setEditing(true) }}>
        <Pencil size={15}/> Edit profile
      </button>
    </div>
    <h2 className="mt-5">{profile.name}</h2>
    <p className="muted">{profile.headline}</p>
    {profile.summary && <p className="mt-3 whitespace-pre-wrap">{profile.summary}</p>}
    {profile.skills && <p className="hint mt-3"><strong>Skills</strong> · {profile.skills}</p>}
    <div className="between mt-5 text-sm"><strong>Profile completion</strong><b>{percent}%</b></div>
    <progress value={percent} max="100" aria-label="Profile completion"/>
    <div className="flex flex-wrap gap-4 text-sm">
      {fields.map(([key, label]) => <span className="flex items-center gap-1" key={key}>
        {profile[key] ? <Check className="success" aria-label="Complete" size={16}/> : <Circle aria-label="Missing" size={14}/>}{label}
      </span>)}
    </div>
    <p className="hint mt-5">{incomplete.length
      ? 'Next, add your ' + incomplete[0][1].toLowerCase() + ' to your profile.'
      : 'All fields complete. Connections see your name and headline.'}</p>
    {message && <p className="success mt-2" role="status">{message}</p>}
    {editing && <Editor initial={profile} csrf={csrf} close={() => setEditing(false)}
      done={updated => { setProfile(updated); setEditing(false); setMessage('Profile saved.') }}/>}
  </article>
}

export function TourCard() {
  return <article className="tour-card">
    <p className="eyebrow">Interactive demo</p>
    <h2>Follow a referral</h2>
    <p>Try the candidate, referrer, intermediary and HR inboxes. Explore sample deadlines and consent decisions separately from your saved profile.</p>
    <a href="#demo">Explore dashboard <ArrowRight size={16}/></a>
  </article>
}
