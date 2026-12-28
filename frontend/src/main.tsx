import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { FlaskConical, LogOut, Moon, Sun } from 'lucide-react'
import { logout, session, type Session } from './api'
import SignIn from './SignIn'
import { Hiring, Professional } from './Workspace'
import './styles.css'

function App() {
  const [user, setUser] = useState<Session>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    session().then(current => {
      setUser(current)
      const path = !current.persona ? '/login' : current.persona === 'hr' ? '/companies/1/roles' : '/'
      history.replaceState(null, '', path)
    }).catch(() => setError('Unable to connect to the demo.'))
  }, [])

  async function signOut() {
    if (!user || busy) return
    setBusy(true)
    try {
      await logout(user.csrf)
      location.replace('/login')
    } catch {
      setError('Sign-out could not be confirmed. Reload to check your session.')
      setBusy(false)
    }
  }

  return <div data-theme={dark ? 'dark' : 'light'} className="shell min-h-dvh flex flex-col">
    <header className="flex items-center justify-between gap-2">
      <div className="brand flex items-center gap-2">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
          <rect width="34" height="34" rx="11" fill="#08765b" />
          <path d="M9 12 23 9 19 24Z" fill="none" stroke="white" strokeWidth="2" />
          <g fill="white"><circle cx="9" cy="12" r="4"/><circle cx="23" cy="9" r="3.5"/><circle cx="19" cy="24" r="4"/></g>
        </svg>
        Referral Network
      </div>
      <div className="flex items-center gap-3">
        <span className="badge"><FlaskConical size={15}/>Sample data</span>
        <button type="button" className="theme" aria-label={dark ? 'Use light theme' : 'Use dark theme'}
          onClick={() => {
            setDark(!dark)
            localStorage.setItem('theme', dark ? 'light' : 'dark')
          }}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
        {user?.persona && <button className="secondary" disabled={busy} onClick={signOut}>
          <LogOut size={16}/> Sign out
        </button>}
      </div>
    </header>
    {error && <p role="alert" className="mx-auto text-center">{error} <a href="/">Reload</a></p>}
    <main className="flex flex-1 items-center justify-center">
      {!user ? !error && <p role="status">Connecting…</p>
        : user.persona === 'hr' ? <Hiring csrf={user.csrf}/>
        : user.persona === 'professional' ? <Professional/>
        : <SignIn csrf={user.csrf}/>}
    </main>
  </div>
}

window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload()
})
createRoot(document.getElementById('root')!).render(<App/>)
