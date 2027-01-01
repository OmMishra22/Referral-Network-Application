import { lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { FlaskConical, LogOut, Moon, Sun } from 'lucide-react'
import { fictional as demo, ApiError, post, logout, session, type Session } from './api'
import { NotificationBell } from './NotificationBell'
import { MemberLogin } from './Members'
import SignIn from './SignIn'
import { Hiring, Professional } from './Workspace'
import './styles.css'

const standalone = import.meta.env.MODE === 'walkthrough'
const invite=location.hash.match(/^#referrer=([a-f0-9-]{36})$/)
if(!standalone && invite){
  sessionStorage.setItem('referrerInvite',invite[1])
  history.replaceState(null,'','/login#signup')
}
const Admin = lazy(()=>import('./Admin'))
const Dashboard = lazy(() => import('./Walkthrough'))

function App() {

  useEffect(() => {
    const changed = () => { if(!standalone && demo!==(location.hash==='#demo'))location.reload() }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  const [user, setUser] = useState<Session>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dark, setDark] = useState(() => !standalone && localStorage.getItem('theme') === 'dark')

  useEffect(() => {
    if (demo) {
      setUser(undefined)
      setError('')
      return
    }
    let currentScreen = true
    session().then(current => {
      if (!currentScreen) return
      setUser(current)
      const path = !current.persona ? '/login' : current.persona === 'hr' ? `/companies/${current.companyId}/roles` : '/'
      history.replaceState(null, '', path + location.hash)
    }).catch(e => {
      if (!currentScreen) return
      if (location.pathname==='/' && e instanceof ApiError && e.status===503) {
        location.hash='demo'
        return
      }
      setError(e instanceof ApiError && e.status===503
        ? 'This deployment can show sample cases. The account server is unavailable, so sign-in and saved referrals require the running Java and MySQL app.'
        : 'Account services are unavailable. No sign-in details were sent.')
    })
    return () => { currentScreen = false }
  }, [demo])

  async function signOut() {
    if (!user || busy) return
    setBusy(true)
    try {
      await logout(user.csrf)
      sessionStorage.removeItem('referrerInvite')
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
        <span className="badge"><FlaskConical size={15}/>{user?.members && !demo ? 'Test environment' : 'Sample data'}</span>
        {!demo && user?.members && user.persona && user.persona!=='admin' && <NotificationBell csrf={user.csrf}/>}
        <button type="button" className="theme" aria-label={dark ? 'Use light theme' : 'Use dark theme'}
          onClick={() => {
            setDark(!dark)
            if (!standalone) localStorage.setItem('theme', dark ? 'light' : 'dark')
          }}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
        {demo && !standalone && <a className="secondary text-sm" href="/login">Exit demo</a>}
        {!demo && user?.persona && <button className="secondary" disabled={busy} onClick={signOut}>
          <LogOut size={16}/> Sign out
        </button>}
      </div>
    </header>
    {error && <div role="alert" className="card mx-auto max-w-lg mt-12 p-8">
      <h1>{user ? 'Session issue' : 'Sign-in unavailable'}</h1>
      <p className="muted mt-3">{error}</p>
      <div className="flex flex-wrap gap-4 mt-5">
        <a className="secondary" href="/login">Retry sign-in</a>
        {!user && <a className="success self-center" href="#demo">Explore fictional cases →</a>}
      </div>
    </div>}
    <main className="flex flex-1 items-center justify-center">
      {demo ? <Suspense fallback={<p>Loading sample cases…</p>}><Dashboard/></Suspense>
        : !user ? !error && <p role="status">Connecting…</p>
        : user.persona === 'admin' ? <Suspense fallback={<p>Loading administration…</p>}><Admin csrf={user.csrf}/></Suspense>
        : user.persona === 'hr' ? <Hiring csrf={user.csrf} members={user.members} company={user.companyId}/>
        : user.persona === 'professional' ? <Professional csrf={user.csrf} members={user.members}/>
        : user.judge ? <section className="card block-panel grid gap-3"><h1>Choose a judge demo account</h1>
          {Object.entries({candidate:'Candidate · Asha Patel',first:'Referrer 1 · Ben Taylor',second:'Referrer 2 · Noor Ali',hr:'HR · Maya Shah'}).map(([id,label])=>
            <button key={id} className="secondary" disabled={busy} onClick={async()=>{
              setBusy(true)
              try {await post('/judge/login',user.csrf,JSON.stringify({account:'judge_'+id}));location.replace('/')}
              catch {setError('Unable to open the judge account. Reload to retry.');setBusy(false)}
            }}>{label}</button>)}</section>
        : user.members ? <MemberLogin google={user.google} csrf={user.csrf}/>
        : <SignIn csrf={user.csrf}/>}
    </main>
  </div>
}

window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload()
})
createRoot(document.getElementById('root')!).render(<App/>)
