import { SearchSelect } from './SearchSelect'
import { useEffect, useState, type SubmitEvent } from 'react'
import { ArrowRight, Mail, ShieldCheck, Eye, EyeOff, UserRound, LockKeyhole, CircleCheck } from 'lucide-react'
import { ApiError, post, login, register, mailbox, type Mailbox } from './api'
import './memberLogin.css'
import network from './network.svg'

export function MemberLogin({ csrf, google }: { csrf: string; google: boolean }) {
  const [visible,setVisible] = useState(false)
  const [code,setCode] = useState('')
  const [recover,setRecover] = useState(location.hash === '#recover')
  const [hr,setHr] = useState(false)
  const [signup, setSignup] = useState(location.hash === '#signup')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    const change = () => {
      setVisible(false)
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
    const name = String(data.get('username')).trim()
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
      setMessage(error instanceof ApiError && error.status===429 ? 'Too many attempts. Please wait 15 minutes and try again.' : recover ? 'Check your username, recovery code and new password.'
        : error instanceof ApiError && error.status === 409 ? 'Choose another username.'
        : signup ? 'Check your name, email, mobile, username and password. Use 7–20 characters for a mobile number.'
        : 'Unable to sign in. Check your credentials or reload the page.')
      setBusy(false)
    }
  }
  if (code) return <section className="card block-panel w-full max-w-lg">
    <ShieldCheck className="success mb-4"/>
    <h1>Save your password reset code</h1>
    <p className="muted my-4">Forgot your password? Use this code with your username under “Forgot password?” to set a new one. You don’t need it for normal sign-in.</p>
    <p className="hint mb-4">Save it in a password manager and never share it. It works once, replaces any earlier code and won’t be shown again. While signed in, you can replace it under Profile.</p>
    <input aria-label="Recovery code" readOnly value={code} onFocus={e => e.target.select()}/>
    <button className="primary mt-5" onClick={() => location.replace('/login?saved')}>Saved · sign in</button>
  </section>
  return <div className="member-login signin card grid lg:grid-cols-2">
    <div className="illustration" aria-hidden="true">
      <div className="pitch">A referral<br/>on <em>your terms.</em></div>
      <ul className="assurances">
        <li><CircleCheck/>Start with a connection you trust.</li>
        <li><CircleCheck/>See who will receive your application.</li>
        <li><CircleCheck/>Decide when to share your résumé.</li>
      </ul>
      <img src={network} alt=""/>
    </div>
    <section className="form-panel">
      <p className="eyebrow">Referral Network</p>
      {sessionStorage.getItem('referrerInvite') && <p className="panel-note">Referrer invitation · Create a professional account or sign in to review the invitation.</p>}
      <h1>{recover ? 'Reset password' : signup ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted mt-2">Test environment · Use fictional details only.</p>
      {!recover && <><div className="provider">
      {!google && <details>
        <summary className="cursor-pointer text-center secondary">Google sign-in · Setup required</summary>
        <p className="hint mt-2">This installation needs a Google Web client. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and PILOT_PUBLIC_ORIGIN on Spring Boot, then start with members,google. Register this callback in Google Cloud.</p>
        <code className="block text-xs wrap-anywhere mt-2">{location.origin}/api/google/callback</code>
      </details>}
      {google && <>
        <a className="secondary block text-center" href="/api/authorize/google">Continue with Google</a>
        <p className="hint mt-2">Google creates a separate professional profile on first sign-in.</p>
        {location.search === '?google=failed' && <p role="alert">Google sign-in could not be completed.</p>}
      </>}
      </div><div className="or-line">or use your username</div></>}
      <form onSubmit={submit} key={String(signup)+String(recover)}>
        {signup && <div className="grid gap-3 mt-4">
          <label>Full name<input name="name" autoComplete="name" maxLength={60} required/></label>
          <label>Email address<input name="email" autoComplete="email" type="email" maxLength={254} required/></label>
          <label>Mobile (optional)<input name="mobile" type="tel" autoComplete="tel" minLength={7} maxLength={20} placeholder="+91 0000000000"/></label>
          <label>Account type<SearchSelect name="role" value={hr ? 'HR' : 'Professional'} onPick={value => setHr(value==='HR')}>
            <option>Professional</option><option value="HR">HR · request access</option></SearchSelect></label>
          {hr && <label>Company<SearchSelect name="company"><option value="1">Maple Studio</option><option value="2">Cedar Works</option></SearchSelect></label>}
          <p className="hint">Use an @example.test email for local Mailpit delivery.</p>
          <p className="hint">{hr ? 'You start as a professional until the owner approves your company membership.' :
            'Professionals can request referrals and refer others.'} Mobile stays private. Sharing your email with an approved HR recipient requires your approval.</p>
        </div>}
        <label className="block mt-4" htmlFor="member-name">Username</label>
        <div className="password relative mt-2">
          <UserRound size={18}/>
          <input id="member-name" name="username" autoComplete="username" placeholder="Enter your username" required
            pattern={signup || recover ? "[a-z][a-z0-9_]{2,31}" : undefined} maxLength={32} autoCapitalize="none"/>
        </div>
        {signup && <p className="hint mt-2">3–32 lowercase letters, digits or underscores. Start with a letter.</p>}
        {recover && <label className="block mt-5">Recovery code
          <input name="code" autoComplete="off" required maxLength={36}/>
        </label>}
        <div className="between mt-5">
          <label htmlFor="member-pass">{recover ? 'New password' : 'Password'}</label>
          {!signup && !recover && <a className="success text-sm" href="#recover">Forgot password?</a>}
        </div>
        <div className="password relative mt-2">
          <LockKeyhole size={18}/>
          <input id="member-pass" name="password" type={visible ? 'text' : 'password'} required minLength={signup || recover ? 15 : 1}
            placeholder="Enter your password" autoComplete={signup || recover ? 'new-password' : 'current-password'}/>
          <button type="button" aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
        </div>
        {(signup || recover) && <p className="hint mt-2">At least 15 characters, up to 72 UTF-8 bytes.</p>}
        {message && <p role="alert" className="mt-3">{message}</p>}
        <button className="primary mt-6" disabled={busy}>{busy ? 'Please wait…' : recover ? 'Reset password' : signup ? 'Create account' : 'Sign in'}<ArrowRight size={18}/></button>
      </form>
      <a className="success block mt-5 text-center" href={signup || recover ? '#signin' : '#signup'}>
        {signup || recover ? 'Back to sign in' : 'Create an account'}</a>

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
    <h2>Test mailbox</h2>
    <p className="hint mt-2">Only confirms a local test code. Your work email, identity and employer remain unchecked.</p>
    <p className="hint mt-2">{box?.mailpit ? 'Mailpit is enabled. Notifications use the @example.test address in Career profile. This verification address is separate.' :
      'Mailpit is off. Start the mailpit container and run Spring with members,mailpit to capture new messages.'}</p>
    {box?.verified ? <p className="success mt-4" role="status">Test address confirmed · {box.address}</p> : <>
      <form onSubmit={submit}>
        <label className="block mt-4">Test address
          <input className="mt-2" type="email" name="address" required defaultValue={box?.address ?? 'trial@example.test'}
            pattern="[a-zA-Z0-9._+\-]+@example\.test"/>
        </label>
        <button className="secondary mt-3" disabled={busy || !box}>{box?.pending ? 'Replace code' : 'Send test code'}</button>
      </form>
      {box?.pending && <>
        {box.mailpit ? <a className="success block mt-4" href="http://localhost:8025" target="_blank" rel="noreferrer">Open Mailpit</a> :
          <button className="success mt-4" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Open'} test mailbox</button>}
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
