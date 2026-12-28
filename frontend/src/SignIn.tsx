import { useState, type SubmitEvent } from 'react'
import { ArrowRight, Building2, CircleCheck, Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react'
import { ApiError, login, type Persona } from './api'
import network from './network.svg'

const accounts = [
  { id: 'hr', label: 'HR', icon: Building2 },
  { id: 'professional', label: 'Professional', icon: UserRound },
] as const

export default function SignIn({ csrf }: { csrf: string }) {
  const [persona, setPersona] = useState<Persona>('hr')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const password = String(new FormData(event.currentTarget).get('password'))
    setBusy(true)
    setError('')
    try {
      await login(csrf, persona, password)
      location.replace('/')
    } catch (cause) {
      setBusy(false)
      setError(cause instanceof ApiError && cause.status === 401
        ? 'Check the password for this sample account.'
        : 'Sign-in failed. Reload the page and try again.')
    }
  }

  return <div className="signin card grid lg:grid-cols-2">
    <div className="illustration" aria-hidden="true">
      <div className="pitch">Great hires<br/>start with <em>trust.</em></div>
      <p>Get referred by people who know your work.</p>
      <img src={network} alt=""/>
    </div>
    <section className="form-panel">
      <h1>Welcome back</h1>
      <p className="muted mt-2">Sign in to your sample workspace.</p>
      <form onSubmit={submit}>
        <fieldset className="mt-8" disabled={busy}>
          <legend>Account type</legend>
          <div className="grid grid-cols-2 gap-3 mt-2">
            {accounts.map(({ id, label, icon: Icon }) =>
              <label key={id} className="choice">
                <input className="sr-only" type="radio" name="username" value={id}
                  checked={persona === id} onChange={() => {
                    setPersona(id)
                    setVisible(false)
                    setError('')
                  }}/>
                <Icon size={21}/>{label}
                {persona === id && <CircleCheck size={16} className="check"/>}
              </label>)}
          </div>
        </fieldset>
        <label htmlFor="password" className="block mt-6">Demo password</label>
        <div className="password relative mt-2">
          <LockKeyhole size={18}/>
          <input id="password" key={persona} name="password" type={visible ? 'text' : 'password'}
            autoComplete="current-password" placeholder="Enter demo password" required disabled={busy}/>
          <button type="button" aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={19}/> : <Eye size={19}/>}</button>
        </div>
        {error && <p role="alert" className="mt-3">{error} <a href="/login">Reload</a></p>}
        <button type="submit" disabled={busy} className="primary w-full mt-6">
          {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={19}/>
        </button>
        <p className="hint mt-5 text-center" aria-live="polite">
          {persona === 'hr' ? 'Post sample roles for Maple Studio.' : 'Explore the professional account view.'}
        </p>
      </form>
      <a className="success block text-center text-sm mt-5 font-semibold" href="#demo">
        Try the dashboard without signing in →
      </a>
    </section>
  </div>
}
