import { SearchSelect } from './SearchSelect'
import { useEffect, useState, type SubmitEvent } from 'react'
import { GraduationCap } from 'lucide-react'
import { post, request } from './api'

const sections = [
  ['email','Email address',254,'name@example.test'],
  ['mobile','Mobile (optional)',20,'Include your country code'],
  ['location','Location',100,'City or region'],
  ['experience','Experience',800,'Employer, position, dates and impact'],
  ['education','Education',500,'Degree, school and graduation year'],
  ['projects','Projects',600,'What did you build? Describe your contribution.'],
  ['certifications','Certifications',300,'Credential, issuer and year'],
  ['portfolio','Portfolio',300,'Portfolio or project URL'],
  ['preferences','Job preferences',300,'Roles, locations, work mode and availability'],
] as const

type Details = Record<typeof sections[number][0],string> & {company:number|null}

export default function Career({csrf,hr}:{csrf:string;hr:boolean}) {
  const [data,setData] = useState<Details>()
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [saved,setSaved] = useState(false)
  useEffect(() => {
    request('/me/career').then(r => r.json()).then(setData).catch(() => setError('Reload to view your career profile.'))
  },[])
  async function save(e:SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const next = {...Object.fromEntries(form),company:hr ? data?.company : Number(form.get('company')) || null}
    setBusy(true)
    setError('')
    try {
      await post('/me/career',csrf,JSON.stringify(next))
      setData(await (await request('/me/career')).json())
      setSaved(true)
    } catch { setError('Check your email, mobile and session, then try again.') }
    finally {setBusy(false)}
  }
  return <article className="card block-panel member-tools">
    <div className="between"><h2>Career profile</h2><GraduationCap className="success"/></div>
    <p className="hint mt-2">Only the selected HR recipient receives your email on approval. Their identity may be hidden. New referral requests include a copy of your professional details. Mobile stays private.</p>
    {!hr && data?.company && <p className="panel-note mt-3">HR access requested · {data.company === 1 ? 'Maple Studio' : 'Cedar Works'}. Sign in again after approval.</p>}
    {data && <details className="mt-4">
      <summary className="cursor-pointer success font-semibold">Contact, experience &amp; preferences</summary>
      <form onSubmit={save} onChange={() => setSaved(false)} className="grid gap-4 mt-4">
        {sections.map(([key,label,max,placeholder]) => {
          const props = {name:key,defaultValue:data[key] ?? '',maxLength:max,placeholder}
          return <label key={key}>{label}{max >= 300 && key !== 'portfolio' ? <textarea {...props} rows={3}/> :
            <input {...props} required={key === 'email'} type={key === 'email' ? 'email' : 'text'}/>}</label>
        })}
        {!hr && <label>Account request<SearchSelect name="company" defaultValue={data.company ?? ''}>
          <option value="">Professional</option>
          <option value="1">Request HR · Maple Studio</option>
          <option value="2">Request HR · Cedar Works</option>
        </SearchSelect></label>}
        <button className="primary" disabled={busy}>Save career details</button>
        {saved && <p role="status" className="success">Career details saved.</p>}
      </form>
    </details>}
    {error && <p role="alert">{error}</p>}
  </article>
}
