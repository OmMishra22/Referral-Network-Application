import { useEffect, useState, type SubmitEvent } from 'react'
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react'
import { ApiError, login, register, mailbox, type Mailbox } from './api'
import network from './network.svg'

export function MemberLogin({ csrf, google }: { csrf: string; google: boolean }) {
  const [signup, setSignup] = useState(location.hash === '#signup')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    const change = () => {
      setSignup(location.hash === '#signup')
      setMessage('')
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const name = String(data.get('username'))
    const password = String(data.get('password'))
    setBusy(true)
    setMessage('')
    let created = false
    try {
      if (signup) {
        await register(csrf, name, password)
        created = true
      }
      await login(csrf, name, password)
      location.replace('/')
    } catch (error) {
      setMessage(created ? 'Account created. Sign in to continue.'
        : error instanceof ApiError && error.status === 409 ? 'Choose another username.'
        : signup ? 'Check the username and password requirements or reload and retry.'
        : 'Unable to sign in. Check your credentials or reload the page.')
      setBusy(false)
    }
  }
  return <div className="signin card grid lg:grid-cols-2">
    <div className="illustration" aria-hidden="true">
      <div className="pitch">Your work.<br/>Your <em>network.</em></div>
      <p>Start with a private professional profile.</p>
      <img src={network} alt=""/>
    </div>
    <section className="form-panel">
      <p className="eyebrow">Professional account</p>
      <h1>{signup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted mt-2">Private pilot · Use test details only.</p>
      {google && <>
        <a className="secondary block text-center mt-5" href="/api/authorize/google">Continue with Google</a>
        <p className="hint mt-2">Google creates a separate professional profile on first sign-in.</p>
        {location.search === '?google=failed' && <p role="alert">Google sign-in could not be completed.</p>}
      </>}
      <form onSubmit={submit} key={String(signup)}>
        <label className="block mt-6">Username
          <input className="mt-2" name="username" autoComplete="username" required
            pattern="[a-z][a-z0-9_]{2,31}" maxLength={32} autoCapitalize="none"/>
        </label>
        {signup && <p className="hint mt-2">3–32 lowercase letters, digits or underscores. Start with a letter.</p>}
        <label className="block mt-5">Password
          <input className="mt-2" name="password" type="password" required minLength={signup ? 15 : 1}
            autoComplete={signup ? 'new-password' : 'current-password'}/>
        </label>
        {signup && <p className="hint mt-2">At least 15 characters, up to 72 UTF-8 bytes.</p>}
        {message && <p role="alert" className="mt-3">{message}</p>}
        <button className="primary mt-6" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}<ArrowRight size={18}/></button>
      </form>
      <a className="success block mt-5 text-center" href={signup ? '#signin' : '#signup'}>
        {signup ? 'Already registered? Sign in' : 'Create a professional account'}</a>
    </section>
  </div>
}

export function InviteCard() {
  const url = location.origin + '/login#signup'
  return <article className="card block-panel">
    <ShieldCheck className="symbol"/>
    <h2 className="mt-4">Invite a professional</h2>
    <p className="muted mt-2">Share this signup link with someone who can access this installation. Joining grants no access to your profile or HR tools.</p>
    <input className="mt-4" aria-label="Signup link" readOnly value={url} onFocus={e => e.target.select()}/>
    <a className="success flex items-center gap-2 mt-5" href={'mailto:?subject=Join%20Referral%20Network&body=' +
      encodeURIComponent('Create a professional account on Referral Network: ' + url)}><Mail size={18}/>Draft invitation email</a>
  </article>
}

export function TestEmail({ csrf }: { csrf: string }) {
  const [box, setBox] = useState<Mailbox>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    mailbox(csrf).then(setBox).catch(() => setError('Unable to load the test mailbox.'))
  }, [csrf])

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      setBox(await mailbox(csrf, form.has('code') ? { code: String(form.get('code')) }
        : { address: String(form.get('address')) }))
      setOpen(false)
    } catch {
      setError('Check the address or code. Request another code if it expired.')
      mailbox(csrf).then(setBox).catch(() => {})
    } finally {
      setBusy(false)
    }
  }

  return <article className="card block-panel">
    <h2>Email verification</h2>
    <p className="hint mt-2">Local test mailbox only. No external email is sent.</p>
    {box?.verified ? <p className="success mt-4" role="status">Test address confirmed · {box.address}</p> : <>
      <form onSubmit={submit}>
        <label className="block mt-4">Test address
          <input className="mt-2" type="email" name="address" required defaultValue={box?.address ?? 'trial@example.test'}
            pattern="[a-zA-Z0-9._+\-]+@example\.test"/>
        </label>
        <button className="secondary mt-3" disabled={busy || !box}>{box?.testCode ? 'Replace code' : 'Send test code'}</button>
      </form>
      {box?.testCode && <>
        <button className="success mt-4" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Open'} test mailbox</button>
        {open && <p className="mt-2">Code for {box.address} · <strong>{box.testCode}</strong></p>}
        <form onSubmit={submit} key={box.testCode}>
          <label className="block mt-4">8-digit code
            <input className="mt-2" name="code" inputMode="numeric" pattern="[0-9]{8}" required maxLength={8}/>
          </label>
          <p className="hint mt-2">Valid for ten minutes and five attempts.</p>
          <button className="primary mt-3" disabled={busy}>Confirm test address</button>
        </form>
      </>}
    </>}
    {error && <p role="alert">{error}</p>}
  </article>
}
