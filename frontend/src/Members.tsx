import { useEffect, useState, type SubmitEvent } from 'react'
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react'
import { ApiError, login, register } from './api'
import network from './network.svg'

export function MemberLogin({ csrf }: { csrf: string }) {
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
