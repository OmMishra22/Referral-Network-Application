import { useEffect, useState, type SubmitEvent } from 'react'
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react'
import { ApiError, post, login, register, mailbox, type Mailbox } from './api'
import network from './network.svg'

export function MemberLogin({ csrf, google }: { csrf: string; google: boolean }) {
  const [code,setCode] = useState('')
  const [recover,setRecover] = useState(location.hash === '#recover')
  const [hr,setHr] = useState(false)
  const [signup, setSignup] = useState(location.hash === '#signup')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    const change = () => {
      setRecover(location.hash === '#recover')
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

    try {
      if (signup || recover) {
        const result = signup ? await register(csrf,data) : await post('/recover',csrf,JSON.stringify(Object.fromEntries(data)))
        setCode((await result.json()).code)
        return
      }
      await login(csrf, name, password)
      location.replace('/')
    } catch (error) {
      setMessage(recover ? 'Check your username, recovery code and new password.'
        : error instanceof ApiError && error.status === 409 ? 'Choose another username.'
        : signup ? 'Check your name, email, mobile, username and password. Use 7–20 characters for a mobile number.'
        : 'Unable to sign in. Check your credentials or reload the page.')
      setBusy(false)
    }
  }
  if (code) return <section className="card block-panel w-full max-w-lg">
    <ShieldCheck className="success mb-4"/>
    <h1>Save your recovery code</h1>
    <p className="muted my-4">Keep it in your password manager. It works once and replaces any previous code. You won’t see it again.</p>
    <input aria-label="Recovery code" readOnly value={code} onFocus={e => e.target.select()}/>
    <button className="primary mt-5" onClick={() => location.replace('/login?saved')}>Saved · sign in</button>
  </section>
  return <div className="signin card grid lg:grid-cols-2">
    <div className="illustration" aria-hidden="true">
      <div className="pitch">Your work.<br/>Your <em>network.</em></div>
      <p>Start with a private professional profile.</p>
      <img src={network} alt=""/>
    </div>
    <section className="form-panel">
      <p className="eyebrow">Member access</p>
      <h1>{recover ? 'Reset password' : signup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted mt-2">Private pilot · Use test details only.</p>
      {!google && <details className="mt-4">
        <summary className="cursor-pointer text-center secondary">Continue with Google · Setup required</summary>
        <p className="hint mt-2">This installation needs a Google Web client. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and PILOT_PUBLIC_ORIGIN on Spring Boot, then start with members,google. Register this callback in Google Cloud.</p>
        <code className="block text-xs wrap-anywhere mt-2">{location.origin}/api/google/callback</code>
      </details>}
      {google && <>
        <a className="secondary block text-center mt-5" href="/api/authorize/google">Continue with Google</a>
        <p className="hint mt-2">Google creates a separate professional profile on first sign-in.</p>
        {location.search === '?google=failed' && <p role="alert">Google sign-in could not be completed.</p>}
      </>}
      <form onSubmit={submit} key={String(signup)+String(recover)}>
        {signup && <div className="grid gap-3 mt-4">
          <label>Full name<input name="name" autoComplete="name" maxLength={60} required/></label>
          <label>Email address<input name="email" autoComplete="email" type="email" maxLength={254} required/></label>
          <label>Mobile (optional)<input name="mobile" type="tel" autoComplete="tel" minLength={7} maxLength={20} placeholder="+91 0000000000"/></label>
          <label>Account type<select name="role" value={hr ? 'HR' : 'Professional'} onChange={e => setHr(e.target.value==='HR')}>
            <option>Professional</option><option value="HR">HR · request access</option></select></label>
          {hr && <label>Company<select name="company"><option value="1">Maple Studio</option><option value="2">Cedar Works</option></select></label>}
          <p className="hint">{hr ? 'You start as a professional until the owner approves your company membership.' :
            'Professionals can request referrals and refer others.'} Your email and mobile stay private.</p>
        </div>}
        <label className="block mt-6">Username
          <input className="mt-2" name="username" autoComplete="username" required
            pattern="[a-z][a-z0-9_]{2,31}" maxLength={32} autoCapitalize="none"/>
        </label>
        {signup && <p className="hint mt-2">3–32 lowercase letters, digits or underscores. Start with a letter.</p>}
        {recover && <label className="block mt-5">Recovery code
          <input name="code" autoComplete="off" required maxLength={36}/>
        </label>}
        <label className="block mt-5">{recover ? 'New password' : 'Password'}
          <input className="mt-2" name="password" type="password" required minLength={signup || recover ? 15 : 1}
            autoComplete={signup || recover ? 'new-password' : 'current-password'}/>
        </label>
        {(signup || recover) && <p className="hint mt-2">At least 15 characters, up to 72 UTF-8 bytes.</p>}
        {message && <p role="alert" className="mt-3">{message}</p>}
        <button className="primary mt-6" disabled={busy}>{busy ? 'Please wait…' : recover ? 'Reset password' : signup ? 'Create account' : 'Sign in'}<ArrowRight size={18}/></button>
      </form>
      <a className="success block mt-5 text-center" href={signup || recover ? '#signin' : '#signup'}>
        {signup || recover ? 'Back to sign in' : 'Create an account'}</a>
      {!signup && !recover && <a className="block text-center mt-3 hint" href="#recover">Forgot password?</a>}
    </section>
  </div>
}

export function InviteCard() {
  const url = location.origin + '/login#signup'
  return <article className="card block-panel">
    <ShieldCheck className="symbol"/>
    <h2 className="mt-4">Invite a member</h2>
    <p className="muted mt-2">Share this signup link with someone who can access this installation. Joining grants no access to your profile or HR tools.</p>
    <input className="mt-4" aria-label="Signup link" readOnly value={url} onFocus={e => e.target.select()}/>
    <a className="success flex items-center gap-2 mt-5" href={'mailto:?subject=Join%20Referral%20Network&body=' +
      encodeURIComponent('Create an account on Referral Network: ' + url)}><Mail size={18}/>Draft invitation email</a>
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
